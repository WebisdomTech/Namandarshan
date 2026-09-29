import sys
import os
from PIL import Image

def main():
    if len(sys.argv) < 5:
        print("ERR|Usage: python convert-webp.py <input> <output> <max_width> <quality>")
        sys.exit(1)

    input_path = sys.argv[1]
    output_path = sys.argv[2]
    max_width = int(sys.argv[3])
    quality = int(sys.argv[4])

    try:
        with Image.open(input_path) as img:
            orig_w, orig_h = img.size
            orig_fmt = img.format or "UNKNOWN"

            # Check alpha transparency
            has_alpha = img.mode in ('RGBA', 'LA') or (img.mode == 'P' and 'transparency' in img.info)
            if has_alpha:
                converted = img.convert('RGBA')
            else:
                converted = img.convert('RGB')

            w, h = orig_w, orig_h
            if w > max_width:
                h = int(h * (max_width / w))
                w = max_width
                converted = converted.resize((w, h), Image.Resampling.LANCZOS)

            converted.save(output_path, "WEBP", quality=quality, method=6)
            out_size = os.path.getsize(output_path)
            print(f"OK|{orig_w}|{orig_h}|{orig_fmt}|{w}|{h}|{out_size}")
    except Exception as e:
        print(f"ERR|{str(e)}")
        sys.exit(1)

if __name__ == '__main__':
    main()
