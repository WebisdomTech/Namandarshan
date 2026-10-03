import json
import urllib.request
import urllib.error
from concurrent.futures import ThreadPoolExecutor, as_completed

with open('scripts/postimg-to-s3-map.json', 'r', encoding='utf-8') as f:
    primary = json.load(f)
with open('scratch/db_postimg_scan.json', 'r', encoding='utf-8') as f:
    scan = json.load(f)

new_refs = [m for m in scan['matches'] if m['url'] not in primary]
unique_urls = sorted(list(set(m['url'] for m in new_refs)))
print(f'Checking {len(unique_urls)} unique URLs with 12 workers...')

headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'}

def check_one(url):
    req = urllib.request.Request(url, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=12) as resp:
            content_type = resp.headers.get('Content-Type')
            content_length = resp.headers.get('Content-Length')
            return url, {'status': resp.status, 'type': content_type, 'size': content_length}
    except urllib.error.HTTPError as e:
        return url, {'status': e.code, 'error': str(e)}
    except Exception as e:
        return url, {'status': 0, 'error': str(e)}

results = {}
with ThreadPoolExecutor(max_workers=12) as executor:
    futures = {executor.submit(check_one, url): url for url in unique_urls}
    done = 0
    for future in as_completed(futures):
        url, res = future.result()
        results[url] = res
        done += 1
        if done % 20 == 0 or done == len(unique_urls):
            print(f'Checked {done}/{len(unique_urls)}...')

with open('scratch/postimg_urls_status.json', 'w', encoding='utf-8') as f:
    json.dump(results, f, indent=2)

status_counts = {}
for u, r in results.items():
    s = r['status']
    status_counts[s] = status_counts.get(s, 0) + 1

print('Status Summary:', status_counts)
failed = [u for u, r in results.items() if r['status'] != 200]
if failed:
    print(f'Non-200 URLs ({len(failed)}):')
    for u in failed:
        print(f'  {u} -> {results[u]}')
