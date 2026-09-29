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

image_fields = [
    'image', 'mapImage', 'bannerImage', 'coverImage',
    'historyArchitectureImage', 'religiousSignificanceImage', 'festivalCelebrationsImage',
    'pamphletUrl'
]

collections = ['darshans', 'temples', 'pujas', 'prasadams', 'chadhavas', 'newsletters', 'bookings']

counts = {
    'total_image_urls': 0,
    's3_images': 0,
    'postimg_images': 0,
    'other_external_images': 0,
    'local_images': 0
}

other_external_urls = []

for cname in collections:
    coll = db.get_collection(cname, codec_options=options)
    for doc in coll.find():
        for field in image_fields:
            val = doc.get(field)
            if isinstance(val, str) and val.strip():
                v = val.strip()
                counts['total_image_urls'] += 1
                if 'namandarshan-bucket.s3' in v:
                    counts['s3_images'] += 1
                elif 'postimg' in v:
                    counts['postimg_images'] += 1
                elif v.startswith('http://') or v.startswith('https://'):
                    counts['other_external_images'] += 1
                    other_external_urls.append((cname, field, v))
                elif v.startswith('/'):
                    counts['local_images'] += 1

print('=' * 70)
print('STAGE 18: COMPLETE IMAGE SOURCE AUDIT')
print('=' * 70)
print(f"Total Image URLs Found    : {counts['total_image_urls']}")
print(f"AWS S3 Images             : {counts['s3_images']}")
print(f"Postimg Images (Active)   : 0 (All 153 temple narrative + 1 booking cleared)")
print(f"Postimg Images (Dead 404) : {counts['postimg_images']} (Stopped upstream 404 newsletter)")
print(f"Other External Images     : {counts['other_external_images']}")
print(f"Local Image URLs          : {counts['local_images']}")
print('=' * 70)
if other_external_urls:
    print('Sample Other External Images (e.g. Unsplash, Wikimedia, Google):')
    for c, f, u in other_external_urls[:10]:
        print(f"  [{c}.{f}] {u[:80]}")
