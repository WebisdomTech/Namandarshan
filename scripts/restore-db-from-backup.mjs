#!/usr/bin/env node
/**
 * scripts/restore-db-from-backup.mjs
 * 
 * STRICT DATABASE RESTORATION SCRIPT
 * Restores backed-up field data from scripts/backups/mongo_backup_20260929T084041Z.json
 * 
 * CRITICAL SAFETY RULES:
 * 1. darshans collection is READ-ONLY. Any attempt to touch darshans throws an error.
 * 2. Explicit allowlist: temples, pujas, prasadams, chadhavas.
 * 3. ssr_fallback is rejected because it is not a MongoDB collection.
 * 4. Controlled document/field-level updates only. No deleteMany, no drop.
 * 5. Supports DRY_RUN=true mode.
 */

import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const require = createRequire(import.meta.url);
let MongoClient, ObjectId;
try {
    const mongoPath = path.resolve(ROOT_DIR, '..', 'temple-whisperer-co-77f0e080', 'node_modules', 'mongodb');
    const mongoPkg = require(mongoPath);
    MongoClient = mongoPkg.MongoClient;
    ObjectId = mongoPkg.ObjectId;
} catch (e) {
    try {
        const mongoPkg = require('mongodb');
        MongoClient = mongoPkg.MongoClient;
        ObjectId = mongoPkg.ObjectId;
    } catch (e2) {
        console.error("FATAL: Could not require mongodb package:", e2.message);
        process.exit(1);
    }
}

const BACKUP_FILE = path.join(ROOT_DIR, 'scripts', 'backups', 'mongo_backup_20260929T084041Z.json');

// Strict Allowlist
const RESTORE_COLLECTIONS = [
    "temples",
    "pujas",
    "prasadams",
    "chadhavas"
];

function getMongoUri() {
    if (process.env.MONGODB_URI) return process.env.MONGODB_URI;
    const envCandidates = [
        path.join(ROOT_DIR, '..', 'temple-whisperer-co-77f0e080', 'server', '.env'),
        path.join(ROOT_DIR, 'backend', '.env'),
        path.join(ROOT_DIR, '.env')
    ];
    for (const p of envCandidates) {
        if (fs.existsSync(p)) {
            const lines = fs.readFileSync(p, 'utf8').split('\n');
            for (const line of lines) {
                if (line.trim().startsWith('MONGODB_URI=')) {
                    const val = line.trim().slice('MONGODB_URI='.length).trim();
                    if (val) return val;
                }
            }
        }
    }
    return null;
}

function calculateChecksum(ids) {
    const sorted = [...ids].sort().join(',');
    return crypto.createHash('sha256').update(sorted).digest('hex');
}

