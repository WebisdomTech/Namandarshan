// Verifies the prerendered output and the generated sitemaps in dist/.
// Usage: node scripts/verify-ssg.mjs [distDir]   (run after prerender:ssg and sitemaps:generate)
// Exits non-zero when a check fails. Checks:
//   1. every prerendered route has its HTML file
//   2. every page has a non-empty <title> and meta description
//   3. exactly one <link rel="canonical"> per page
//   4. the canonical equals https://namandarshan.com + the route's normalised path
//   5. the page body carries real content (not the empty SPA shell)
//   6. no page other than / declares the homepage canonical
//   7. sitemap URLs are unique across all files, and the index lists every child sitemap
//   8. every sitemap URL is an eligible route of this build
//   9. no excluded route (private, alias, redirect, 404, empty, noindex) is in a sitemap
//  10. percent-encoded (Unicode) routes are prerendered under their encoded canonical
//  11. pages reference the entry bundle that exists in this build (hydration)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.resolve(ROOT, process.argv[2] || 'dist');
const SITE = 'https://namandarshan.com';
const MIN_CONTENT_CHARS = 400;

const read = (p) => fs.readFileSync(p, 'utf8');
const manifest = JSON.parse(read(path.join(DIST, '__ssg', 'manifest.json')));
const { routes: inventory } = JSON.parse(read(path.join(DIST, '__ssg', 'route-inventory.json')));
const failures = [];
const fail = (check, msg) => failures.push(`[${check}] ${msg}`);
const locs = (xml) => [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1].replace(/&amp;/g, '&'));
const toPathKey = (raw) => new URL(raw, SITE).pathname.replace(/%[0-9a-f]{2}/gi, (m) => m.toUpperCase());

const textOf = (html) => {
  const start = html.indexOf('<div id="root">');
  return start < 0 ? '' : html.slice(start).replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
};
// Header + footer chrome alone; a page must carry clearly more than this.
const chromeChars = textOf(read(path.join(DIST, 'index.html'))).length;

let encoded = 0;
for (const r of manifest.routes) {
  const file = path.join(DIST, r.file);
  if (!fs.existsSync(file)) { fail(1, `${r.path}: missing ${r.file}`); continue; }
  const html = read(file);
  const title = (html.match(/<title[^>]*>([^<]*)<\/title>/i) || [])[1] || '';
  if (!title.trim()) fail(2, `${r.path}: empty <title>`);
  if (!/<meta[^>]+name="description"[^>]+content="[^"]+"/i.test(html)) fail(2, `${r.path}: no meta description`);
  const canonicals = [...html.matchAll(/<link\b[^>]*rel="canonical"[^>]*href="([^"]+)"/gi)].map((m) => m[1]);
  if (canonicals.length !== 1) fail(3, `${r.path}: ${canonicals.length} canonical tags`);
  const expected = `${SITE}${r.path === '/' ? '' : r.path}`;
  if (canonicals[0] !== expected) fail(4, `${r.path}: canonical ${canonicals[0]} != ${expected}`);
  if (r.path !== '/' && canonicals[0] === SITE) fail(6, `${r.path}: homepage canonical`);
  const chars = textOf(html).length;
  if (chars < Math.max(MIN_CONTENT_CHARS, chromeChars + 100)) fail(5, `${r.path}: only ${chars} chars of text (shell chrome is ${chromeChars})`);
  if (!html.includes(manifest.entryJs) || !fs.existsSync(path.join(DIST, manifest.entryJs))) fail(11, `${r.path}: entry bundle ${manifest.entryJs} missing`);
  if (r.path.includes('%')) encoded++;
}

const eligible = new Map(inventory.filter((r) => r.eligible).map((r) => [r.path, r]));
const excluded = new Map(inventory.filter((r) => !r.eligible).map((r) => [r.path, r]));
const index = read(path.join(DIST, 'sitemap.xml'));
const children = locs(index).map((u) => u.split('/').pop());
const seen = new Map();
let sitemapUrls = 0;
for (const f of fs.readdirSync(DIST).filter((f) => /^sitemap-.*\.xml$/.test(f))) {
  const xml = read(path.join(DIST, f));
  if (!/^<\?xml[^>]*\?>\s*<urlset[\s\S]*<\/urlset>\s*$/.test(xml)) fail(7, `${f}: not a well-formed urlset`);
  const urls = locs(xml);
  if (urls.length && !children.includes(f)) fail(7, `${f} is not listed in sitemap.xml`);
  for (const u of urls) {
    sitemapUrls++;
    if (!u.startsWith(`${SITE}/`) && u !== SITE) fail(8, `${f}: ${u} is not on ${SITE}`);
    const key = toPathKey(u);
    if (seen.has(key)) fail(7, `${u} listed in ${seen.get(key)} and ${f}`);
    seen.set(key, f);
    if (excluded.has(key)) fail(9, `${f}: ${u} is excluded (${excluded.get(key).reason})`);
    else if (!eligible.has(key)) fail(8, `${f}: ${u} is not a route of this build`);
    else if (['not-found', 'empty-data', 'rejected', 'render-error', 'renderer-declined'].includes(eligible.get(key).result)) fail(9, `${f}: ${u} result is ${eligible.get(key).result}`);
  }
}
for (const c of children) if (!fs.existsSync(path.join(DIST, c))) fail(7, `sitemap.xml lists missing ${c}`);
const unicodeEligible = inventory.filter((r) => r.eligible && r.path.includes('%') && r.result === 'prerendered').length;
if (unicodeEligible !== encoded) fail(10, `${unicodeEligible} encoded routes in the inventory, ${encoded} in the manifest`);

console.log(JSON.stringify({ pagesChecked: manifest.routes.length, encodedRoutes: encoded, sitemapUrls, sitemapFiles: children.length, shellChromeChars: chromeChars, failures: failures.length }, null, 2));
for (const f of failures.slice(0, 50)) console.error(f);
if (failures.length > 50) console.error(`... ${failures.length - 50} more`);
process.exit(failures.length ? 1 : 0);
