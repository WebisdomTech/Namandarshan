import json

p = r"C:\Users\User\.gemini\antigravity-ide\brain\f9c9a671-613d-4817-8ab6-ddd3fdaf1146\.system_generated\logs\transcript_full.jsonl"

with open(p, 'r', encoding='utf-8', errors='ignore') as f:
    for line in f:
        try:
            data = json.loads(line)
            step = data.get('step_index')
            if step in (401, 2335):
                content = data.get('content') or json.dumps(data)
                with open(f"tmp/step_{step}.md", 'w', encoding='utf-8') as out:
                    out.write(content)
                print(f"Saved step {step} ({len(content)} chars)")
        except Exception:
            pass
print("Extraction complete.")
