// Validates generated Amplify custom rules with a top-down, first-match simulator.
// Usage: node scripts/validate-amplify-rules.cjs [rulesJson] [distDir]
//   rulesJson defaults to amplify-custom-rules.json and distDir to dist/ (run
//   `npm run build` first so the static-file check sees current assets).
// Exits non-zero if the rules have structural problems, loops, chains or shadowed rules.
const fs = require('fs');
const path = require('path');

const repoRoot = path.resolve(__dirname, '..');
const rulesFile = path.resolve(process.argv[2] || path.join(repoRoot, 'amplify-custom-rules.json'));
const distDir = path.resolve(process.argv[3] || path.join(repoRoot, 'dist'));
const rules = JSON.parse(fs.readFileSync(rulesFile, 'utf8'));
const HOST = 'https://namandarshan.com';
const problems = [];

// A. shape
const STATUSES = new Set(['200', '301', '302', '404', '404-200']);
const seen = new Set();
rules.forEach((r, i) => {
  if (Object.keys(r).sort().join() !== 'source,status,target') problems.push(`A: rule ${i} has keys ${Object.keys(r)}`);
  if (!STATUSES.has(r.status)) problems.push(`A: rule ${i} bad status ${r.status}`);
  if (seen.has(r.source)) problems.push(`A: duplicate source ${r.source}`);
  seen.add(r.source);
  if (!/^(\/|https:\/\/)/.test(r.target)) problems.push(`A: rule ${i} odd target ${r.target}`);
  if (/\s/.test(r.source + r.target)) problems.push(`A: whitespace in rule ${i}`);
});

// Compile sources. Absolute sources match against the full URL, others against the path.
// A domain-only source (no path) matches every path on that host, and Amplify appends
// the request path to the target; Amplify ignores domain sources that include a path.
const compile = (src) => {
  if (src.startsWith('</') && src.endsWith('/>')) return { abs: false, re: new RegExp(src.slice(2, -2)) };
  if (/^https?:\/\/[^/]+$/.test(src)) return { abs: true, domainOnly: true, re: new RegExp(`^${src.replace(/[.]/g, '[.]')}(/.*)$`) };
  const abs = /^https?:/.test(src);
  if (abs) problems.push(`A: domain source with a path is ignored by Amplify: ${src}`);
  const esc = src.replace(/[.+?^${}()|[\]\\]/g, '\\$&')
    .replace(/<\*>/g, '(.*)')
    .replace(/<[A-Za-z0-9_]+>/g, '([^/]+)');
  // Placeholder names in capture order, so the target's <name>/<*> can be filled in.
  const names = [...src.matchAll(/<(\*|[A-Za-z0-9_]+)>/g)].map((m) => m[1]);
  return { abs, re: new RegExp(`^${esc}$`), names };
};
const compiled = rules.map((r) => ({ ...r, ...compile(r.source) }));
const match = (url) => {
  const u = new URL(url);
  for (let i = 0; i < compiled.length; i++) {
    const c = compiled[i];
    const subject = c.abs ? `${u.origin}${u.pathname}` : u.pathname;
    const m = subject.match(c.re);
    if (!m) continue;
    let target = c.target;
    if (c.domainOnly) target = c.target + (m[1] === '/' ? '' : m[1]);
    else if (c.names?.length) c.names.forEach((name, n) => { target = target.split(`<${name}>`).join(m[n + 1] ?? ''); });
    return { index: i, rule: c, target };
  }
  return null;
};
const resolve = (p) => {
  const hops = [];
  let url = p.startsWith('http') ? p : HOST + p;
  for (let n = 0; n < 10; n++) {
    const hit = match(url);
    if (!hit) return { kind: 'file', hops, final: url };
    if (hit.rule.status === '301' || hit.rule.status === '302') {
      const next = hit.target.startsWith('http') ? hit.target : HOST + hit.target;
      if (hit.rule.domainOnly && next === HOST) { hops.push(next); url = HOST + '/'; continue; }
      if (hops.includes(next) || next === url) return { kind: 'loop', hops: [...hops, next] };
      hops.push(next);
      url = next;
      continue;
    }
    const kind = hit.rule.status !== '200' ? 'status-' + hit.rule.status : hit.target.startsWith('/__ssg/') ? 'ssg' : 'spa';
    return { kind, hops, final: url, ruleIndex: hit.index, target: hit.target };
  }
  return { kind: 'too-many-hops', hops };
};

// B. chains, loops, redirects into 404 rules
const chains = [], dead = [];
compiled.forEach((c, i) => {
  if (c.status !== '301' || /[<>]/.test(c.source)) return;
  const r = resolve(c.source.startsWith('http') ? c.source : c.source);
  if (r.kind === 'loop' || r.kind === 'too-many-hops') problems.push(`B: ${r.kind} from ${c.source}: ${r.hops.join(' -> ')}`);
  else if (r.hops.length > 1) chains.push(`${c.source} -> ${r.hops.map((h) => h.replace(HOST, '')).join(' -> ')}`);
  if (r.kind.startsWith('status-404')) dead.push(`${c.source} -> ${r.final.replace(HOST, '')}`);
});

