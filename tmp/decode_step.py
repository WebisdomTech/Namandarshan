import sqlite3

conn = sqlite3.connect('C:/Users/User/.gemini/antigravity-ide/conversations/4a4f70bd-96cf-4a1b-ad1a-5f509342d323.db')
cursor = conn.cursor()
cursor.execute('SELECT * FROM steps WHERE rowid=1235;')
row = cursor.fetchone()

for i, val in enumerate(row):
    if isinstance(val, bytes):
        txt = val.decode('utf-8', errors='ignore')
        print(f'Col {i} decoded bytes len: {len(txt)}')
        if 'PARTIALLY COMPLETE' in txt or 'Section 16' in txt or 'VISUAL GAPS' in txt:
            with open(f'tmp/decoded_col_{i}.md', 'w', encoding='utf-8') as f:
                f.write(txt)
            print(f'WROTE tmp/decoded_col_{i}.md')
    elif isinstance(val, str):
        print(f'Col {i} str len: {len(val)}')
        if 'PARTIALLY COMPLETE' in val or 'Section 16' in val or 'VISUAL GAPS' in val:
            with open(f'tmp/decoded_col_{i}.md', 'w', encoding='utf-8') as f:
                f.write(val)
            print(f'WROTE tmp/decoded_col_{i}.md')
