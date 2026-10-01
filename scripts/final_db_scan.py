import os
import sys
import json
from pymongo import MongoClient
from bson.codec_options import CodecOptions, DatetimeConversion
from collections import Counter

if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
if hasattr(sys.stderr, 'reconfigure'):
    sys.stderr.reconfigure(encoding='utf-8', errors='replace')

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))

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

uri = get_mongo_uri()
client = MongoClient(uri, serverSelectionTimeoutMS=10000)
db = client.get_default_database()
options = CodecOptions(datetime_conversion=DatetimeConversion.DATETIME_CLAMP)

collections = db.list_collection_names()
print(f'Connected to DB: {db.name}')
print(f'Scanning all {len(collections)} collections...')

matches = []

def scan_value(val, path, doc_id, slug, cname):
    if isinstance(val, str):
        if 'postimg' in val.lower():
            matches.append({
                'collection': cname,
                'id': str(doc_id),
                'slug': slug,
                'field': path,
                'url': val.strip()
            })
    elif isinstance(val, list):
        for idx, item in enumerate(val):
            scan_value(item, f'{path}[{idx}]', doc_id, slug, cname)
    elif isinstance(val, dict):
        for k, v in val.items():
            scan_value(v, f'{path}.{k}' if path else k, doc_id, slug, cname)

for cname in collections:
    coll = db.get_collection(cname, codec_options=options)
    try:
        for doc in coll.find():
            doc_id = doc.get('_id')
            slug = doc.get('slug', doc.get('name', doc.get('title', 'no-slug')))
            for k, v in doc.items():
                if k == '_id':
                    continue
                scan_value(v, k, doc_id, slug, cname)
    except Exception as e:
        print(f'Error reading collection {cname}: {e}')

print('=' * 70)
print('STAGE 15: FINAL COMPLETE DATABASE SCAN REPORT')
print('=' * 70)
print(f'Total Postimg references remaining in MongoDB: {len(matches)}')

field_counts = Counter(f"{m['collection']}.{m['field']}" for m in matches)
if field_counts:
    print('Remaining field breakdown:')
    for f, cnt in sorted(field_counts.items()):
        print(' ', f, ':', cnt)
    for m in matches:
        print('    [' + m['collection'] + '.' + m['field'] + '] ID: ' + m['id'] + ' | URL: ' + m['url'])
else:
    print('ZERO POSTIMG REFERENCES REMAIN IN MONGODB!')

print('=' * 70)
