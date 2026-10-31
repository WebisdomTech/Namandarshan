// Build-time static generation (SSG) for hosts without an edge runtime (AWS Amplify).
//
// On Vercel, middleware.ts server-renders every route in ssr/registry.ts per request.
// Amplify static hosting never runs that middleware, so every URL got the bare SPA
// shell: no canonical, no page title/description, no content in the initial HTML.
// This script runs the *same* renderers once at build time and writes one HTML file
// per public, indexable route, so the output matches what the edge used to serve.
//
// Usage (after `npm run build`, which syncs ssr/bundleAssets.ts with the new bundle):
//   node scripts/prerender-ssg.mjs
// Env:
//   SSG_SKIP_API_DISCOVERY=1  only use the repo sitemaps + static registry routes
//   SSG_CONCURRENCY=4         parallel renders (the API rate-limits bursts)
//   SSG_BUILD_TOKEN=<secret>  same value as the API server's SSG_BUILD_TOKEN; exempts the
//                             build's public reads from the per-IP limit (no VITE_ prefix:
//                             it must never reach the browser bundle)
//   SSG_EXTRA_ROUTES=<file>   optional newline-separated paths/URLs to consider as well
//
// Output (all under dist/__ssg/):
//   <path>.html               one document per prerendered route (home: index.html;
//                             non-ASCII/encoded paths: _encoded/<hash>.html)
//   manifest.json             prerendered routes + verified-missing routes, read by
//                             scripts/gen-amplify-rules.cjs and scripts/verify-ssg.mjs
//   route-inventory.json      every discovered URL with its sources, eligibility and
//                             result, read by scripts/generate-sitemaps.mjs
// Amplify serves the documents through one 200 rewrite per route (gen-amplify-rules.cjs).
// Routes that are not prerendered keep the SPA shell.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { AsyncLocalStorage } from 'node:async_hooks';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const OUT = path.join(DIST, '__ssg');
const SITE = 'https://namandarshan.com';
const API_ORIGIN = 'https://api.namandarshan.com';
const CONCURRENCY = Number(process.env.SSG_CONCURRENCY || 4);
const ROUTE_ATTEMPTS = 3;

const locs = (xml) => [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1].replace(/&amp;/g, '&'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * One spelling per URL: WHATWG percent-encoding (so a Devanagari slug and its encoded
 * form are the same route), upper-case hex escapes, no query or fragment.
 */
export const toPathKey = (raw) => {
  const pathname = new URL(raw, SITE).pathname;
  return pathname.replace(/%[0-9a-f]{2}/gi, (m) => m.toUpperCase());
};

// Never prerendered or listed: transactional, account and back-office areas. The SSR
// registry already leaves most of these unmatched; this makes the exclusion explicit.
const PRIVATE_ROUTE = /^\/(admin|crm|pandit-portal|pandit-dashboard|login|logout|register|signup|sign-up|forgot-password|reset-password|account|my-account|profile|dashboard|user|orders?|my-orders|cart|checkout|payment|payments|wallet|wishlist|booking-confirmation|order-success|thank-you)(\/|$)/i;

/** Candidate URLs with every source that mentions them. */
async function discover(registrySource) {
  const found = new Map();
  const add = (raw, src) => {
    let key;
    try { key = toPathKey(raw); } catch { return; }
    if (key.endsWith('.xml')) return;
    if (!found.has(key)) found.set(key, new Set());
    found.get(key).add(src);
  };

  for (const f of fs.readdirSync(path.join(ROOT, 'public')).filter((f) => /^sitemap.*\.xml$/.test(f))) {
    for (const loc of locs(fs.readFileSync(path.join(ROOT, 'public', f), 'utf8'))) add(loc, `public/${f}`);
  }

  // New blogs/temples/pujas appear in the database-driven API sitemaps before anyone
  // edits the repo files, so each build picks them up. An unreachable API only
  // narrows discovery; it never removes a known URL.
  if (!process.env.SSG_SKIP_API_DISCOVERY) {
    try {
      const index = await (await fetch(`${API_ORIGIN}/sitemap.xml`)).text();
      for (const child of locs(index)) {
        const name = child.split('/').pop();
        try {
          const xml = await (await fetch(`${API_ORIGIN}/${name}`)).text();
          for (const loc of locs(xml)) add(loc, `api/${name}`);
        } catch (e) {
          console.warn(`[ssg] API sitemap ${name} unavailable: ${e.message}`);
        }
      }
    } catch (e) {
      console.warn(`[ssg] API sitemap index unavailable, using repo sitemaps only: ${e.message}`);
    }
  }

  if (process.env.SSG_EXTRA_ROUTES) {
    for (const line of fs.readFileSync(process.env.SSG_EXTRA_ROUTES, 'utf8').split(/\r?\n/)) {
      if (line.trim()) add(line.trim(), 'SSG_EXTRA_ROUTES');
    }
  }

  for (const m of registrySource.matchAll(/pattern: '([^']+)'/g)) {
    if (!m[1].includes(':')) add(m[1], 'ssr/registry.ts');
  }
  return found;
}

