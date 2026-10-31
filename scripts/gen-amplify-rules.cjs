// Generates AWS Amplify Hosting custom rules (rewrites & redirects) from the
// Vercel configuration that production currently runs on.
//
// Usage: node scripts/gen-amplify-rules.cjs [outFile]
//   outFile defaults to amplify-custom-rules.json in the project root.
//   Apply the result in Amplify Console → Hosting → Rewrites and redirects, then
//   check it with scripts/validate-amplify-rules.cjs.
//
// Order mirrors Vercel's evaluation order, because Amplify applies the first
// matching rule top-down:
//   1. www -> apex                     (middleware.ts, first check)
//   2. vercel.json "redirects"         (Vercel runs these before middleware)
//   3. middleware.ts redirect tables   (hard-coded ifs, EXACT_301_REDIRECTS,
//                                       LEGACY_404_REDIRECTS, DARSHAN_* maps)
//   4. vercel.json rewrites to /api/gone (410) -> Amplify 404
//   5. /login/ -> /login
//   6. SPA fallback (everything without a file extension -> /index.html)
const fs = require('fs');
const path = require('path');

const repoRoot = path.resolve(__dirname, '..');
const outFile = path.resolve(process.argv[2] || path.join(repoRoot, 'amplify-custom-rules.json'));
const ts = require('typescript');
const read = (p) => fs.readFileSync(path.join(repoRoot, p), 'utf8');

const SITE = 'https://namandarshan.com';
// Paths without an extension, or with an extension that is not a real asset type, go to
// the SPA. Amplify regexes take no flags, so upper-case image extensions are listed too.
const ASSET_EXTENSIONS = [
  'css', 'js', 'mjs', 'map', 'json', 'xml', 'txt', 'html', 'webmanifest', 'pdf',
  'ico', 'gif', 'jpg', 'jpeg', 'png', 'svg', 'webp', 'avif',
  'GIF', 'JPG', 'JPEG', 'PNG', 'SVG', 'WEBP', 'AVIF',
  'woff', 'woff2', 'ttf', 'otf', 'eot', 'mp4', 'webm', 'mp3',
];
const SPA_FALLBACK_SOURCE = `</^[^.]+$|\\.(?!(${ASSET_EXTENSIONS.join('|')})$)([^.]+$)/>`;

