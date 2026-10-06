import sqlite3

conn = sqlite3.connect('C:/Users/User/.gemini/antigravity-ide/conversations/c6c5211a-f329-423d-afde-cf2dda489e5b.db')
cur = conn.cursor()
cur.execute('SELECT * FROM steps WHERE rowid=446;')
row = cur.fetchone()

for i, col in enumerate(row):
    if isinstance(col, bytes):
        txt = col.decode('utf-8', errors='ignore')
        print(f"Col {i} len {len(txt)}")
        with open('tmp/c6c5_446.md', 'w', encoding='utf-8') as f:
            f.write(txt)
        print("Wrote tmp/c6c5_446.md")
    elif isinstance(col, str):
        print(f"Col {i} str len {len(col)}")
