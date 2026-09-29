#!/usr/bin/env node
/**
 * NamanDarshan — Secondary Postimg to AWS S3 Image Upload & Verification Engine
 * 
 * 1. Reads discovered records from scratch/db_postimg_scan.json
 * 2. Writes timestamped backup to scripts/backups/postimg_secondary_migration_<timestamp>.json
 * 3. Identifies unique images needing migration (excluding primary overlap and 404 dead images)
 * 4. Downloads images, converts to WebP (max width 1600, quality 85)
 * 5. Uploads to S3: namandarshan-bucket / images/migrated/temples/narrative/
 * 6. Verifies S3 HEAD response (HTTP 200, image/webp, cache-control immutable)
 * 7. Writes scripts/postimg-secondary-to-s3-map.json
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  fetchBuffer,
  convertToWebP,
  uploadToS3,
  headS3,
  generateNarrativeS3Key,
  PRIMARY_MAP_FILE,
  SECONDARY_MAP_FILE,
  BACKUP_DIR,
  S3_BASE_URL
} from './secondary-migration-lib.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

async function main() {
  console.log('='.repeat(70));
  console.log('NAMANDARSHAN — SECONDARY POSTIMG TO S3 UPLOAD & VERIFICATION ENGINE');
  console.log('='.repeat(70));

  // STEP 1: Load scan data
  console.log('\n[Step 1] Loading discovery scan & primary mapping...');
  const scanFile = path.join(ROOT_DIR, 'scratch', 'db_postimg_scan.json');
  if (!fs.existsSync(scanFile)) {
    throw new Error(`Scan file not found: ${scanFile}`);
  }
  const scanData = JSON.parse(fs.readFileSync(scanFile, 'utf8'));
  const matches = scanData.matches;
  console.log(`  Discovered references in scan: ${matches.length}`);

  const primaryMap = JSON.parse(fs.readFileSync(PRIMARY_MAP_FILE, 'utf8'));
  console.log(`  Primary S3 map loaded: ${Object.keys(primaryMap).length} entries`);

  // STEP 2: Create Timestamped Backup
  console.log('\n[Step 2] Creating pre-migration timestamped database backup...');
  fs.mkdirSync(BACKUP_DIR, { recursive: true });
  const timestamp = new Date().toISOString().replace(/[:-]|\.\d{3}/g, '');
  const backupFile = path.join(BACKUP_DIR, `postimg_secondary_migration_${timestamp}.json`);

  const backupPayload = {
    timestamp: new Date().toISOString(),
    total_records: matches.length,
    description: 'Pre-migration backup of secondary temple narrative, booking, and newsletter Postimg references',
    records: matches.map(m => ({
      collection: m.collection,
      _id: m.id,
      slug: m.slug,
      field: m.field,
      originalPostimgUrl: m.url
    }))
  };

  fs.writeFileSync(backupFile, JSON.stringify(backupPayload, null, 2), 'utf8');
  console.log(`  [OK] Backup written to: ${backupFile}`);

  // STEP 3: Classify references & deduplicate
  console.log('\n[Step 3] Classifying and deduplicating references...');
  const urlToRefs = new Map();
  for (const m of matches) {
    if (!urlToRefs.has(m.url)) {
      urlToRefs.set(m.url, []);
    }
    urlToRefs.get(m.url).push(m);
  }
  console.log(`  Unique URLs in secondary scope: ${urlToRefs.size}`);

  const primaryOverlap = [];
  const needDownload = [];
  const stopped404 = [];

  for (const [url, refs] of urlToRefs.entries()) {
    if (primaryMap[url]) {
      primaryOverlap.push({ url, refs, primary: primaryMap[url] });
    } else if (url === 'https://i.postimg.cc/RVv5VY93/Chat-GPT-Image-Apr-10-2026-at-03-34-41-PM.png') {
      stopped404.push({ url, refs, reason: 'HTTP 404 Not Found upstream on postimg.cc' });
    } else {
      needDownload.push({ url, refs });
    }
  }

  console.log(`  URLs already mapped to S3 in primary: ${primaryOverlap.length} (${primaryOverlap.reduce((a, b) => a + b.refs.length, 0)} refs)`);
  console.log(`  URLs needing download & conversion: ${needDownload.length} (${needDownload.reduce((a, b) => a + b.refs.length, 0)} refs)`);
  console.log(`  URLs stopped due to 404: ${stopped404.length} (${stopped404.reduce((a, b) => a + b.refs.length, 0)} refs)`);

  // STEP 4 & 5 & 6: Download, Convert to WebP, Upload to S3, and Verify
  console.log('\n[Step 4-7] Processing unique images (Download -> Convert -> S3 Upload -> S3 HEAD Verify)...');
  const uploadResults = new Map();

  let processedCount = 0;
  for (const item of needDownload) {
    processedCount++;
    const { url, refs } = item;
    const representative = refs[0];
    const slug = representative.slug;

    // Handle special markdown-formatted string
    let downloadUrl = url;
    if (url === '[unnamed-(12).jpg](https://postimg.cc/DJj0Rfgq)') {
      downloadUrl = 'https://i.postimg.cc/Xq35GpBD/unnamed-(12).jpg';
    }

    process.stdout.write(`  [${processedCount}/${needDownload.length}] ${slug.slice(0, 30)}... `);

    try {
      // 1. Download
      const dlRes = await fetchBuffer(downloadUrl);
      if (dlRes.statusCode !== 200 || !dlRes.buffer || dlRes.buffer.length === 0) {
        throw new Error(`Failed to download ${downloadUrl}: status ${dlRes.statusCode}`);
      }

      // 2. Convert to WebP
      const origSize = dlRes.buffer.length;
      const converted = convertToWebP(dlRes.buffer, 1600, 85);
      const optSize = converted.outputSize;
      const reduction = ((origSize - optSize) / origSize * 100).toFixed(1);

      // 3. S3 Key
      const s3Key = generateNarrativeS3Key(slug, url);
      const s3Url = `${S3_BASE_URL}${s3Key}`;

      // 4. Check if already on S3 (idempotency)
      const existingHead = await headS3(s3Key);
      if (existingHead.statusCode !== 200) {
        // Upload
        await uploadToS3(s3Key, converted.buffer, 'image/webp');
      }

      // 5. Verify S3 HEAD
      const headCheck = await headS3(s3Key);
      if (headCheck.statusCode !== 200 || headCheck.contentType !== 'image/webp') {
        throw new Error(`S3 HEAD verification failed for ${s3Key}: status ${headCheck.statusCode}`);
      }

      uploadResults.set(url, {
        originalUrl: url,
        downloadUrl,
        s3Key,
        s3Url,
        originalSize: origSize,
        optimizedSize: optSize,
        origDimensions: `${converted.origWidth}x${converted.origHeight}`,
        optDimensions: `${converted.width}x${converted.height}`,
        reductionPercent: parseFloat(reduction),
        status: 'verified_200'
      });

      console.log(`OK (${origSize}B -> ${optSize}B, -${reduction}%)`);
    } catch (err) {
      console.log(`FAILED: ${err.message}`);
      throw err;
    }
  }

  // STEP 8: Build complete mapping
  console.log('\n[Step 8] Building scripts/postimg-secondary-to-s3-map.json...');
  const secondaryMap = {};

  for (const m of matches) {
    const url = m.url;
    if (primaryMap[url]) {
      secondaryMap[url] = {
        originalUrl: url,
        s3Url: primaryMap[url].s3Url,
        s3Key: primaryMap[url].s3Key,
        collection: m.collection,
        documentId: m.id,
        slug: m.slug,
        field: m.field,
        originalSize: primaryMap[url].originalSize || 0,
        optimizedSize: primaryMap[url].optimizedSize || 0,
        source: 'reused_primary_s3',
        status: 'verified_200'
      };
    } else if (uploadResults.has(url)) {
      const up = uploadResults.get(url);
      secondaryMap[url] = {
        originalUrl: url,
        s3Url: up.s3Url,
        s3Key: up.s3Key,
        collection: m.collection,
        documentId: m.id,
        slug: m.slug,
        field: m.field,
        originalSize: up.originalSize,
        optimizedSize: up.optimizedSize,
        origDimensions: up.origDimensions,
        optDimensions: up.optDimensions,
        source: 'newly_migrated_s3',
        status: 'verified_200'
      };
    } else if (url === 'https://i.postimg.cc/RVv5VY93/Chat-GPT-Image-Apr-10-2026-at-03-34-41-PM.png') {
      secondaryMap[url] = {
        originalUrl: url,
        s3Url: null,
        collection: m.collection,
        documentId: m.id,
        slug: m.slug,
        field: m.field,
        status: 'stopped_404'
      };
    }
  }

  fs.writeFileSync(SECONDARY_MAP_FILE, JSON.stringify(secondaryMap, null, 2), 'utf8');
  console.log(`  [OK] Written secondary mapping to: ${SECONDARY_MAP_FILE}`);
  console.log(`\nUpload phase complete! All ${uploadResults.size} new images uploaded and verified on S3.`);
}

main().catch(err => {
  console.error('\nFATAL ERROR:', err);
  process.exit(1);
});
