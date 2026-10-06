import os

search_phrase = "Homepage largely matches Figma"
search_phrase2 = "Figma design language has been extended"

print(f"Searching for: {search_phrase}")

def search_in_dir(base_dir, max_depth=4):
    for root, dirs, files in os.walk(base_dir):
        # skip heavy dirs
        if 'node_modules' in dirs: dirs.remove('node_modules')
        if '.git' in dirs: dirs.remove('.git')
        if 'AppData' in dirs: dirs.remove('AppData')
        
        depth = root[len(base_dir):].count(os.sep)
        if depth > max_depth:
            continue
            
        for f in files:
            if f.endswith(('.md', '.txt', '.json', '.html', '.ts', '.tsx', '.log')):
                p = os.path.join(root, f)
                try:
                    with open(p, 'r', encoding='utf-8', errors='ignore') as fp:
                        content = fp.read()
                        if search_phrase in content or search_phrase2 in content:
                            print("FOUND MATCH:", p)
                except Exception:
                    pass

for d in ['C:/webisdom', 'C:/Users/User/.gemini', 'C:/Users/User']:
    if os.path.exists(d):
        search_in_dir(d)

print("Search finished.")
