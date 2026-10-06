import json

p = r"C:\Users\User\.gemini\antigravity-ide\brain\f9c9a671-613d-4817-8ab6-ddd3fdaf1146\.system_generated\logs\transcript_full.jsonl"
print("Scanning f9c9a671 for figma / reconciliation...")
found = 0
with open(p, 'r', encoding='utf-8', errors='ignore') as f:
    for line in f:
        if 'figma' in line.lower() or 'reconciliation' in line.lower():
            try:
                data = json.loads(line)
                step = data.get('step_index')
                typ = data.get('type')
                print(f"Step {step} ({typ}): line len {len(line)}")
                found += 1
            except Exception:
                pass
print(f"Total found: {found}")
