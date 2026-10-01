#!/usr/bin/env node
/**
 * NamanDarshan — Secondary Postimg to AWS S3 Migration Engine
 * 
 * Safely migrates remaining temple narrative Postimg images to AWS S3,
 * creates full timestamped backups, converts to WebP, uploads with native AWS SigV4,
 * verifies with HEAD requests, and updates MongoDB conditionally.
 */

import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import https from 'https';
import http from 'http';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

// Load environment variables
const envCandidates = [
  path.join(ROOT_DIR, '..', 'temple-whisperer-co-77f0e080', 'server', '.env'),
  path.join(ROOT_DIR, 'backend', '.env'),
  path.join(ROOT_DIR, '.env')
];
for (const envPath of envCandidates) {
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf8');
    envContent.split('\n').forEach(line => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) return;
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx > 0) {
        const k = trimmed.slice(0, eqIdx).trim();
        const v = trimmed.slice(eqIdx + 1).trim();
        if (!process.env[k] && v) {
          process.env[k] = v;
        }
      }
    });
  }
}

const AWS_REGION = process.env.AWS_REGION || 'ap-south-1';
const AWS_S3_BUCKET_NAME = process.env.AWS_S3_BUCKET_NAME || 'namandarshan-bucket';
const S3_BASE_URL = `https://${AWS_S3_BUCKET_NAME}.s3.${AWS_REGION}.amazonaws.com/`;
const S3_NARRATIVE_PREFIX = 'images/migrated/temples/narrative';

const PRIMARY_MAP_FILE = path.join(__dirname, 'postimg-to-s3-map.json');
const SECONDARY_MAP_FILE = path.join(__dirname, 'postimg-secondary-to-s3-map.json');
const BACKUP_DIR = path.join(__dirname, 'backups');
const CACHE_DIR = path.join(ROOT_DIR, '.tmp_migration_cache');
const CONVERTER_SCRIPT = path.join(__dirname, 'convert-webp.py');

// S3 Upload via SigV4
async function uploadToS3(key, buffer, contentType = 'image/webp') {
  const accessKey = process.env.AWS_ACCESS_KEY_ID;
  const secretKey = process.env.AWS_SECRET_ACCESS_KEY;
  if (!accessKey || !secretKey) {
    throw new Error('AWS_ACCESS_KEY_ID or AWS_SECRET_ACCESS_KEY is missing');
  }

  const host = `${AWS_S3_BUCKET_NAME}.s3.${AWS_REGION}.amazonaws.com`;
  const endpoint = `https://${host}/${key}`;
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, '');
  const dateStamp = amzDate.slice(0, 8);
  const payloadHash = crypto.createHash('sha256').update(buffer).digest('hex');

  const headers = {
    'Host': host,
    'x-amz-date': amzDate,
    'x-amz-content-sha256': payloadHash,
    'Content-Type': contentType,
    'Content-Length': buffer.length.toString(),
    'Cache-Control': 'public, max-age=31536000, immutable',
    'x-amz-server-side-encryption': 'AES256'
  };

  const canonicalHeaders = Object.keys(headers)
    .sort()
    .map(k => `${k.toLowerCase()}:${headers[k].trim()}\n`)
    .join('');
  const signedHeaders = Object.keys(headers).sort().map(k => k.toLowerCase()).join(';');

  const canonicalRequest = [
    'PUT',
    `/${encodeURI(key)}`,
    '',
    canonicalHeaders,
    signedHeaders,
    payloadHash
  ].join('\n');

  const credentialScope = `${dateStamp}/${AWS_REGION}/s3/aws4_request`;
  const stringToSign = [
    'AWS4-HMAC-SHA256',
    amzDate,
    credentialScope,
    crypto.createHash('sha256').update(canonicalRequest).digest('hex')
  ].join('\n');

  function hmac(k, data) {
    return crypto.createHmac('sha256', k).update(data).digest();
  }

  const kDate = hmac(`AWS4${secretKey}`, dateStamp);
  const kRegion = hmac(kDate, AWS_REGION);
  const kService = hmac(kRegion, 's3');
  const kSigning = hmac(kService, 'aws4_request');
  const signature = crypto.createHmac('sha256', kSigning).update(stringToSign).digest('hex');

  headers['Authorization'] = `AWS4-HMAC-SHA256 Credential=${accessKey}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;

  return new Promise((resolve, reject) => {
    const req = https.request(endpoint, { method: 'PUT', headers }, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve({ statusCode: res.statusCode, key, url: endpoint });
        } else {
          reject(new Error(`S3 PUT failed with HTTP ${res.statusCode}: ${body}`));
        }
      });
    });
    req.on('error', reject);
    req.write(buffer);
    req.end();
  });
}

// S3 HEAD request verification
async function headS3(key) {
  const host = `${AWS_S3_BUCKET_NAME}.s3.${AWS_REGION}.amazonaws.com`;
  const url = `https://${host}/${key}`;
  return new Promise((resolve) => {
    const req = https.request(url, { method: 'HEAD', headers: { 'User-Agent': 'Mozilla/5.0' } }, (res) => {
      resolve({
        statusCode: res.statusCode,
        contentType: res.headers['content-type'] || '',
        contentLength: parseInt(res.headers['content-length'] || '0', 10),
        cacheControl: res.headers['cache-control'] || ''
      });
    });
    req.on('error', (err) => resolve({ statusCode: 0, error: err.message }));
    req.setTimeout(15000, () => req.destroy(new Error('HEAD timeout')));
    req.end();
  });
}

