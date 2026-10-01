import urllib.request
import re

url = 'https://postimg.cc/RVv5VY93'
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
try:
    with urllib.request.urlopen(req, timeout=10) as resp:
        html = resp.read().decode('utf-8', errors='ignore')
        matches = list(set(re.findall(r'https://i\.postimg\.cc/[^"\'\s<>]+', html)))
        print('Found direct image URLs on page:', matches)
        og_image = re.findall(r'property="og:image"\s+content="([^"]+)"', html)
        print('og:image:', og_image)
except Exception as e:
    print('Error:', e)
