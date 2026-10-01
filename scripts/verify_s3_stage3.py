#!/usr/bin/env python3
"""
NamanDarshan — Stage 3.2: S3 Read-Only Verification
Strictly read-only inspection of all 139 S3 objects:
Checks HTTP 200, Content-Type = image/webp, Cache-Control, downloads and verifies
image readability and dimensions with Pillow.
"""

import os
import sys
import json
import urllib.request
import io
from PIL import Image

if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
if hasattr(sys.stderr, 'reconfigure'):
    sys.stderr.reconfigure(encoding='utf-8', errors='replace')

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
MAP_FILE = os.path.join(os.path.dirname(__file__), 'postimg-to-s3-map.json')

def main():
    print("=" * 60)
    print("STAGE 3.2 — S3 READ-ONLY VERIFICATION")
    print("=" * 60)

    with open(MAP_FILE, 'r', encoding='utf-8') as f:
        mapping = json.load(f)

    urls = list(mapping.keys())
    print(f"Verifying {len(urls)} S3 objects (Read-Only HTTP GET + Pillow validation)...")

    verified_count = 0
    failed_count = 0
    failures = []

    for i, (orig_url, entry) in enumerate(mapping.items()):
        s3_url = entry["s3Url"]
        expected_w = entry["width"]
        expected_h = entry["height"]

        try:
            req = urllib.request.Request(s3_url, headers={'User-Agent': 'Mozilla/5.0'})
            with urllib.request.urlopen(req, timeout=15) as resp:
                status = resp.status
                content_type = resp.headers.get('Content-Type', '')
                cache_control = resp.headers.get('Cache-Control', '')
                raw_bytes = resp.read()

                if status != 200:
                    raise Exception(f"HTTP status {status}")

                if "image/webp" not in content_type:
                    raise Exception(f"Invalid Content-Type: {content_type}")

                if not cache_control:
                    raise Exception("Missing Cache-Control header")

                # Verify image readability with Pillow
                with Image.open(io.BytesIO(raw_bytes)) as img:
                    if img.format != "WEBP":
                        raise Exception(f"Image format mismatch: {img.format}")
                    w, h = img.size
                    if w != expected_w or h != expected_h:
                        raise Exception(f"Dimension mismatch: expected {expected_w}x{expected_h}, got {w}x{h}")

                verified_count += 1
                if (i + 1) % 25 == 0 or (i + 1) == len(urls):
                    print(f"  [{i + 1}/{len(urls)}] Verified OK: {entry['s3Key']}")

        except Exception as e:
            failed_count += 1
            failures.append({"s3Url": s3_url, "error": str(e)})
            print(f"  [!] FAILED: {s3_url} - {str(e)}")

    print("\n" + "=" * 60)
    print("S3 VERIFICATION RESULT:")
    print(f"  Total Checked:        {len(urls)}")
    print(f"  Verified 100% OK:     {verified_count}")
    print(f"  Failed:               {failed_count}")
    print("=" * 60)

    report_path = os.path.join(ROOT_DIR, 'tmp', 'stage3_2_s3_report.json')
    os.makedirs(os.path.dirname(report_path), exist_ok=True)
    with open(report_path, 'w', encoding='utf-8') as f:
        json.dump({
            "totalChecked": len(urls),
            "verified": verified_count,
            "failed": failed_count,
            "failures": failures
        }, f, indent=2)

if __name__ == '__main__':
    main()
