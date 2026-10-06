import sqlite3

dbs = [
    '2652e62d-8396-409f-a9b0-d7ed0bb30ba4.db',
    '8c41d969-8d8f-4883-8158-8cd0626add06.db',
    '95539e5d-d93a-4f5e-a138-34c3b6c29150.db',
    'ba6f56ad-3a90-4f68-abfa-709dfc78a5db.db',
    'c6c5211a-f329-423d-afde-cf2dda489e5b.db',
    'ef472040-168e-4622-a632-a4461add4f63.db'
]

for db in dbs:
    path = 'C:/Users/User/.gemini/antigravity-ide/conversations/' + db
    conn = sqlite3.connect(path)
    cur = conn.cursor()
    cur.execute('SELECT rowid, * FROM steps;')
    for row in cur.fetchall():
        for i, col in enumerate(row):
            txt = ''
            if isinstance(col, bytes):
                txt = col.decode('utf-8', errors='ignore')
            elif isinstance(col, str):
                txt = col
            if 'SECTION 16' in txt or 'Section 16' in txt or 'namandarshan.com' in txt:
                print(f"MATCH in {db} rowid={row[0]} col={i} (len: {len(txt)})")
                with open(f"tmp/target_recon_{db}.md", "w", encoding="utf-8") as out:
                    out.write(txt)
                print(f"Saved to tmp/target_recon_{db}.md")
                break
