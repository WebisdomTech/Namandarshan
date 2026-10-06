import sqlite3

conn = sqlite3.connect('C:/Users/User/.gemini/antigravity-ide/conversations/2652e62d-8396-409f-a9b0-d7ed0bb30ba4.db')
cur = conn.cursor()
cur.execute('SELECT * FROM steps WHERE rowid=1478;')
row = cur.fetchone()

for i, col in enumerate(row):
    if isinstance(col, bytes):
        txt = col.decode('utf-8', errors='ignore')
        print(f"Col {i} len {len(txt)}")
        with open('tmp/2652_1478.md', 'w', encoding='utf-8') as f:
            f.write(txt)
        print("Wrote tmp/2652_1478.md")
    elif isinstance(col, str):
        print(f"Col {i} str len {len(col)}")
