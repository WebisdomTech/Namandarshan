import os
import datetime

brain_dir = r"C:\Users\User\.gemini\antigravity-ide\brain"

today_images = []

for root, dirs, files in os.walk(brain_dir):
    if '.tempmediaStorage' in root or '.user_uploaded' in root:
        for f in files:
            if f.endswith(('.png', '.jpg', '.webp')):
                full = os.path.join(root, f)
                try:
                    s = os.stat(full)
                    # check if modified today (2026-10-01)
                    mtime = datetime.datetime.fromtimestamp(s.st_mtime)
                    if mtime.strftime('%Y-%m-%d') == '2026-10-01':
                        today_images.append((full, s.st_size, mtime))
                except Exception:
                    pass

today_images.sort(key=lambda x: x[2], reverse=True)
print(f"Total images from today: {len(today_images)}")
for p, sz, mt in today_images[:40]:
    print(f"{mt.strftime('%H:%M:%S')} | {sz} bytes | {p}")
