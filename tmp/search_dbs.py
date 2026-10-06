import sqlite3
import glob
import os

print("Searching SQLite DBs...")
for db_path in glob.glob("C:/Users/User/.gemini/antigravity-ide/conversations/*.db"):
    if "ea9f9c4e-3ca4-4d63-b58f-a9beeaaeb8a5" in db_path:
        continue # skip current conversation
    try:
        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()
        cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
        tables = [r[0] for r in cursor.fetchall()]
        for t in tables:
            cursor.execute(f"PRAGMA table_info({t});")
            cols = [c[1] for c in cursor.fetchall()]
            for c in cols:
                try:
                    cursor.execute(f"SELECT rowid, substr({c}, 1, 300) FROM {t} WHERE {c} LIKE '%PARTIALLY COMPLETE%' OR {c} LIKE '%VISUAL GAPS REMAIN%';")
                    rows = cursor.fetchall()
                    for r in rows:
                        print(f"FOUND in {os.path.basename(db_path)} table={t} col={c} row={r[0]}")
                        # dump full content
                        cursor.execute(f"SELECT {c} FROM {t} WHERE rowid={r[0]};")
                        full = cursor.fetchone()[0]
                        with open(f"tmp/extracted_from_db_{os.path.basename(db_path)}.txt", "w", encoding="utf-8") as out:
                            out.write(full)
                        print(f"Saved full content ({len(full)} chars) to tmp/extracted_from_db_{os.path.basename(db_path)}.txt")
                except Exception as e:
                    pass
    except Exception as e:
        print(f"Error opening {db_path}: {e}")
print("Search complete.")
