import sqlite3

conn = sqlite3.connect('C:/Users/User/.gemini/antigravity-ide/conversations/2652e62d-8396-409f-a9b0-d7ed0bb30ba4.db')
cur = conn.cursor()
cur.execute('SELECT * FROM steps WHERE rowid=1352;')
row = cur.fetchone()

for i, col in enumerate(row):
    if isinstance(col, bytes):
        txt = col.decode('utf-8', errors='ignore')
        print(f"Col {i} len {len(txt)}")
        idx = txt.find('PARTIALLY COMPLETE')
        if idx != -1:
            print(f"Found PARTIALLY COMPLETE at {idx}!")
            print(txt[max(0, idx-100):idx+500])
        idx2 = txt.find('Section 16')
        if idx2 != -1:
            print(f"Found Section 16 at {idx2}!")
            print(txt[max(0, idx2-100):idx2+500])