// Download buffer helper
async function fetchBuffer(url, retries = 3) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      return await new Promise((resolve, reject) => {
        const client = url.startsWith('https') ? https : http;
        const req = client.get(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' } }, (res) => {
          if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
            return fetchBuffer(res.headers.location, retries).then(resolve).catch(reject);
          }
          if (res.statusCode !== 200) {
            return reject(new Error(`HTTP ${res.statusCode} for ${url}`));
          }
          const chunks = [];
          res.on('data', c => chunks.push(c));
          res.on('end', () => resolve({
            buffer: Buffer.concat(chunks),
            contentType: res.headers['content-type'] || '',
            statusCode: res.statusCode
          }));
        });
        req.on('error', reject);
        req.setTimeout(25000, () => req.destroy(new Error(`Timeout fetching ${url}`)));
      });
    } catch (err) {
      if (attempt === retries) throw err;
      await new Promise(r => setTimeout(r, 1000 * attempt));
    }
  }
}

// Convert image buffer to WebP using Python Pillow worker
function convertToWebP(inputBuffer, maxWidth = 1600, quality = 85) {
  if (!fs.existsSync(CACHE_DIR)) {
    fs.mkdirSync(CACHE_DIR, { recursive: true });
  }

  const tempId = crypto.randomBytes(8).toString('hex');
  const tempInput = path.join(CACHE_DIR, `temp_${tempId}.raw`);
  const tempOutput = path.join(CACHE_DIR, `temp_${tempId}.webp`);

  fs.writeFileSync(tempInput, inputBuffer);

  try {
    const cmd = `python "${CONVERTER_SCRIPT}" "${tempInput}" "${tempOutput}" ${maxWidth} ${quality}`;
    const output = execSync(cmd, { encoding: 'utf8' }).trim();
    const parts = output.split('|');
    if (parts[0] === 'OK') {
      const outBuffer = fs.readFileSync(tempOutput);
      return {
        origWidth: parseInt(parts[1], 10),
        origHeight: parseInt(parts[2], 10),
        origFormat: parts[3],
        width: parseInt(parts[4], 10),
        height: parseInt(parts[5], 10),
        outputSize: parseInt(parts[6], 10),
        buffer: outBuffer
      };
    } else {
      throw new Error(parts[1] || 'Conversion failed');
    }
  } finally {
    try { if (fs.existsSync(tempInput)) fs.unlinkSync(tempInput); } catch (_) {}
    try { if (fs.existsSync(tempOutput)) fs.unlinkSync(tempOutput); } catch (_) {}
  }
}

// Helper to generate deterministic S3 Key
function generateNarrativeS3Key(slug, originalUrl) {
  const cleanSlug = (slug || 'temple-narrative')
    .replace(/[^a-z0-9_-]/gi, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase();
  const urlHash = crypto.createHash('sha256').update(originalUrl).digest('hex').slice(0, 8);
  return `${S3_NARRATIVE_PREFIX}/${cleanSlug}-${urlHash}.webp`;
}

export {
  fetchBuffer,
  convertToWebP,
  uploadToS3,
  headS3,
  generateNarrativeS3Key,
  PRIMARY_MAP_FILE,
  SECONDARY_MAP_FILE,
  BACKUP_DIR,
  S3_BASE_URL
};