// Load an exported object literal from a TS module without executing app code.
const loadTsExport = (file, name) => {
  const js = ts.transpileModule(read(file), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText;
  const mod = { exports: {} };
  new Function('module', 'exports', 'require', js)(mod, mod.exports, () => ({}));
  if (!mod.exports[name]) throw new Error(`${name} not found in ${file}`);
  return mod.exports[name];
};

// Extract the object literal assigned to `const <name> ... = { ... };` inside middleware.ts.
const loadInlineObject = (src, name) => {
  const start = src.indexOf(`const ${name}`);
  if (start < 0) throw new Error(`${name} not found in middleware.ts`);
  const open = src.indexOf('{', src.indexOf('=', start));
  let depth = 0, end = open;
  for (; end < src.length; end++) {
    if (src[end] === '{') depth++;
    else if (src[end] === '}' && --depth === 0) break;
  }
  return new Function(`return (${src.slice(open, end + 1)});`)();
};

// Vercel path-to-regexp -> Amplify placeholders.
const toAmplifyPath = (p) =>
  p.trim()
    .replace(/\/:([A-Za-z0-9_]+)\*/g, '/<*>')
    .replace(/:([A-Za-z0-9_]+)/g, '<$1>');

const toTarget = (dest) => {
  let d = toAmplifyPath(dest);
  if (d.startsWith(SITE)) d = d.slice(SITE.length) || '/';
  // vercel.json has a relative destination ("puja"); browsers resolve that against the
  // request path, which breaks for slash-terminated sources. Make it root-relative.
  if (!d.startsWith('/') && !/^https?:/.test(d)) d = `/${d}`;
  return d;
};

const rules = [];
const bySource = new Map();
const skipped = [];
const explicitSources = new Set();
const add = (source, target, status, origin) => {
  if (bySource.has(source)) {
    const prev = bySource.get(source);
    if (prev.target !== target) skipped.push({ source, target, origin, reason: `shadowed by earlier rule from ${prev.origin} -> ${prev.target}` });
    return;
  }
  const rule = { source, target, status };
  rules.push(rule);
  bySource.set(source, { target, origin });
};
// A literal (param-free) redirect also gets its trailing-slash twin: on Vercel,
// middleware stripped the slash and then redirected, so `/foo/` reached the same target.
const addRedirect = (source, target, origin) => {
  add(source, target, '301', origin);
  if (!/[<>]/.test(source) && source !== '/') {
    const twin = source.endsWith('/') ? source.slice(0, -1) : `${source}/`;
    // An explicitly configured source always beats a generated twin.
    if (twin !== target && !explicitSources.has(twin)) add(twin, target, '301', `${origin} (slash variant)`);
  }
};

const vercel = JSON.parse(read('vercel.json'));
const middlewareSrc = read('middleware.ts');
const GONE = { target: '/404.html', status: '404' };

const HARDCODED = {};
for (const m of middlewareSrc.matchAll(/if \(path === '([^']+)'\) \{\s*return Response\.redirect\('([^']+)', 301\);/g)) HARDCODED[m[1]] = m[2];
const tables = [
  ['middleware.ts hard-coded', HARDCODED],
  ['middleware.ts EXACT_301_REDIRECTS', loadInlineObject(middlewareSrc, 'EXACT_301_REDIRECTS')],
  ['ssr/data/legacyRedirects.ts', loadTsExport('ssr/data/legacyRedirects.ts', 'LEGACY_404_REDIRECTS')],
  ['ssr/data/darshanRedirects.ts', loadTsExport('ssr/data/darshanRedirects.ts', 'DARSHAN_REDIRECTS')],
  ['ssr/data/darshanAssistanceRedirects.ts', loadTsExport('ssr/data/darshanAssistanceRedirects.ts', 'DARSHAN_ASSISTANCE_REDIRECTS')],
];
for (const r of vercel.redirects) explicitSources.add(toAmplifyPath(r.source));
for (const [, table] of tables) for (const src of Object.keys(table)) explicitSources.add(src);

// 1. www -> apex
add('https://www.namandarshan.com/<*>', 'https://namandarshan.com/<*>', '301', 'middleware.ts www redirect');

// 2. vercel.json redirects
for (const r of vercel.redirects) {
  if (r.has || r.missing) {
    skipped.push({ source: r.source, target: r.destination, origin: 'vercel.json', reason: 'conditional (has/missing) redirect — Amplify rules cannot match on query/header' });
    continue;
  }
  const source = toAmplifyPath(r.source);
  const target = toTarget(r.destination);
  if (target === '/api/gone') { add(source, GONE.target, GONE.status, 'vercel.json redirect -> /api/gone (410)'); continue; }
  addRedirect(source, target, 'vercel.json redirects');
}

// 3. middleware.ts tables, in the order the middleware checks them
const tableCounts = {};
for (const [origin, table] of tables) {
  tableCounts[origin] = Object.keys(table).length;
  for (const [src, dest] of Object.entries(table)) addRedirect(src, toTarget(dest), origin);
}

// 4. rewrites that are not SPA rewrites
for (const r of vercel.rewrites) {
  if (r.destination === '/index.html') continue;
  const source = toAmplifyPath(r.source);
  if (r.destination === '/api/gone') add(source, GONE.target, GONE.status, 'vercel.json rewrite -> /api/gone (410)');
  else add(source, toTarget(r.destination), String(r.statusCode === 308 ? 301 : r.statusCode || 200), 'vercel.json rewrites');
}

// Collapse chains (A -> B where B is itself a literal 301 source) so every redirect
// reaches its final URL in one hop.
const literal301 = new Map(rules.filter((r) => r.status === '301' && !/[<>]/.test(r.source)).map((r) => [r.source, r.target]));
const collapsed = [];
for (const r of rules) {
  if (r.status !== '301' || /[<>]/.test(r.target)) continue;
  const seenTargets = new Set([r.source]);
  let t = r.target;
  while (literal301.has(t) && !seenTargets.has(t)) { seenTargets.add(t); t = literal301.get(t); }
  if (t !== r.target) { collapsed.push(`${r.source}: ${r.target} -> ${t}`); r.target = t; }
}

// 5. SPA fallback last
add(SPA_FALLBACK_SOURCE, '/index.html', '200', 'SPA fallback');

fs.writeFileSync(outFile, JSON.stringify(rules, null, 2) + '\n');
console.log(JSON.stringify({ total: rules.length, tableCounts, vercelRedirects: vercel.redirects.length, skipped, collapsed }, null, 2));
