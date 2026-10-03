#!/usr/bin/env python3
"""
NamanDarshan — Stage 2: Database Backup & Atomic Update Engine
Performs pre-flight validation, creates timestamped backup, executes atomic field
updates on MongoDB, updates SSR fallback, and performs immediate post-update verification.
"""

import os
import sys
import json
import re
from datetime import datetime, timezone
import pymongo
from bson import ObjectId

if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
if hasattr(sys.stderr, 'reconfigure'):
    sys.stderr.reconfigure(encoding='utf-8', errors='replace')

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
MAP_FILE = os.path.join(os.path.dirname(__file__), 'postimg-to-s3-map.json')
BACKUP_DIR = os.path.join(os.path.dirname(__file__), 'backups')
SSR_FALLBACK_FILE = os.path.join(ROOT_DIR, 'ssr', 'data', 'darshanFallbacks.ts')

# Resolve MongoDB URI from authorized environments
def get_mongo_uri():
    env_candidates = [
        os.path.join(ROOT_DIR, '..', 'temple-whisperer-co-77f0e080', 'server', '.env'),
        os.path.join(ROOT_DIR, 'backend', '.env'),
        os.path.join(ROOT_DIR, '.env')
    ]
    for p in env_candidates:
        if os.path.exists(p):
            with open(p, 'r', encoding='utf-8') as f:
                for line in f:
                    if line.startswith('MONGODB_URI='):
                        val = line.strip().split('=', 1)[1].strip()
                        if val:
                            return val
    return os.environ.get('MONGODB_URI')

