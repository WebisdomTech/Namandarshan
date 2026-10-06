import os

print("Searching for files containing 'Section 16' or 'SECTION 16'...")
matches = []

dirs_to_check = [
    r"C:\Users\User\Downloads",
    r"C:\Users\User\Desktop",
    r"C:\Users\User\Documents",
    r"C:\webisdom\namancopy\namandarshan",
    r"C:\webisdom\New folder\namandarshan",
    r"C:\Users\User\.gemini"
]

for base in dirs_to_check:
    if not os.path.exists(base): continue
    for root, dirs, files in os.walk(base):
        if 'node_modules' in dirs: dirs.remove('node_modules')
        if '.git' in dirs: dirs.remove('.git')
        for f in files:
            if f.endswith(('.md', '.txt', '.json', '.html', '.ts', '.tsx', '.py', '.cjs', '.mjs', '.log')):
                p = os.path.join(root, f)
                try:
                    with open(p, 'r', encoding='utf-8', errors='ignore') as fp:
                        txt = fp.read()
                        if 'Section 16' in txt or 'SECTION 16' in txt:
                            if 'Figma' in txt or 'reconciliation' in txt or 'VISUAL GAPS' in txt or 'Section 16' in txt:
                                matches.append((p, len(txt)))
                                print(f"MATCH: {p} ({len(txt)} bytes)")
                except Exception:
                    pass

print(f"Total matches: {len(matches)}")
