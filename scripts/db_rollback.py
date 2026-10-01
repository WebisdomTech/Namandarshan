#!/usr/bin/env python3
"""
NamanDarshan — Migration Rollback Engine
Reads the latest backup from scripts/backups/mongo_backup_*.json,
restores all original Postimg URLs to the exact MongoDB fields,
and reverts ssr/data/darshanFallbacks.ts back to the original Postimg URL.
"""

import os
import sys
import json
import pymongo
from bson import ObjectId

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
BACKUP_DIR = os.path.join(os.path.dirname(__file__), 'backups')
SSR_FALLBACK_FILE = os.path.join(ROOT_DIR, 'ssr', 'data', 'darshanFallbacks.ts')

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
    print("NAMANDARSHAN — DATABASE & SSR ROLLBACK ENGINE")
    print("=" * 60)

    if not os.path.exists(BACKUP_DIR):
        print(f"FATAL: Backup directory {BACKUP_DIR} not found. STOPPING.")
        sys.exit(1)

    backup_files = [f for f in os.listdir(BACKUP_DIR) if f.startswith("mongo_backup_") and f.endswith(".json")]
    if not backup_files:
        print(f"FATAL: No backup files found in {BACKUP_DIR}. STOPPING.")
        sys.exit(1)

    latest_backup = os.path.join(BACKUP_DIR, sorted(backup_files)[-1])
    print(f"Using latest backup: {latest_backup}")

    with open(latest_backup, 'r', encoding='utf-8') as f:
        data = json.load(f)

    records = data.get("records", [])
    print(f"Found {len(records)} records to restore.")

    uri = get_mongo_uri()
    if not uri:
        print("FATAL: MONGODB_URI not found. STOPPING.")
        sys.exit(1)

    client = pymongo.MongoClient(uri, serverSelectionTimeoutMS=8000)
    db = client.get_default_database()

    db_restored = 0
    ssr_restored = 0

    for rec in records:
        col_name = rec["collection"]
        if col_name == "ssr_fallback":
            orig_val = rec["originalValue"]
            new_val = rec["replacementValue"]
            if os.path.exists(SSR_FALLBACK_FILE):
                with open(SSR_FALLBACK_FILE, 'r', encoding='utf-8') as f:
                    text = f.read()
                if new_val in text:
                    text = text.replace(new_val, orig_val)
                    with open(SSR_FALLBACK_FILE, 'w', encoding='utf-8') as f:
                        f.write(text)
                    ssr_restored += 1
            continue

        col = db[col_name]
        doc_id = ObjectId(rec["_id"])
        field = rec["field"]
        orig_val = rec["originalValue"]
        new_val = rec["replacementValue"]

        res = col.update_one(
            {"_id": doc_id, field: new_val},
            {"$set": {field: orig_val}}
        )
        if res.modified_count == 1:
            db_restored += 1

    client.close()

    print(f"\nRollback Summary:")
    print(f"  - Database fields restored: {db_restored}")
    print(f"  - SSR fallback restored:    {ssr_restored}")
    print("=" * 60)

if __name__ == '__main__':
    main()
