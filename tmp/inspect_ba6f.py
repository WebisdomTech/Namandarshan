import sqlite3

conn = sqlite3.connect('C:/Users/User/.gemini/antigravity-ide/conversations/ba6f56ad-3a90-4f68-abfa-709dfc78a5db.db')
cur = conn.cursor()
cur.execute('SELECT * FROM steps WHERE rowid=74;')
row = cur.fetchone()

for i, col in enumerate(row):
    if isinstance(col, bytes):
        txt = col.decode('utf-8', errors='ignore')
        print(f"Col {i} len {len(txt)}")
        with open('tmp/ba6f_74.md', 'w', encoding='utf-8') as f:
            f.write(txt)
    elif isinstance(col, str):
        print(f"Col {i} str len {len(col)}")
        with open('tmp/ba6f_74.md', 'w', encoding='utf-8') as f:
            f.write(col)