// C. unreachable rules: a literal source whose first match is an earlier rule.
// A Unicode source and its percent-encoded spelling are the same URL here (the simulator
// matches the encoded pathname); gen-amplify-rules.cjs adds both on purpose with the same
// target, so that pair is reported separately, not as a conflict.
const shadowed = [];
const spellingPairs = [];
compiled.forEach((c, i) => {
  if (/[<>]/.test(c.source) || c.source.startsWith('http')) return;
  const hit = match(HOST + c.source);
  if (hit && hit.index !== i && rules[hit.index].target === c.target && decodeURIComponent(rules[hit.index].source) === c.source) spellingPairs.push(c.source);
  else if (hit && hit.index !== i) shadowed.push(`${c.source} (rule ${i}) shadowed by rule ${hit.index} ${rules[hit.index].source}`);
});

// D. every sitemap URL must be served as-is (prerendered or SPA 200), not redirected or 404'd
const sitemapIssues = [];
const sitemapServedBy = {};
let sitemapCount = 0;
// The deployed sitemaps are the ones in the build output (scripts/generate-sitemaps.mjs);
// without a build, check the repo copies.
const sitemapDir = fs.existsSync(path.join(distDir, 'sitemap.xml')) ? distDir : path.join(repoRoot, 'public');
for (const f of fs.readdirSync(sitemapDir).filter((f) => /^sitemap.*\.xml$/.test(f))) {
  const xml = fs.readFileSync(path.join(sitemapDir, f), 'utf8');
  for (const [, loc] of xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)) {
    sitemapCount++;
    const u = new URL(loc.replace(/&amp;/g, '&'));
    const r = resolve(u.pathname);
    const expect = /\.xml$/.test(u.pathname) ? ['file'] : ['ssg', 'spa'];
    sitemapServedBy[r.kind] = (sitemapServedBy[r.kind] || 0) + 1;
    if (!expect.includes(r.kind)) sitemapIssues.push(`${f}: ${u.pathname} -> ${r.kind}${r.hops.length ? ' ' + r.hops.map((h) => h.replace(HOST, '')).join(' -> ') : ''}`);
  }
}

// E. every built static file must not be caught by any rule
const fileIssues = [];
let fileCount = 0;
// Every SSG rewrite must point at a file that exists in this build.
const missingSsgFiles = rules.filter((r) => r.target.startsWith('/__ssg/') && fs.existsSync(distDir) && !fs.existsSync(path.join(distDir, r.target))).map((r) => r.target);
if (missingSsgFiles.length) problems.push(`E: ${missingSsgFiles.length} SSG rewrites point at missing files, e.g. ${missingSsgFiles[0]}`);
const walk = (dir) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) { walk(full); continue; }
    fileCount++;
    const urlPath = '/' + path.relative(distDir, full).split(path.sep).map(encodeURIComponent).join('/');
    const hit = match(HOST + urlPath);
    if (hit) fileIssues.push(`${urlPath} caught by rule ${hit.index} (${hit.rule.status} ${hit.rule.source.slice(0, 60)})`);
  }
};
if (fs.existsSync(distDir)) walk(distDir);
else console.warn(`[validate-amplify-rules] ${distDir} not found; skipping static-file check (run npm run build).`);

// F. spot checks
const spot = {};
for (const p of ['/', '/temples', '/darshan/some-new-slug', '/blogs', '/admin', '/wp-content/plugins/x/y.php',
  '/login/', '/robots.txt', '/sitemap.xml', '/rss.xml', '/temples/kedarnath-temple', '/media/aarti/foo',
  'https://www.namandarshan.com/puja/abc', 'https://www.namandarshan.com/', '/temples/', '/darshan/jagannath-temple-vipdarshan/', '/bhimashankar-jyotirlinga', '/bhimashankar-jyotirlinga/']) {
  const r = resolve(p);
  spot[p] = `${r.kind}${r.hops.length ? ' via ' + r.hops.map((h) => h.replace(HOST, '')).join(' -> ') : ''}`;
}

const counts = rules.reduce((a, r) => ((a[r.status] = (a[r.status] || 0) + 1), a), {});
console.log(JSON.stringify({
  rules: rules.length, byStatus: counts, problems,
  multiHopChains: chains.length, chains,
  redirectsLandingOn404: dead,
  shadowed, unicodeSpellingPairs: spellingPairs.length,
  sitemapUrlsChecked: sitemapCount, sitemapServedBy, sitemapIssues,
  staticFilesChecked: fileCount, fileIssues: fileIssues.slice(0, 20), fileIssueCount: fileIssues.length,
  spot,
}, null, 2));

if (problems.length || chains.length || shadowed.length) process.exit(1);
