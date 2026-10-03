#!/usr/bin/env python3
"""
NamanDarshan — Stage 3.1: Database Read-Only Verification
Connects strictly read-only to MongoDB, checks all 170 migrated fields across
the 5 collections, verifies S3 URL match against mapping, and checks for 0 Postimg references.
"""

import os
import sys
import json
import re
import pymongo
from bson import ObjectId

if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
if hasattr(sys.stderr, 'reconfigure'):
    sys.stderr.reconfigure(encoding='utf-8', errors='replace')

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
MAP_FILE = os.path.join(os.path.dirname(__file__), 'postimg-to-s3-map.json')
BACKUP_FILE = os.path.join(os.path.dirname(__file__), 'backups', 'mongo_backup_20260929T084041Z.json')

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
    print("STAGE 3.1 — DATABASE READ-ONLY VERIFICATION")
    print("=" * 60)

    with open(MAP_FILE, 'r', encoding='utf-8') as f:
        mapping = json.load(f)

    with open(BACKUP_FILE, 'r', encoding='utf-8') as f:
        backup = json.load(f)

    backup_records = [r for r in backup["records"] if r["collection"] != "ssr_fallback"]

    uri = get_mongo_uri()
    client = pymongo.MongoClient(uri, serverSelectionTimeoutMS=8000)
    db = client.get_default_database()

    target_collections = ['darshans', 'temples', 'pujas', 'prasadams', 'chadhavas']
    stats = {c: {"checked": 0, "expected_s3": 0, "postimg_remaining": 0, "mismatch": 0, "error": 0} for c in target_collections}

    for rec in backup_records:
        col_name = rec["collection"]
        stats[col_name]["checked"] += 1
        col = db[col_name]
        doc_id = ObjectId(rec["_id"])
        field = rec["field"]
        expected_s3 = rec["replacementValue"]

        doc = col.find_one({"_id": doc_id})
        if not doc:
            stats[col_name]["error"] += 1
            print(f"  [!] Missing document {doc_id} in {col_name}")
            continue

        actual_val = doc.get(field)
        if actual_val == expected_s3:
            stats[col_name]["expected_s3"] += 1
        else:
            stats[col_name]["mismatch"] += 1
            print(f"  [!] Mismatch in {col_name}:{rec['slug']} {field}: Expected {expected_s3}, got {actual_val}")

        if isinstance(actual_val, str) and "postimg" in actual_val:
            stats[col_name]["postimg_remaining"] += 1

    # Scan entire collections for any lingering postimg references
    broad_scan = {}
    for col_name in target_collections:
        col = db[col_name]
        docs = list(col.find())
        postimg_count = 0
        for doc in docs:
            for k, v in doc.items():
                if isinstance(v, str) and "postimg" in v:
                    postimg_count += 1
        broad_scan[col_name] = postimg_count

    client.close()

    print("\n" + "-" * 75)
    print(f"{'Collection':<12} | {'Checked':<8} | {'Expected S3':<12} | {'Postimg Rem.':<12} | {'Mismatch':<9} | {'Error':<6}")
    print("-" * 75)
    tot_checked = sum(s["checked"] for s in stats.values())
    tot_s3 = sum(s["expected_s3"] for s in stats.values())
    tot_postimg = sum(s["postimg_remaining"] for s in stats.values())
    tot_mismatch = sum(s["mismatch"] for s in stats.values())
    tot_err = sum(s["error"] for s in stats.values())

    for col_name, s in stats.items():
        print(f"{col_name:<12} | {s['checked']:<8} | {s['expected_s3']:<12} | {s['postimg_remaining']:<12} | {s['mismatch']:<9} | {s['error']:<6}")
    print("-" * 75)
    print(f"{'TOTAL':<12} | {tot_checked:<8} | {tot_s3:<12} | {tot_postimg:<12} | {tot_mismatch:<9} | {tot_err:<6}")
    print("-" * 75)

    print(f"\nBroad Collection Scan (all string fields across all docs):")
    for col_name, cnt in broad_scan.items():
        print(f"  - {col_name:<12}: {cnt} postimg references")

    results = {
        "stats": stats,
        "totals": {
            "checked": tot_checked,
            "expected_s3": tot_s3,
            "postimg_remaining": tot_postimg,
            "mismatch": tot_mismatch,
            "error": tot_err
        },
        "broad_scan": broad_scan
    }
    with open(os.path.join(ROOT_DIR, 'tmp', 'stage3_1_db_report.json'), 'w', encoding='utf-8') as f:
        json.dump(results, f, indent=2)

if __name__ == '__main__':
    main()
