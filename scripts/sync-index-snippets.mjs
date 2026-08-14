// Regenerates ssr/indexSnippets.ts from index.html.
//
// The server-rendered document has to carry the same CSP, GTM, Meta Pixel,
// Razorpay SDK and site-wide JSON-LD as the SPA shell. Copying those blocks
// programmatically keeps the two from drifting apart.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

const grab = (startRe, endToken) => {
  const start = html.search(startRe);
  if (start === -1) throw new Error(`index.html: could not find ${startRe}`);
  const end = html.indexOf(endToken, start);
  if (end === -1) throw new Error(`index.html: unterminated block for ${startRe}`);
  return html.slice(start, end + endToken.length);
};

const cspMatch = html.match(/content="(default-src[\s\S]*?)"\n?\s*\/>/);
if (!cspMatch) throw new Error('index.html: could not find the CSP meta tag');

const blocks = {
  CSP: cspMatch[1],
  GTM_SNIPPET: grab(/<script defer>\s*\(function \(w, d, s, l, i\)/, '</script>'),
  META_PIXEL_SNIPPET: grab(/<script>\s*!function\(f,b,e,v,n,t,s\)/, '</script>'),
  SITE_JSON_LD: grab(/<script type="application\/ld\+json">/, '</script>'),
  META_PIXEL_NOSCRIPT: grab(/<noscript><img height="1"/, '</noscript>'),
  GTM_NOSCRIPT: grab(/<noscript\s*\n?\s*><iframe/, '</noscript>'),
};

const out =
  '// Snippets copied verbatim from index.html so server-rendered pages keep the same\n' +
  '// CSP, analytics, pixel, payment SDK and site-wide structured data as the SPA shell.\n' +
  '// Regenerate with scripts/sync-index-snippets.mjs if index.html changes.\n\n' +
  Object.entries(blocks)
    .map(([name, value]) => `export const ${name} = ${JSON.stringify(value)};`)
    .join('\n\n') +
  '\n';

fs.writeFileSync(path.join(ROOT, 'ssr/indexSnippets.ts'), out);
console.log('ssr/indexSnippets.ts regenerated from index.html');