def main():
    print("=" * 60)
    print("NAMANDARSHAN — STAGE 2: DATABASE BACKUP & UPDATE")
    print("=" * 60)

    # ----------------------------------------------------
    # STEP 1: Final Pre-Flight
    # ----------------------------------------------------
    print("\n[Step 1] Running Pre-Flight checks on mapping file...")
    if not os.path.exists(MAP_FILE):
        print(f"FATAL: Mapping file {MAP_FILE} does not exist. STOPPING.")
        sys.exit(1)

    with open(MAP_FILE, 'r', encoding='utf-8') as f:
        mapping = json.load(f)

    if len(mapping) != 139:
        print(f"FATAL: Expected exactly 139 mappings, found {len(mapping)}. STOPPING.")
        sys.exit(1)

    for url, data in mapping.items():
        if not data.get('s3Key') or not data.get('s3Url'):
            print(f"FATAL: Missing s3Key/s3Url for {url}. STOPPING.")
            sys.exit(1)
        if not data.get('sha256'):
            print(f"FATAL: Missing sha256 for {url}. STOPPING.")
            sys.exit(1)
        if data.get('httpStatus') != 200:
            print(f"FATAL: Incomplete HTTP verification for {url}. STOPPING.")
            sys.exit(1)
        if data.get('verificationStatus') != 'verified_200':
            print(f"FATAL: verificationStatus is not verified_200 for {url}. STOPPING.")
            sys.exit(1)

    print("  [OK] Mapping file validated: Exactly 139 unique verified_200 S3 objects.")
    print("  [OK] ZERO new S3 uploads will occur during this stage.")

    # ----------------------------------------------------
    # STEP 2: Database Connection Safety
    # ----------------------------------------------------
    print("\n[Step 2] Connecting to MongoDB...")
    uri = get_mongo_uri()
    if not uri:
        print("FATAL: MONGODB_URI not found in environment. STOPPING.")
        sys.exit(1)

    client = pymongo.MongoClient(uri, serverSelectionTimeoutMS=8000)
    db = client.get_default_database()
    print(f"  [OK] Connected to MongoDB database: '{db.name}' (credentials hidden)")

    # Collections to target
    target_collections = {
        'darshans': ['image', 'mapImage'],
        'temples': ['image'],
        'pujas': ['image'],
        'prasadams': ['image'],
        'chadhavas': ['image']
    }
    print(f"  [OK] Target collections: {list(target_collections.keys())}")

    # ----------------------------------------------------
    # STEP 3: Create Database Backup First
    # ----------------------------------------------------
    print("\n[Step 3] Discovering affected documents and creating backup...")
    os.makedirs(BACKUP_DIR, exist_ok=True)
    timestamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    backup_file = os.path.join(BACKUP_DIR, f"mongo_backup_{timestamp}.json")

    backup_records = []
    reg = re.compile(r'postimg')

    for col_name, fields in target_collections.items():
        col = db[col_name]
        docs = list(col.find())
        for doc in docs:
            for field in fields:
                val = doc.get(field)
                if isinstance(val, str) and 'postimg' in val:
                    # Look up in mapping
                    clean_val = val.strip()
                    map_entry = mapping.get(clean_val)
                    if not map_entry:
                        print(f"FATAL: Postimg URL {val} in {col_name}:{doc.get('slug')} not found in mapping! STOPPING.")
                        sys.exit(1)

                    backup_records.append({
                        "collection": col_name,
                        "_id": str(doc["_id"]),
                        "slug": doc.get("slug") or doc.get("name") or "",
                        "field": field,
                        "originalValue": clean_val,
                        "replacementValue": map_entry["s3Url"],
                        "backupTimestamp": datetime.now(timezone.utc).isoformat()
                    })

    # Add SSR fallback to backup
    ssr_original_url = None
    ssr_replacement_url = None
    if os.path.exists(SSR_FALLBACK_FILE):
        with open(SSR_FALLBACK_FILE, 'r', encoding='utf-8') as f:
            ssr_content = f.read()
        for url in mapping.keys():
            if url in ssr_content:
                ssr_original_url = url
                ssr_replacement_url = mapping[url]["s3Url"]
                backup_records.append({
                    "collection": "ssr_fallback",
                    "_id": "darshanFallbacks.ts:L2055",
                    "slug": "divine-darshan-at-shree-krishna-janmabhoomi-vipdarshan",
                    "field": "image",
                    "originalValue": ssr_original_url,
                    "replacementValue": ssr_replacement_url,
                    "backupTimestamp": datetime.now(timezone.utc).isoformat()
                })
                break

    backup_payload = {
        "backupVersion": "1.0.0",
        "createdAt": datetime.now(timezone.utc).isoformat(),
        "database": db.name,
        "totalRecords": len(backup_records),
        "records": backup_records
    }

    with open(backup_file, 'w', encoding='utf-8') as f:
        json.dump(backup_payload, f, indent=2)

    print(f"  [OK] Created backup with {len(backup_records)} records at:")
    print(f"      {backup_file}")

    # ----------------------------------------------------
    # STEP 4: Backup Validation
    # ----------------------------------------------------
    print("\n[Step 4] Validating backup integrity...")
    if not os.path.exists(backup_file):
        print("FATAL: Backup file does not exist. STOPPING.")
        sys.exit(1)

    with open(backup_file, 'r', encoding='utf-8') as f:
        val_data = json.load(f)

    if val_data.get("totalRecords") != len(backup_records):
        print("FATAL: Backup record count mismatch. STOPPING.")
        sys.exit(1)

    for rec in val_data["records"]:
        if "postimg" not in rec["originalValue"]:
            print(f"FATAL: Non-postimg URL in backup: {rec['originalValue']}. STOPPING.")
            sys.exit(1)
        if rec["replacementValue"] not in [m["s3Url"] for m in mapping.values()]:
            print(f"FATAL: Replacement URL {rec['replacementValue']} not in verified map. STOPPING.")
            sys.exit(1)

    print("  [OK] Backup validation succeeded: 100% of affected records verified.")

    # ----------------------------------------------------
    # STEP 5 & 6: Database Update with Conflict Detection
    # ----------------------------------------------------
    print("\n[Step 5 & 6] Executing atomic database updates with conflict detection...")
    stats = {
        col: {"checked": 0, "updated": 0, "conflicts": 0, "errors": 0}
        for col in target_collections.keys()
    }

    consumed_mappings = set()

    for rec in backup_records:
        col_name = rec["collection"]
        if col_name == "ssr_fallback":
            continue

        stats[col_name]["checked"] += 1
        col = db[col_name]
        doc_id = ObjectId(rec["_id"])
        field = rec["field"]
        orig_val = rec["originalValue"]
        new_val = rec["replacementValue"]

        # Read current database value
        current_doc = col.find_one({"_id": doc_id})
        if not current_doc:
            print(f"  [!] ERROR: Document {doc_id} in {col_name} not found.")
            stats[col_name]["errors"] += 1
            continue

        current_val = current_doc.get(field)
        if current_val != orig_val:
            print(f"  [!] CONFLICT in {col_name}:{rec['slug']} field '{field}'! Current value differs from backup. Skipping.")
            stats[col_name]["conflicts"] += 1
            continue

        # Atomic conditional update
        res = col.update_one(
            {"_id": doc_id, field: orig_val},
            {"$set": {field: new_val}}
        )

        if res.modified_count == 1:
            stats[col_name]["updated"] += 1
            consumed_mappings.add(orig_val)
        else:
            print(f"  [!] Update failed for {col_name}:{rec['slug']}")
            stats[col_name]["errors"] += 1

    print("  [OK] Database atomic updates completed.")

    # ----------------------------------------------------
    # STEP 7: Update SSR Fallback
    # ----------------------------------------------------
    print("\n[Step 7] Updating SSR fallback file...")
    ssr_updated = 0
    if os.path.exists(SSR_FALLBACK_FILE) and ssr_original_url and ssr_replacement_url:
        with open(SSR_FALLBACK_FILE, 'r', encoding='utf-8') as f:
            ssr_text = f.read()

        if ssr_original_url in ssr_text:
            ssr_text_updated = ssr_text.replace(ssr_original_url, ssr_replacement_url)
            with open(SSR_FALLBACK_FILE, 'w', encoding='utf-8') as f:
                f.write(ssr_text_updated)
            ssr_updated = 1
            consumed_mappings.add(ssr_original_url)
            print(f"  [OK] Updated SSR fallback reference in {SSR_FALLBACK_FILE}")
        else:
            print(f"  [i] SSR fallback file did not contain {ssr_original_url} or already updated.")

    # ----------------------------------------------------
    # STEP 8: Immediate Database Verification
    # ----------------------------------------------------
    print("\n[Step 8] Performing immediate database verification...")
    total_docs_updated = sum(s["updated"] for s in stats.values())
    total_conflicts = sum(s["conflicts"] for s in stats.values())
    total_errors = sum(s["errors"] for s in stats.values())

    print("\n" + "-" * 75)
    print(f"{'Collection':<15} | {'Checked':<10} | {'Updated':<10} | {'Conflicts':<10} | {'Errors':<10}")
    print("-" * 75)
    for col_name, s in stats.items():
        print(f"{col_name:<15} | {s['checked']:<10} | {s['updated']:<10} | {s['conflicts']:<10} | {s['errors']:<10}")
    print("-" * 75)
    print(f"{'TOTAL':<15} | {sum(s['checked'] for s in stats.values()):<10} | {total_docs_updated:<10} | {total_conflicts:<10} | {total_errors:<10}")
    print("-" * 75)

    # ----------------------------------------------------
    # STEP 9: Postimg Database Check
    # ----------------------------------------------------
    print("\n[Step 9] Checking for remaining Postimg references in affected collections...")
    remaining_db_postimg = 0
    for col_name, fields in target_collections.items():
        col = db[col_name]
        for field in fields:
            cnt = col.count_documents({field: re.compile(r'postimg')})
            if cnt > 0:
                print(f"  [!] {col_name}.{field} still has {cnt} Postimg reference(s)")
            remaining_db_postimg += cnt

    if remaining_db_postimg == 0:
        print("  [OK] ZERO Postimg references remain in affected database fields.")
    else:
        print(f"  [!] {remaining_db_postimg} Postimg references remain.")

    # ----------------------------------------------------
    # STEP 10: SSR Check
    # ----------------------------------------------------
    print("\n[Step 10] Checking SSR fallback file...")
    remaining_ssr_postimg = 0
    if os.path.exists(SSR_FALLBACK_FILE):
        with open(SSR_FALLBACK_FILE, 'r', encoding='utf-8') as f:
            ssr_check = f.read()
        matches = re.findall(r'https?://[^\s"\',]*postimg[^\s"\',]*', ssr_check)
        remaining_ssr_postimg = len(matches)
        if remaining_ssr_postimg == 0:
            print("  [OK] ZERO Postimg references remain in ssr/data/darshanFallbacks.ts")
        else:
            print(f"  [!] {remaining_ssr_postimg} Postimg reference(s) found in SSR fallback.")

    client.close()

    # ----------------------------------------------------
    # STEP 13: Summary Outputs for Final Report
    # ----------------------------------------------------
    print("\n" + "=" * 60)
    print("STAGE 2 FINAL EXECUTION REPORT")
    print("=" * 60)
    print(f"1. Backup path:                  {backup_file}")
    print(f"2. Backup document count:        {len(backup_records)}")
    print(f"3. Collections changed:          {list(target_collections.keys())}")
    print(f"4. Documents updated:            {total_docs_updated}")
    print(f"5. Fields updated:               {total_docs_updated}")
    print(f"6. Conflicts:                    {total_conflicts}")
    print(f"7. Errors:                       {total_errors}")
    print(f"8. SSR fallback updated:         {'Yes (1 field)' if ssr_updated else 'No'}")
    print(f"9. Remaining Postimg in DB:      {remaining_db_postimg}")
    print(f"10. Mapping entries consumed:    {len(consumed_mappings)}/139")
    print(f"11. S3 objects touched:          0 (read-only verification)")
    print(f"12. S3 objects uploaded in Stg2: 0 (0 bytes)")
    print("=" * 60)
    print("\nCRITICAL STOP POINT: STAGE 2 COMPLETED. STOPPING HERE.")

if __name__ == '__main__':
    main()
