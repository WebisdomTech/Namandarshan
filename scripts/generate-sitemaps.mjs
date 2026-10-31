// Regenerates the sitemap files from the route inventory written by
// scripts/prerender-ssg.mjs, so the sitemaps list exactly the verified, indexable,
// canonical URLs of this build.
//
// Usage: node scripts/generate-sitemaps.mjs [outDir]
//   outDir defaults to dist/ (the deployed copy). Pass `public` to refresh the repo files.
//
// A URL is listed when it is eligible and either
//   - was prerendered (HTTP 200, one self-referencing canonical, real content), or
//   - is already listed in public/ and could not be checked this build (temporary API
//     failure, or a client-rendered route without a server renderer): a URL is never
//     dropped because of a failure that may be temporary.
// Verified 404s, empty records, redirects, aliases, private and noindex routes are left out.
// Each URL stays in the file that lists it today; new URLs go to the file for their section.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const outDir = path.resolve(ROOT, process.argv[2] || 'dist');
const SITE = 'https://namandarshan.com';
const inventoryFile = path.join(ROOT, 'dist', '__ssg', 'route-inventory.json');
if (!fs.existsSync(inventoryFile)) {
  console.error('[sitemaps] dist/__ssg/route-inventory.json not found. Run npm run prerender:ssg first.');
  process.exit(1);
}
const { routes } = JSON.parse(fs.readFileSync(inventoryFile, 'utf8'));

const locs = (xml) => [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1].replace(/&amp;/g, '&'));
const toPathKey = (raw) => new URL(raw, SITE).pathname.replace(/%[0-9a-f]{2}/gi, (m) => m.toUpperCase());
const xmlEscape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Current organisation of the repo sitemaps.
const publicDir = path.join(ROOT, 'public');
const childFiles = fs.readdirSync(publicDir).filter((f) => /^sitemap-.*\.xml$/.test(f)).sort();
const fileOf = new Map();
for (const f of childFiles) {
  for (const loc of locs(fs.readFileSync(path.join(publicDir, f), 'utf8'))) {
    const key = toPathKey(loc);
    if (!fileOf.has(key)) fileOf.set(key, f); // a URL listed twice keeps its first file only
  }
}

const sectionFile = (p) => {
  const s = p.split('/')[1] || '';
  const map = {
    temples: 'sitemap-temples.xml', darshan: 'sitemap-darshan.xml', puja: 'sitemap-puja.xml',
    prasadam: 'sitemap-prasadam.xml', chadhava: 'sitemap-chadhava.xml', blog: 'sitemap-blogs.xml',
    blogs: 'sitemap-blogs.xml', 'bhajan-aarti': 'sitemap-aarti.xml', 'live-darshan': 'sitemap-livedarshan.xml',
    occasions: 'sitemap-occasions.xml', 'zodiac-signs': 'sitemap-astro.xml', 'astro-naman': 'sitemap-astro.xml',
    'astro-call': 'sitemap-astro.xml', astro: 'sitemap-astro.xml', 'vedic-consultants': 'sitemap-astro.xml',
  };
  if (map[s]) return map[s];
  if (/yatra/.test(s)) return 'sitemap-yatra.xml';
  return 'sitemap-main.xml';
};

const UNCHECKED = new Set(['unresolved', 'no-renderer']);
const listed = new Map(childFiles.map((f) => [f, []]));
const decisions = { listed: 0, keptUnchecked: [], dropped: {} };
for (const r of routes) {
  const prerendered = r.result === 'prerendered' || r.result === 'prerendered-degraded';
  const keep = r.eligible && (prerendered || (UNCHECKED.has(r.result) && fileOf.has(r.path)));
  if (!keep) {
    if (fileOf.has(r.path)) (decisions.dropped[r.reason || r.result] ||= []).push(r.path);
    continue;
  }
  if (!prerendered) decisions.keptUnchecked.push(`${r.path} (${r.result})`);
  const file = fileOf.get(r.path) || sectionFile(r.path);
  if (!listed.has(file)) listed.set(file, []);
  listed.get(file).push(r.url);
  decisions.listed++;
}

fs.mkdirSync(outDir, { recursive: true });
const counts = {};
for (const [file, urls] of listed) {
  // Keep the existing order of each file; append new URLs at the end.
  const existing = fs.existsSync(path.join(publicDir, file)) ? locs(fs.readFileSync(path.join(publicDir, file), 'utf8')).map(toPathKey) : [];
  const rank = new Map(existing.map((k, i) => [k, i]));
  urls.sort((a, b) => (rank.get(toPathKey(a)) ?? 1e9) - (rank.get(toPathKey(b)) ?? 1e9));
  const body = urls.map((u) => `  <url><loc>${xmlEscape(u)}</loc><priority>0.8</priority></url>`).join('\n');
  fs.writeFileSync(path.join(outDir, file), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}${body ? '\n' : ''}</urlset>\n`);
  counts[file] = urls.length;
}
const indexXml = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...listed.keys()]
  .filter((f) => listed.get(f).length)
  .map((f) => `  <sitemap><loc>${SITE}/${f}</loc></sitemap>`)
  .join('\n')}\n</sitemapindex>\n`;
fs.writeFileSync(path.join(outDir, 'sitemap.xml'), indexXml);

console.log(JSON.stringify({ outDir: path.relative(ROOT, outDir) || '.', urls: decisions.listed, counts, keptUnchecked: decisions.keptUnchecked, dropped: Object.fromEntries(Object.entries(decisions.dropped).map(([k, v]) => [k, v.length])) }, null, 2));
