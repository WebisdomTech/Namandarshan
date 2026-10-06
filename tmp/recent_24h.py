import os, time

now = time.time()
print("Files modified in last 24h in c:\\webisdom:")
for root, dirs, files in os.walk(r"c:\webisdom"):
    if 'node_modules' in dirs: dirs.remove('node_modules')
    if '.git' in dirs: dirs.remove('.git')
    for f in files:
        p = os.path.join(root, f)
        try:
            mtime = os.path.getmtime(p)
            if now - mtime < 24 * 3600:
                print(f"{time.strftime('%Y-%m-%d %H:%M:%S', time.localtime(mtime))} | {p}")
        except Exception:
            pass