/** Amplify rules from the repo: redirect sources, and the rewrite targets live in the Console. */
function existingRules() {
  const file = path.join(ROOT, 'amplify-custom-rules.json');
  const rules = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : [];
  // 404 rules are not skipped: some were generated from a previous run's "not found"
  // list, and each build re-checks those records (one may have been published since).
  const redirects = rules.filter((r) => (r.status === '301' || r.status === '302') && r.source.startsWith('/'));
  const literal = new Set(redirects.filter((r) => !/[<>]/.test(r.source)).map((r) => r.source));
  // Placeholder sources such as /media/aarti/<slug> (redirects run before the rewrites).
  const patterns = redirects.filter((r) => /[<>]/.test(r.source) && !r.source.startsWith('</')).map((r) => new RegExp(`^${r.source
    .replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/<\*>/g, '.*').replace(/<[A-Za-z0-9_]+>/g, '[^/]+')}$`));
  return {
    redirected: { has: (p) => literal.has(p) || patterns.some((re) => re.test(p)) },
    ssgTargets: rules.filter((r) => r.status === '200' && r.target.startsWith('/__ssg/')).map((r) => r.target),
  };
}

/** The exact-route exclusions in ssr/robots.ts (user-specific or deliberately unindexed pages). */
function robotsExcludedRoutes() {
  const src = fs.readFileSync(path.join(ROOT, 'ssr', 'robots.ts'), 'utf8');
  const start = src.indexOf('EXCLUDED_EXACT_ROUTES');
  return new Set([...src.slice(start, src.indexOf(']);', start)).matchAll(/'([^']+)'/g)].map((m) => m[1]));
}

/**
 * public/robots.txt rules for `User-agent: *` (all such groups, merged as crawlers do).
 * A path is blocked when its longest matching rule is a Disallow; `*` and `$` are honoured.
 */
function robotsTxtBlocker() {
  const lines = fs.readFileSync(path.join(ROOT, 'public', 'robots.txt'), 'utf8').split(/\r?\n/).map((l) => l.replace(/#.*/, '').trim());
  const rules = [];
  let inStar = false, lastWasAgent = false;
  for (const line of lines) {
    const m = line.match(/^([A-Za-z-]+)\s*:\s*(.*)$/);
    if (!m) continue;
    const [, key, value] = m;
    if (/^user-agent$/i.test(key)) { inStar = (lastWasAgent && inStar) || value === '*'; lastWasAgent = true; continue; }
    lastWasAgent = false;
    if (inStar && /^(allow|disallow)$/i.test(key) && value) {
      const re = new RegExp(`^${value.replace(/[.+?^{}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\\?\$$/, '$')}`);
      rules.push({ allow: /^allow$/i.test(key), length: value.length, re, value });
    }
  }
  return (p) => {
    const hit = rules.filter((r) => r.re.test(p)).sort((a, b) => b.length - a.length || (a.allow ? -1 : 1))[0];
    return hit && !hit.allow ? hit.value : null;
  };
}

/** ASCII paths keep a readable file name; anything percent-encoded gets a stable hashed one. */
const fileFor = (p) => {
  if (p === '/') return 'index.html';
  if (/^\/[A-Za-z0-9/_-]+$/.test(p)) return `${p.slice(1)}.html`;
  return `_encoded/${crypto.createHash('sha1').update(p).digest('hex').slice(0, 20)}.html`;
};

// ── API access ──────────────────────────────────────────────────────────────────
// The API allows 1000 requests per window per client and answers 429 + Retry-After
// beyond that (plus a shorter burst limit). The renderers were written for the edge,
// where one request renders one page and any failure degrades to the SPA shell. At
// build time a failure must not be mistaken for a deleted record, so every API GET:
//  - is fetched once per build when it succeeds or returns a definite answer (2xx/4xx);
//  - sends X-SSG-Token = SSG_BUILD_TOKEN when set, which the API exempts from its global
//    per-IP limit for public reads (Namandarshan-Backend api/middleware/security.js);
//  - waits out a 429 (all API calls pause together) within a total budget: Retry-After,
//    else X-RateLimit-Reset, else a short growing backoff (a proxy burst limit sends
//    neither), and the paused requests resume spread out instead of all at once;
//  - retries timeouts, network errors and 5xx with exponential backoff;
//  - is recorded against the route being rendered, so a page whose renderer returned
//    nothing can be told apart: 404, empty data, or a temporary failure to retry.
// The renderers' own 5s abort signal is dropped (waiting out a rate-limit window is
// expected here); SSG_FETCH_TIMEOUT_MS bounds a single request instead.
const MAX_RATE_LIMIT_WAIT_MS = Number(process.env.SSG_MAX_RATE_LIMIT_WAIT_MS || 40 * 60 * 1000);
const FETCH_TIMEOUT_MS = Number(process.env.SSG_FETCH_TIMEOUT_MS || 30000);
const FETCH_RETRIES = 3;
const SSG_TOKEN = process.env.SSG_BUILD_TOKEN || '';
const RESUME_SPREAD_MS = 2000;
const apiStats = { requests: 0, cacheHits: 0, rateLimited: 0, waitedMs: 0, retried: 0 };
const routeContext = new AsyncLocalStorage();
const TEMPORARY = new Set(['rate-limited', 'server-error', 'timeout', 'network']);

const classify = (status, body) => {
  if (status === 404 || status === 410) return 'not-found';
  if (status === 429) return 'rate-limited';
  if (status >= 500) return 'server-error';
  if (status >= 400) return 'client-error';
  try {
    const json = JSON.parse(body);
    const data = json && typeof json === 'object' && 'data' in json ? json.data : json;
    if (data === null || (Array.isArray(data) && !data.length) || (data && typeof data === 'object' && !Array.isArray(data) && !Object.keys(data).length)) return 'empty';
  } catch {
    // Non-JSON 2xx (e.g. XML): an answer, not a failure.
  }
  return 'ok';
};

/** How long a 429 asks us to wait, or null when it does not say. */
const rateLimitWaitMs = (res) => {
  const retryAfter = Number(res.headers.get('retry-after'));
  if (retryAfter > 0) return retryAfter * 1000;
  const reset = Number(res.headers.get('x-ratelimit-reset')); // epoch seconds (express-rate-limit)
  if (reset > 0) return Math.max(0, reset * 1000 - Date.now());
  return null;
};

function installApiFetch() {
  const realFetch = globalThis.fetch;
  const cache = new Map();
  let pausedUntil = 0;
  let unexplained429s = 0; // consecutive 429s without a wait hint

  const load = async (url, init) => {
    const { signal, ...rest } = init;
    const headers = new Headers(rest.headers);
    if (SSG_TOKEN) headers.set('X-SSG-Token', SSG_TOKEN);
    for (let attempt = 1; ; attempt++) {
      if (pausedUntil > Date.now()) await sleep(pausedUntil - Date.now() + Math.random() * RESUME_SPREAD_MS);
      apiStats.requests++;
      let res;
      try {
        res = await realFetch(url, { ...rest, headers, signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
      } catch (e) {
        const kind = e?.name === 'TimeoutError' ? 'timeout' : 'network';
        if (attempt < FETCH_RETRIES) { apiStats.retried++; await sleep(1000 * 2 ** (attempt - 1)); continue; }
        return { status: 0, kind, headers: [], body: '' };
      }
      if (res.status === 429) {
        apiStats.rateLimited++;
        const hinted = rateLimitWaitMs(res);
        const waitMs = hinted ?? Math.min(60000, 2000 * 2 ** unexplained429s++);
        const until = Date.now() + waitMs + 1000;
        // Concurrent requests hit the same window; only the extension counts.
        const extension = Math.max(0, until - Math.max(pausedUntil, Date.now()));
        if (apiStats.waitedMs + extension > MAX_RATE_LIMIT_WAIT_MS) return { status: 429, kind: 'rate-limited', headers: [], body: '' };
        if (extension > 0) {
          if (extension > 5000) console.warn(`[ssg] API rate limit reached; pausing until ${new Date(until).toISOString()}`);
          apiStats.waitedMs += extension;
          pausedUntil = until;
        }
        continue;
      }
      unexplained429s = 0;
      const body = await res.text();
      if (res.status >= 500 && attempt < FETCH_RETRIES) { apiStats.retried++; await sleep(1000 * 2 ** (attempt - 1)); continue; }
      return { status: res.status, kind: classify(res.status, body), headers: [...res.headers], body };
    }
  };

  globalThis.fetch = async (input, init = {}) => {
    const url = typeof input === 'string' ? input : input.url;
    const method = (init.method || 'GET').toUpperCase();
    if (method !== 'GET' || !url.startsWith(`${API_ORIGIN}/`)) return realFetch(input, init);
    if (cache.has(url)) apiStats.cacheHits++;
    else cache.set(url, load(url, init));
    const r = await cache.get(url);
    // Only definite answers are reused; a temporary failure is fetched again next time.
    if (TEMPORARY.has(r.kind)) cache.delete(url);
    routeContext.getStore()?.calls.push({ url: url.slice(API_ORIGIN.length), status: r.status, kind: r.kind });
    if (r.status === 0) throw new TypeError(`fetch failed (${r.kind})`);
    return new Response(r.body, { status: r.status, headers: r.headers });
  };
}

async function main() {
  if (!fs.existsSync(path.join(DIST, 'index.html'))) {
    console.error('[ssg] dist/index.html not found. Run `npm run build` first.');
    process.exit(1);
  }

  installApiFetch();
  if (!SSG_TOKEN) console.warn('[ssg] SSG_BUILD_TOKEN is not set; the API per-IP rate limit applies to this build');
  const vite = await createViteServer({ root: ROOT, server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
  const { matchSsrRoute } = await vite.ssrLoadModule('/ssr/registry.ts');
  const { renderDocument } = await vite.ssrLoadModule('/ssr/shell.ts');
  const { canonicalUrlFor, normalizeRequestPath, isNumericIdPath } = await vite.ssrLoadModule('/ssr/path.ts');
  const { isApprovedRobotsRoute } = await vite.ssrLoadModule('/ssr/robots.ts');
  const { ENTRY_JS } = await vite.ssrLoadModule('/ssr/bundleAssets.ts');

  const discovered = await discover(fs.readFileSync(path.join(ROOT, 'ssr', 'registry.ts'), 'utf8'));
  const { redirected, ssgTargets } = existingRules();
  const robotsExcluded = robotsExcludedRoutes();
  const robotsTxtBlocks = robotsTxtBlocker();

  // ── Eligibility ──
  const inventory = new Map();
  const entry = (p) => {
    if (!inventory.has(p)) inventory.set(p, { path: p, url: `${SITE}${p === '/' ? '' : p}`, sources: [] });
    return inventory.get(p);
  };
  for (const [p, sources] of discovered) {
    const e = entry(p);
    e.sources.push(...sources);
    const normalized = normalizeRequestPath(p);
    const canonical = canonicalUrlFor(normalized);
    if (normalized !== p) {
      Object.assign(e, { eligible: false, reason: `not normalised; redirects to ${normalized}` });
      entry(normalized).sources.push(`normalised from ${p}`);
    } else if (/%20|%09|%0A/i.test(p)) Object.assign(e, { eligible: false, reason: 'path contains whitespace (invalid slug in source data)' });
    else if (PRIVATE_ROUTE.test(p)) Object.assign(e, { eligible: false, reason: 'private/transactional route' });
    else if (robotsExcluded.has(p)) Object.assign(e, { eligible: false, reason: 'excluded from indexing by ssr/robots.ts' });
    else if (robotsTxtBlocks(p)) Object.assign(e, { eligible: false, reason: `blocked by robots.txt (Disallow: ${robotsTxtBlocks(p)})` });
    else if (isNumericIdPath(p)) Object.assign(e, { eligible: false, reason: 'numeric legacy path (no canonical)' });
    else if (redirected.has(p)) Object.assign(e, { eligible: false, reason: 'redirect rule matches first' });
    else if (canonical !== `${SITE}${p === '/' ? '' : p}`) Object.assign(e, { eligible: false, reason: `alias; canonical is ${canonical}` });
    else if (!matchSsrRoute(p)) Object.assign(e, { eligible: true, result: 'no-renderer' });
    else Object.assign(e, { eligible: true });
  }
  // Paths added only through normalisation still need a verdict.
  for (const e of inventory.values()) {
    if (e.eligible !== undefined) continue;
    e.eligible = !!matchSsrRoute(e.path);
    if (!e.eligible) e.reason = 'no server renderer';
  }

  fs.rmSync(OUT, { recursive: true, force: true });
  const queue = [...inventory.values()].filter((e) => e.eligible && !e.result);

  const renderOnce = (p, canonical) => routeContext.run({ calls: [] }, async () => {
    const store = routeContext.getStore();
    let result;
    try {
      result = await matchSsrRoute(p).render(p, '', canonical);
    } catch (e) {
      result = { error: e.message };
    }
    return { result, calls: store.calls };
  });

  const renderOne = async (e) => {
    const canonical = canonicalUrlFor(e.path);
    for (let attempt = 1; attempt <= ROUTE_ATTEMPTS; attempt++) {
      const { result, calls } = await renderOnce(e.path, canonical);
      const temporary = calls.filter((c) => TEMPORARY.has(c.kind));
      e.attempts = attempt;
      e.api = calls.map((c) => `${c.status} ${c.kind} ${c.url}`);

      if (result && 'status' in result && result.status === 404) { e.result = 'not-found'; return; }

      if (result && 'head' in result) {
        // A page rendered while a secondary request failed is degraded (e.g. missing
        // related items); try again before accepting it.
        if (temporary.length && attempt < ROUTE_ATTEMPTS) { await sleep(5000 * attempt); continue; }
        if (isApprovedRobotsRoute(e.path)) result.head.robots = 'index, follow'; // as middleware.ts
        if (/noindex/i.test(result.head.robots || '')) { e.result = 'noindex'; e.eligible = false; e.reason = `robots: ${result.head.robots}`; return; }
        const html = renderDocument(result);
        const canonicals = [...html.matchAll(/<link\b[^>]*rel="canonical"[^>]*href="([^"]+)"/g)].map((m) => m[1]);
        const problem =
          canonicals.length !== 1 ? `${canonicals.length} canonical tags`
          : canonicals[0] !== canonical ? `canonical ${canonicals[0]} != ${canonical}`
          : !html.includes(ENTRY_JS) ? `entry bundle ${ENTRY_JS} not referenced`
          : !result.head.title ? 'empty title'
          : null;
        if (problem) { e.result = 'rejected'; e.detail = problem; return; }
        const file = fileFor(e.path);
        fs.mkdirSync(path.dirname(path.join(OUT, file)), { recursive: true });
        fs.writeFileSync(path.join(OUT, file), html);
        Object.assign(e, { result: temporary.length ? 'prerendered-degraded' : 'prerendered', file: `/__ssg/${file}`, canonical, title: result.head.title, robots: result.head.robots || '' });
        return;
      }

      // The renderer returned nothing. Decide why from the API answers it received.
      if (temporary.length) {
        if (attempt < ROUTE_ATTEMPTS) { await sleep(5000 * attempt); continue; }
        e.result = 'unresolved';
        e.detail = `temporary API failure after ${attempt} attempts: ${[...new Set(temporary.map((c) => `${c.kind} ${c.url}`))].join('; ')}`;
        return;
      }
      if (result?.error) { e.result = 'render-error'; e.detail = result.error; return; }
      if (calls.some((c) => c.kind === 'not-found')) { e.result = 'not-found'; e.detail = 'API 404 for the record (renderer returned no page)'; return; }
      if (calls.some((c) => c.kind === 'empty')) { e.result = 'empty-data'; e.detail = 'API answered 2xx with no record'; return; }
      e.result = 'renderer-declined';
      e.detail = 'renderer returned no page although the API answered';
      return;
    }
  };

  let next = 0;
  await Promise.all(Array.from({ length: CONCURRENCY }, async () => {
    while (next < queue.length) await renderOne(queue[next++]);
  }));
  await vite.close();

  // Rewrites already live in the Amplify Console point at /__ssg files. If one of those
  // routes could not be prerendered this time, serve the SPA shell from that file so the
  // rewrite degrades to exactly what the SPA fallback would serve, instead of a 404.
  const fallbackShells = [];
  const shell = fs.readFileSync(path.join(DIST, 'index.html'));
  for (const target of ssgTargets) {
    const full = path.join(DIST, target);
    if (fs.existsSync(full)) continue;
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, shell);
    fallbackShells.push(target);
  }

  const all = [...inventory.values()].sort((a, b) => a.path.localeCompare(b.path));
  const count = (f) => all.filter(f).length;
  const byResult = {};
  for (const e of all) if (e.eligible || e.result === 'noindex') byResult[e.result || 'unprocessed'] = (byResult[e.result || 'unprocessed'] || 0) + 1;
  const byExclusion = {};
  for (const e of all) if (!e.eligible) { const k = e.reason.replace(/[;(].*$/, '').replace(/ to .*$/, '').trim(); byExclusion[k] = (byExclusion[k] || 0) + 1; }
  const summary = {
    discoveredSourceUrls: [...discovered.values()].reduce((n, s) => n + s.size, 0),
    uniqueNormalizedUrls: all.length,
    eligible: count((e) => e.eligible),
    excluded: count((e) => !e.eligible),
    byResult,
    byExclusion,
    fallbackShells: fallbackShells.length,
  };

  const prerendered = all.filter((e) => e.result === 'prerendered' || e.result === 'prerendered-degraded');
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify({
    generatedAt: new Date().toISOString(),
    entryJs: ENTRY_JS,
    api: apiStats,
    routes: prerendered.map(({ path: p, file, canonical, title, robots, result }) => ({ path: p, file, canonical, title, robots, degraded: result === 'prerendered-degraded' })),
    notFound: all.filter((e) => e.result === 'not-found').map((e) => e.path),
    fallbackShells,
  }, null, 2));
  fs.writeFileSync(path.join(OUT, 'route-inventory.json'), JSON.stringify({ generatedAt: new Date().toISOString(), summary, routes: all }, null, 2));

  console.log(`[ssg] ${JSON.stringify(summary)}`);
  console.log(`[ssg] API requests ${apiStats.requests}, de-duplicated ${apiStats.cacheHits}, retried ${apiStats.retried}, rate-limited ${apiStats.rateLimited}, waited ${Math.round(apiStats.waitedMs / 1000)}s`);
  for (const e of all.filter((e) => ['unresolved', 'rejected', 'render-error', 'renderer-declined'].includes(e.result))) console.warn(`[ssg] ${e.result.toUpperCase()} ${e.path}: ${e.detail}`);
  // Unprerendered routes still work through the SPA shell, so they do not fail the build;
  // scripts/verify-ssg.mjs decides what is acceptable.
  if (!prerendered.length) console.warn('[ssg] WARNING: nothing was prerendered — is the API reachable from the build?');
}

main().catch((e) => {
  console.error('[ssg] fatal:', e);
  process.exit(1);
});
