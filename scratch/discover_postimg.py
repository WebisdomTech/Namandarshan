import os
import json
import re
from pymongo import MongoClient
from bson.codec_options import CodecOptions, DatetimeConversion
from collections import Counter, defaultdict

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
if not uri:
    print('Error: MONGODB_URI not found')
    exit(1)

client = MongoClient(uri, serverSelectionTimeoutMS=10000)
db = client.get_default_database()
if db is None:
    db = client['temples']
print(f'Connected to DB: {db.name}')

options = CodecOptions(datetime_conversion=DatetimeConversion.DATETIME_CLAMP)
collections = db.list_collection_names()
print(f'Scanning {len(collections)} collections...')

postimg_matches = []

def scan_value(val, path, doc_id, slug, cname):
    if isinstance(val, str):
        if 'postimg' in val.lower():
            postimg_matches.append({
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

print(f'\n========================================')
print(f'STAGE 0 & 1: POSTIMG DISCOVERY SCAN REPORT')
print(f'========================================')
print(f'Total Postimg references in MongoDB: {len(postimg_matches)}')

unique_urls = set(m['url'] for m in postimg_matches)
print(f'Total Unique Postimg URLs: {len(unique_urls)}')

field_counts = Counter(f"{m['collection']}.{m['field']}" for m in postimg_matches)
print('\nField Distribution:')
for f, cnt in sorted(field_counts.items(), key=lambda x: -x[1]):
    print(f'  {f}: {cnt}')

# Also group by unique URL to see duplicate counts
url_to_refs = defaultdict(list)
for m in postimg_matches:
    url_to_refs[m['url']].append(m)

print(f'\nURL Duplication Summary:')
single_ref_urls = sum(1 for u, refs in url_to_refs.items() if len(refs) == 1)
multi_ref_urls = sum(1 for u, refs in url_to_refs.items() if len(refs) > 1)
print(f'  URLs with single reference: {single_ref_urls}')
print(f'  URLs shared across multiple fields/documents: {multi_ref_urls}')

os.makedirs(os.path.join(ROOT_DIR, 'scratch'), exist_ok=True)
output_path = os.path.join(ROOT_DIR, 'scratch', 'db_postimg_scan.json')
with open(output_path, 'w', encoding='utf-8') as f:
    json.dump({
        'total_references': len(postimg_matches),
        'unique_urls_count': len(unique_urls),
        'field_distribution': dict(field_counts),
        'matches': postimg_matches
    }, f, indent=2)

print(f'\nFull discovery written to: {output_path}')
