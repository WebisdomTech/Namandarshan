#!/usr/bin/env python3
"""
NamanDarshan — Apply Secondary Database Updates & Verification Engine
Safely performs atomic conditional updates for secondary temple narrative & booking images.
"""

import os
import sys
import json
import re
from datetime import datetime, timezone
import pymongo
from bson import ObjectId
from bson.codec_options import CodecOptions, DatetimeConversion

if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
if hasattr(sys.stderr, 'reconfigure'):
    sys.stderr.reconfigure(encoding='utf-8', errors='replace')

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
MAP_FILE = os.path.join(os.path.dirname(__file__), 'postimg-secondary-to-s3-map.json')
SCAN_FILE = os.path.join(ROOT_DIR, 'scratch', 'db_postimg_scan.json')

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
    print("=" * 70)
    print("STAGE 9: APPLY SECONDARY MONGODB UPDATES & VERIFICATION")
    print("=" * 70)

    if not os.path.exists(MAP_FILE):
        print(f"FATAL: Mapping file {MAP_FILE} does not exist. STOPPING.")
        sys.exit(1)

    with open(MAP_FILE, 'r', encoding='utf-8') as f:
        mapping = json.load(f)

    with open(SCAN_FILE, 'r', encoding='utf-8') as f:
        scan_data = json.load(f)

    matches = scan_data['matches']
    print(f"[Pre-Flight] Found {len(matches)} discovered references.")
    print(f"[Pre-Flight] Loaded {len(mapping)} secondary mapping entries.")

    uri = get_mongo_uri()
    if not uri:
        print("FATAL: MONGODB_URI not found. STOPPING.")
        sys.exit(1)

    client = pymongo.MongoClient(uri, serverSelectionTimeoutMS=10000)
    db = client.get_default_database()
    options = CodecOptions(datetime_conversion=DatetimeConversion.DATETIME_CLAMP)
    print(f"  Connected to DB: '{db.name}'")

    updated_count = 0
    conflict_count = 0
    skipped_count = 0

    print("\n[Executing Conditional Updates]...")
    for idx, m in enumerate(matches, 1):
        url = m['url']
        col_name = m['collection']
        doc_id = m['id']
        field = m['field']
        slug = m['slug']

        # Format array paths: bookingDetails.items[0].image -> bookingDetails.items.0.image
        mongo_field = re.sub(r'\[(\d+)\]', r'.\1', field)

        entry = mapping.get(url)
        if not entry or entry.get('status') != 'verified_200' or not entry.get('s3Url'):
            print(f"  [{idx}/{len(matches)}] Skipping {col_name}:{slug} ({mongo_field}) -> Status: {entry.get('status') if entry else 'unmapped'}")
            skipped_count += 1
            continue

        s3_url = entry['s3Url']
        col = db.get_collection(col_name, codec_options=options)

        # Conditional update filter: matching ID and exact original URL
        filt = {
            '_id': ObjectId(doc_id),
            mongo_field: url
        }
        update = {
            '$set': {
                mongo_field: s3_url
            }
        }

        res = col.update_one(filt, update)
        if res.matched_count == 1 and res.modified_count == 1:
            updated_count += 1
        elif res.matched_count == 0:
            # Check if it was already updated to the target s3_url
            curr = col.find_one({'_id': ObjectId(doc_id)})
            # drill down to current value
            val = curr
            for part in mongo_field.split('.'):
                if isinstance(val, dict):
                    val = val.get(part)
                elif isinstance(val, list) and part.isdigit():
                    val = val[int(part)] if int(part) < len(val) else None
                else:
                    val = None
            if val == s3_url:
                print(f"  [{idx}/{len(matches)}] Already up-to-date: {col_name}:{slug}")
            else:
                print(f"  [CONFLICT] Document {doc_id} in {col_name} field {mongo_field} mismatch! Current value: {val}")
                conflict_count += 1

    print("\n" + "-" * 50)
    print("MONGODB CONDITIONAL UPDATE SUMMARY")
    print("-" * 50)
    print(f"  Successfully updated : {updated_count}")
    print(f"  Conflicts / errors   : {conflict_count}")
    print(f"  Skipped (e.g. 404)   : {skipped_count}")

    # Immediate Post-Update Verification
    print("\n[Post-Update Verification on Target Fields]...")
    temples_col = db.get_collection('temples', codec_options=options)
    narrative_fields = ['historyArchitectureImage', 'religiousSignificanceImage', 'festivalCelebrationsImage']
    temple_postimg_remaining = 0
    for nf in narrative_fields:
        cnt = temples_col.count_documents({nf: {'$regex': 'postimg', '$options': 'i'}})
        print(f"  temples.{nf} postimg count: {cnt}")
        temple_postimg_remaining += cnt

    bookings_col = db.get_collection('bookings', codec_options=options)
    booking_cnt = bookings_col.count_documents({'bookingDetails.items.0.image': {'$regex': 'postimg', '$options': 'i'}})
    print(f"  bookings.bookingDetails.items.0.image postimg count: {booking_cnt}")

    print("\n[S3 Image Verification on Updated Fields]...")
    for nf in narrative_fields:
        cnt_s3 = temples_col.count_documents({nf: {'$regex': 'namandarshan-bucket\.s3', '$options': 'i'}})
        print(f"  temples.{nf} S3 count: {cnt_s3}")

    print("=" * 70)
    if temple_postimg_remaining == 0 and booking_cnt == 0 and conflict_count == 0:
        print("ALL TARGET TEMPLE NARRATIVE AND BOOKING POSTIMG REFERENCES CLEARED (COUNT = 0)!")
    else:
        print(f"WARNING: Remaining Postimg in temples: {temple_postimg_remaining}, conflicts: {conflict_count}")
    print("=" * 70)

if __name__ == '__main__':
    main()