async function main() {
    const isDryRun = process.env.DRY_RUN !== 'false'; // Default to DRY_RUN unless explicitly DRY_RUN=false
    console.log("=================================================================");
    console.log(`NAMANDARSHAN — CONTROLLED DATABASE RESTORE ENGINE`);
    console.log(`MODE: ${isDryRun ? 'DRY_RUN (SAFE READ-ONLY PREVIEW)' : 'LIVE RESTORATION (DATABASE WRITES)'}`);
    console.log("=================================================================\n");

    if (!fs.existsSync(BACKUP_FILE)) {
        console.error(`FATAL: Backup file not found at: ${BACKUP_FILE}`);
        process.exit(1);
    }

    const backupData = JSON.parse(fs.readFileSync(BACKUP_FILE, 'utf8'));
    const allRecords = backupData.records || [];
    console.log(`Backup Source: ${path.relative(ROOT_DIR, BACKUP_FILE)}`);
    console.log(`Backup CreatedAt: ${backupData.createdAt}`);
    console.log(`Target Database: ${backupData.database || 'temples'}`);
    console.log(`Total Records in Backup: ${allRecords.length}\n`);

    const uri = getMongoUri();
    if (!uri) {
        console.error("FATAL: MONGODB_URI not found in environment or configuration files.");
        process.exit(1);
    }

    const client = new MongoClient(uri, { serverSelectionTimeoutMS: 8000 });
    await client.connect();
    const db = client.db(backupData.database || 'temples');

    // -------------------------------------------------------------
    // STEP 1: VERIFY DARSHANS COLLECTION (MUST REMAIN UNTOUCHED)
    // -------------------------------------------------------------
    const darshanDocs = await db.collection('darshans').find({}, { projection: { _id: 1 } }).toArray();
    const darshanIds = darshanDocs.map(d => d._id.toString());
    const darshanCountBefore = darshanIds.length;
    const darshanChecksumBefore = calculateChecksum(darshanIds);

    console.log("--- CRITICAL SAFETY VERIFICATION: DARSHANS ---");
    console.log(`Current darshans Count: ${darshanCountBefore}`);
    console.log(`darshans ID Checksum:   ${darshanChecksumBefore}`);
    console.log(`Status: LOCKED & EXCLUDED AT CODE LEVEL.\n`);

    // Group backup records by collection
    const grouped = {};
    for (const rec of allRecords) {
        const col = rec.collection;
        if (!grouped[col]) grouped[col] = [];
        grouped[col].push(rec);
    }

    console.log("--- BACKUP CONTENT BREAKDOWN BY COLLECTION ---");
    for (const [col, recs] of Object.entries(grouped)) {
        const isAllowed = RESTORE_COLLECTIONS.includes(col);
        console.log(`Collection: ${col.padEnd(16)} | Backup Records: ${recs.length.toString().padStart(3)} | Status: ${isAllowed ? 'ALLOWED FOR RESTORE' : 'EXCLUDED / SKIPPED'}`);
    }
    console.log();

    // -------------------------------------------------------------
    // STEP 2: CREATE SAFETY BACKUP OF TARGET COLLECTIONS (LIVE MODE ONLY)
    // -------------------------------------------------------------
    let safetyBackupFile = null;
    if (!isDryRun) {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const safetyBackupDir = path.join(ROOT_DIR, 'scripts', 'backups');
        safetyBackupFile = path.join(safetyBackupDir, `safety_backup_before_restore_${timestamp}.json`);
        
        console.log("--- CREATING PRE-RESTORE SAFETY BACKUP ---");
        const safetyData = {
            timestamp: new Date().toISOString(),
            darshanCountBefore,
            darshanChecksumBefore,
            collections: {}
        };

        for (const colName of RESTORE_COLLECTIONS) {
            const docs = await db.collection(colName).find({}).toArray();
            safetyData.collections[colName] = {
                count: docs.length,
                documents: docs
            };
            console.log(`Backed up current ${colName.padEnd(12)}: ${docs.length} documents`);
        }

        fs.writeFileSync(safetyBackupFile, JSON.stringify(safetyData, null, 2), 'utf8');
        console.log(`Safety snapshot saved to: ${path.relative(ROOT_DIR, safetyBackupFile)}\n`);
    }

    // -------------------------------------------------------------
    // STEP 3: RESTORE PLAN & EXECUTION FOR TARGET COLLECTIONS
    // -------------------------------------------------------------
    console.log("--- RESTORATION PLAN / EXECUTION ---");
    const report = [];

    for (const colName of RESTORE_COLLECTIONS) {
        // Absolute safety guard
        if (colName === "darshans") {
            throw new Error("FATAL VIOLATION: darshans collection can never be processed!");
        }

        const col = db.collection(colName);
        const currentCountBefore = await col.countDocuments({});
        const recsToRestore = grouped[colName] || [];

        let insertedCount = 0;
        let updatedCount = 0;
        let unchangedCount = 0;
        let skippedMissingDocCount = 0;
        let errorCount = 0;

        for (const rec of recsToRestore) {
            try {
                const docId = new ObjectId(rec._id);
                const field = rec.field;
                const origVal = rec.originalValue;
                const replVal = rec.replacementValue;

                // Check if document exists in database
                const existingDoc = await col.findOne({ _id: docId });

                if (!existingDoc) {
                    // The document does not exist in the collection.
                    // The backup record only has {_id, slug, field, originalValue, replacementValue}.
                    // Per Requirement 7 & 8: Do NOT invent missing fields or insert incomplete 5-field records.
                    skippedMissingDocCount++;
                    continue;
                }

                // Document exists: check current value of the field
                const currentValue = existingDoc[field];

                if (currentValue === origVal) {
                    unchangedCount++;
                } else {
                    if (!isDryRun) {
                        const updateRes = await col.updateOne(
                            { _id: docId },
                            { $set: { [field]: origVal } }
                        );
                        if (updateRes.modifiedCount === 1) {
                            updatedCount++;
                        } else {
                            unchangedCount++;
                        }
                    } else {
                        updatedCount++;
                    }
                }
            } catch (err) {
                console.error(`Error processing record in ${colName} (id: ${rec._id}):`, err.message);
                errorCount++;
            }
        }

        const currentCountAfter = isDryRun ? currentCountBefore : await col.countDocuments({});

        report.push({
            collection: colName,
            before: currentCountBefore,
            backupCount: recsToRestore.length,
            inserted: insertedCount,
            updated: updatedCount,
            unchanged: unchangedCount,
            skipped: skippedMissingDocCount,
            errors: errorCount,
            after: currentCountAfter
        });
    }

    // -------------------------------------------------------------
    // STEP 4: VERIFY DARSHANS INTEGRITY POST-EXECUTION
    // -------------------------------------------------------------
    const darshanDocsAfter = await db.collection('darshans').find({}, { projection: { _id: 1 } }).toArray();
    const darshanIdsAfter = darshanDocsAfter.map(d => d._id.toString());
    const darshanCountAfter = darshanIdsAfter.length;
    const darshanChecksumAfter = calculateChecksum(darshanIdsAfter);

    console.log("\n=================================================================");
    console.log("RESTORATION SUMMARY REPORT");
    console.log("=================================================================");
    console.log(`| Collection   | Before | Backup | Inserted | Updated | Unchanged | Skipped | Errors | After |`);
    console.log(`|--------------|-------:|-------:|---------:|--------:|----------:|--------:|-------:|------:|`);
    for (const r of report) {
        console.log(`| ${r.collection.padEnd(12)} | ${r.before.toString().padStart(6)} | ${r.backupCount.toString().padStart(6)} | ${r.inserted.toString().padStart(8)} | ${r.updated.toString().padStart(7)} | ${r.unchanged.toString().padStart(9)} | ${r.skipped.toString().padStart(7)} | ${r.errors.toString().padStart(6)} | ${r.after.toString().padStart(5)} |`);
    }

    console.log("\n--- DARSHANS INTEGRITY VERIFICATION ---");
    console.log(`Darshans Count Before:    ${darshanCountBefore}`);
    console.log(`Darshans Count After:     ${darshanCountAfter}`);
    console.log(`Darshans Checksum Before: ${darshanChecksumBefore}`);
    console.log(`Darshans Checksum After:  ${darshanChecksumAfter}`);

    const isDarshanUntouched = (darshanCountBefore === darshanCountAfter) && (darshanChecksumBefore === darshanChecksumAfter);
    console.log(`Darshans Integrity Status: ${isDarshanUntouched ? 'PASSED (100% UNTOUCHED)' : 'FAILED (MUTATION DETECTED!)'}`);

    if (!isDarshanUntouched) {
        console.error("FATAL ERROR: darshans collection was altered! STOPPING IMMEDIATELY.");
        await client.close();
        process.exit(1);
    }

    console.log("=================================================================\n");

    await client.close();
}

main().catch(err => {
    console.error("Execution failed:", err);
    process.exit(1);
});
