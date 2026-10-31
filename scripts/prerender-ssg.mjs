// Build-time static generation (SSG) for AWS Amplify static hosting.
// Run after `npm run build` has generated dist/index.html and ssr/bundleAssets.ts.
// Secrets must be supplied through environment variables, never committed to source.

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
const SITE = process.env.SSG_SITE_ORIGIN || 'https://namandarshan.com';
const API_ORIGIN = (process.env.SSG_API_ORIGIN || 'https://api.namandarshan.com').replace(/\/$/, '');
const CONCURRENCY = positiveInt(process.env.SSG_CONCURRENCY, 2);
const ROUTE_ATTEMPTS = positiveInt(process.env.SSG_ROUTE_ATTEMPTS, 3);
const FETCH_TIMEOUT_MS = positiveInt(process.env.SSG_FETCH_TIMEOUT_MS, 20_000);
const SITEMAP_TIMEOUT_MS = positiveInt(process.env.SSG_SITEMAP_TIMEOUT_MS, 10_000);
const FETCH_RETRIES = positiveInt(process.env.SSG_FETCH_RETRIES, 3);
const MAX_RATE_LIMIT_WAIT_MS = positiveInt(process.env.SSG_MAX_RATE_LIMIT_WAIT_MS, 10 * 60 * 1000);
const RESUME_SPREAD_MS = positiveInt(process.env.SSG_RESUME_SPREAD_MS, 1500);
const SSG_TOKEN = process.env.SSG_BUILD_TOKEN || '';
// The API's nginx front answers bursts above ~20 requests with 429 (no Retry-After), while a
// steady 8 requests/s measured clean. Spacing requests evenly avoids those 429s entirely.
const API_RPS = positiveInt(process.env.SSG_API_RPS, 8);
// The SSR renderers call the production API by its fixed address; SSG_API_ORIGIN redirects them.
const PROD_API_ORIGIN = 'https://api.namandarshan.com';
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const routeContext = new AsyncLocalStorage();
const TEMPORARY = new Set(['rate-limited', 'server-error', 'timeout', 'network']);
const apiStats = { requests: 0, cacheHits: 0, rateLimited: 0, waitedMs: 0, retried: 0 };

function positiveInt(value, fallback) {
  if (value == null || value === '') return fallback;
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : fallback;
}

const locs = (xml) => [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)]
  .map((m) => m[1].replace(/&amp;/g, '&'));

// Normalize each URL to one stable pathname spelling.
export function toPathKey(raw) {
  const pathname = new URL(raw, SITE).pathname;
  return pathname.replace(/%[0-9a-f]{2}/gi, (m) => m.toUpperCase());
}

const PRIVATE_ROUTE = /^\/(admin|crm|pandit-portal|pandit-dashboard|login|logout|register|signup|sign-up|forgot-password|reset-password|account|my-account|profile|dashboard|user|orders?|my-orders|cart|checkout|payment|payments|wallet|wishlist|booking-confirmation|order-success|thank-you)(\/|$)/i;

async function fetchWithTimeout(url, timeoutMs = SITEMAP_TIMEOUT_MS) {
  const response = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
  if (!response.ok) throw new Error(`HTTP ${response.status} for ${url}`);
  return response.text();
}

/** Discover routes from repository sitemaps, optional API sitemaps, registry and extra list. */
async function discover(registrySource) {
  const found = new Map();
  const add = (raw, source) => {
    let key;
    try { key = toPathKey(raw); } catch { return; }
    if (!key.startsWith('/') || key.endsWith('.xml')) return;
    if (!found.has(key)) found.set(key, new Set());
    found.get(key).add(source);
  };

  const publicDir = path.join(ROOT, 'public');
  if (fs.existsSync(publicDir)) {
    const sitemapFiles = fs.readdirSync(publicDir).filter((f) => /^sitemap.*\.xml$/i.test(f));
    for (const file of sitemapFiles) {
      for (const loc of locs(fs.readFileSync(path.join(publicDir, file), 'utf8'))) add(loc, `public/${file}`);
    }
  }

  if (process.env.SSG_SKIP_API_DISCOVERY !== '1') {
    console.log(`[ssg] Discovering routes from API sitemap: ${API_ORIGIN}/sitemap.xml`);
    try {
      const indexXml = await fetchWithTimeout(`${API_ORIGIN}/sitemap.xml`);
      const childUrls = locs(indexXml);
      for (const childUrl of childUrls) {
        let child;
        try { child = new URL(childUrl, `${API_ORIGIN}/`); } catch { continue; }
        // The index names its children on the site host (https://namandarshan.com/sitemap-x.xml),
        // but the API serves the database-driven copies itself: always fetch them from API_ORIGIN.
        if (!/^\/[\w.-]+\.xml$/.test(child.pathname)) continue;
        child = new URL(child.pathname, `${API_ORIGIN}/`);
        try {
          const xml = await fetchWithTimeout(child.href);
          for (const loc of locs(xml)) add(loc, `api/${path.basename(child.pathname)}`);
        } catch (error) {
          console.warn(`[ssg] API child sitemap unavailable (${child.pathname}): ${error.message}`);
        }
      }
    } catch (error) {
      console.warn(`[ssg] API sitemap discovery unavailable; using local routes: ${error.message}`);
    }
  } else {
    console.log('[ssg] SSG_SKIP_API_DISCOVERY=1; skipping API sitemap discovery.');
  }

  if (process.env.SSG_EXTRA_ROUTES) {
    const extraFile = path.resolve(ROOT, process.env.SSG_EXTRA_ROUTES);
    if (fs.existsSync(extraFile)) {
      for (const line of fs.readFileSync(extraFile, 'utf8').split(/\r?\n/)) {
        if (line.trim()) add(line.trim(), 'SSG_EXTRA_ROUTES');
      }
    } else {
      console.warn(`[ssg] SSG_EXTRA_ROUTES file not found: ${extraFile}`);
    }
  }

  for (const match of registrySource.matchAll(/pattern:\s*['"]([^'"]+)['"]/g)) {
    if (!match[1].includes(':')) add(match[1], 'ssr/registry.ts');
  }
  return found;
}

function existingRules() {
  const file = path.join(ROOT, 'amplify-custom-rules.json');
  let rules = [];
  if (fs.existsSync(file)) {
    try { rules = JSON.parse(fs.readFileSync(file, 'utf8')); }
    catch (error) { console.warn(`[ssg] Could not parse ${file}: ${error.message}`); }
  }
  const redirects = rules.filter((r) => ['301', '302'].includes(String(r.status)) && typeof r.source === 'string' && r.source.startsWith('/'));
  const literal = new Set(redirects.filter((r) => !/[<>]/.test(r.source)).map((r) => r.source));
  const patterns = redirects.filter((r) => /[<>]/.test(r.source) && !r.source.startsWith('</')).map((r) => {
    const escaped = r.source.replace(/[.+?^${}()|[\]\\]/g, '\\$&')
      .replace(/<\*>/g, '.*')
      .replace(/<[A-Za-z0-9_]+>/g, '[^/]+');
    try { return new RegExp(`^${escaped}$`); } catch { return /^$/; }
  });
  return {
    redirected: { has: (pathname) => literal.has(pathname) || patterns.some((re) => re.test(pathname)) },
    ssgTargets: rules.filter((r) => String(r.status) === '200' && typeof r.target === 'string' && r.target.startsWith('/__ssg/')).map((r) => r.target),
  };
}

function robotsExcludedRoutes() {
  const file = path.join(ROOT, 'ssr', 'robots.ts');
  if (!fs.existsSync(file)) return new Set();
  const source = fs.readFileSync(file, 'utf8');
  const start = source.indexOf('EXCLUDED_EXACT_ROUTES');
  if (start < 0) return new Set();
  const end = source.indexOf(']);', start);
  const block = source.slice(start, end < 0 ? undefined : end);
  return new Set([...block.matchAll(/['"]([^'"]+)['"]/g)].map((m) => m[1]));
}

function robotsTxtBlocker() {
  const file = path.join(ROOT, 'public', 'robots.txt');
  if (!fs.existsSync(file)) return () => null;
  const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/).map((line) => line.replace(/#.*/, '').trim());
  const rules = [];
  let appliesToAll = false;
  let inUserAgentGroup = false;
  for (const line of lines) {
    if (!line) { inUserAgentGroup = false; continue; }
    const agent = line.match(/^user-agent:\s*(.+)$/i);
    if (agent) {
      inUserAgentGroup = agent[1] === '*';
      appliesToAll = inUserAgentGroup;
      continue;
    }
    if (!inUserAgentGroup) continue;
    const match = line.match(/^(allow|disallow):\s*(.*)$/i);
    if (!match || !match[2]) continue;
    const value = match[2];
    const pattern = '^' + value.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\$$/, '$');
    try { rules.push({ allow: /^allow$/i.test(match[1]), length: value.length, regex: new RegExp(pattern), value }); } catch { /* ignore malformed robots rule */ }
  }
  return (pathname) => {
    const match = rules.filter((rule) => rule.regex.test(pathname))
      .sort((a, b) => b.length - a.length || Number(b.allow) - Number(a.allow))[0];
    return match && !match.allow ? match.value : null;
  };
}

const fileFor = (pathname) => {
  if (pathname === '/') return 'index.html';
  if (/^\/[A-Za-z0-9/_-]+$/.test(pathname)) return `${pathname.slice(1)}.html`;
  return `_encoded/${crypto.createHash('sha1').update(pathname).digest('hex').slice(0, 20)}.html`;
};

function classify(status, body) {
  if (status === 404 || status === 410) return 'not-found';
  if (status === 429) return 'rate-limited';
  if (status >= 500 || status === 0) return 'server-error';
  if (status >= 400) return 'client-error';
  try {
    const json = JSON.parse(body);
    const data = json && typeof json === 'object' && 'data' in json ? json.data : json;
    if (data === null || (Array.isArray(data) && data.length === 0) ||
        (data && typeof data === 'object' && !Array.isArray(data) && Object.keys(data).length === 0)) return 'empty';
  } catch { /* Non-JSON successful response is still a definite response. */ }
  return 'ok';
}

function rateLimitWaitMs(response) {
  const retryAfter = Number(response.headers.get('retry-after'));
  if (Number.isFinite(retryAfter) && retryAfter > 0) return retryAfter * 1000;
  const reset = Number(response.headers.get('x-ratelimit-reset'));
  if (Number.isFinite(reset) && reset > 0) return Math.max(0, reset * 1000 - Date.now());
  return null;
}

function installApiFetch() {
  const realFetch = globalThis.fetch.bind(globalThis);
  const cache = new Map();
  let pausedUntil = 0;
  let unexplained429s = 0;
  let nextSlot = 0;

  // One request start per 1000/API_RPS ms across all workers.
  const takeSlot = async () => {
    const now = Date.now();
    const at = Math.max(now, nextSlot);
    nextSlot = at + 1000 / API_RPS;
    if (at > now) await sleep(at - now);
  };

  const load = async (url, init) => {
    const { signal: _ignoredSignal, ...rest } = init;
    const headers = new Headers(rest.headers);
    if (SSG_TOKEN) headers.set('X-SSG-Token', SSG_TOKEN);
    else if (!process.env.SSG_SKIP_TOKEN_WARNING) {
      console.warn('[ssg] SSG_BUILD_TOKEN is not set; API rate limits may apply.');
      process.env.SSG_SKIP_TOKEN_WARNING = '1';
    }

    for (let attempt = 1; attempt <= FETCH_RETRIES; attempt++) {
      const delay = pausedUntil - Date.now();
      if (delay > 0) await sleep(delay + Math.random() * RESUME_SPREAD_MS);
      await takeSlot();
      apiStats.requests++;
      let response;
      try {
        response = await realFetch(url, { ...rest, headers, signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
      } catch (error) {
        const kind = error?.name === 'TimeoutError' || error?.name === 'AbortError' ? 'timeout' : 'network';
        if (attempt < FETCH_RETRIES) {
          apiStats.retried++;
          await sleep(500 * (2 ** (attempt - 1)));
          continue;
        }
        return { status: 0, kind, headers: new Headers(), body: '' };
      }

      if (response.status === 429) {
        apiStats.rateLimited++;
        const hinted = rateLimitWaitMs(response);
        const waitMs = hinted ?? Math.min(30_000, 1000 * (2 ** unexplained429s++));
        const until = Date.now() + waitMs + 500;
        const extension = Math.max(0, until - Math.max(pausedUntil, Date.now()));
        if (apiStats.waitedMs + extension > MAX_RATE_LIMIT_WAIT_MS) {
          return { status: 429, kind: 'rate-limited', headers: new Headers(response.headers), body: '' };
        }
        if (extension > 0) {
          apiStats.waitedMs += extension;
          pausedUntil = until;
          console.warn(`[ssg] API returned 429; waiting about ${Math.ceil(extension / 1000)}s (total waited ${Math.ceil(apiStats.waitedMs / 1000)}s).`);
        }
        // Retry the same request after the shared pause; the total attempt count is bounded.
        if (attempt === FETCH_RETRIES) return { status: 429, kind: 'rate-limited', headers: new Headers(response.headers), body: '' };
        apiStats.retried++;
        continue;
      }

      unexplained429s = 0;
      const body = await response.text();
      if (response.status >= 500 && attempt < FETCH_RETRIES) {
        apiStats.retried++;
        await sleep(500 * (2 ** (attempt - 1)));
        continue;
      }
      return { status: response.status, kind: classify(response.status, body), headers: new Headers(response.headers), body };
    }
    return { status: 0, kind: 'network', headers: new Headers(), body: '' };
  };

  globalThis.fetch = async (input, init = {}) => {
    let url = typeof input === 'string' || input instanceof URL ? String(input) : input.url;
    if (API_ORIGIN !== PROD_API_ORIGIN && url.startsWith(`${PROD_API_ORIGIN}/`)) url = API_ORIGIN + url.slice(PROD_API_ORIGIN.length);
    const method = (init.method || (typeof input === 'object' && input.method) || 'GET').toUpperCase();
    if (method !== 'GET' || !url.startsWith(`${API_ORIGIN}/`)) return realFetch(input, init);

    // Share one in-flight request and cache definitive responses for this build only.
    if (!cache.has(url)) cache.set(url, load(url, init));
    else apiStats.cacheHits++;
    const result = await cache.get(url);
    if (TEMPORARY.has(result.kind)) cache.delete(url);
    routeContext.getStore()?.calls.push({ url: url.slice(API_ORIGIN.length), status: result.status, kind: result.kind });
    if (result.status === 0) throw new TypeError(`API fetch failed (${result.kind}): ${url}`);
    return new Response(result.body, { status: result.status, headers: result.headers });
  };
}

function validateHtml(html, entryJs, canonical) {
  const canonicals = [...html.matchAll(/<link\b[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)["'][^>]*>/gi)].map((m) => m[1]);
  if (canonicals.length !== 1) return `${canonicals.length} canonical tags`;
  if (canonicals[0] !== canonical) return `canonical ${canonicals[0]} != ${canonical}`;
  if (entryJs && !html.includes(entryJs)) return `entry bundle ${entryJs} not referenced`;
  return null;
}

async function main() {
  console.log('[ssg] Starting static generation');
  console.log(`[ssg] Root: ${ROOT}`);
  console.log(`[ssg] Concurrency: ${CONCURRENCY}; API ${API_ORIGIN} at ${API_RPS} req/s; route attempts: ${ROUTE_ATTEMPTS}; API timeout: ${FETCH_TIMEOUT_MS}ms`);

  if (!fs.existsSync(path.join(DIST, 'index.html'))) {
    throw new Error('dist/index.html not found. Run `npm run build` first.');
  }
  for (const required of ['ssr/registry.ts', 'ssr/shell.ts', 'ssr/path.ts']) {
    if (!fs.existsSync(path.join(ROOT, required))) throw new Error(`Required file not found: ${required}`);
  }

  installApiFetch();
  const vite = await createViteServer({ root: ROOT, server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
  try {
    console.log('[ssg] Loading SSR modules...');
    const { matchSsrRoute } = await vite.ssrLoadModule('/ssr/registry.ts');
    const { renderDocument } = await vite.ssrLoadModule('/ssr/shell.ts');
    const { canonicalUrlFor, normalizeRequestPath, isNumericIdPath } = await vite.ssrLoadModule('/ssr/path.ts');
    const { isApprovedRobotsRoute } = await vite.ssrLoadModule('/ssr/robots.ts');
    const { ENTRY_JS } = await vite.ssrLoadModule('/ssr/bundleAssets.ts');

    console.log('[ssg] Discovering routes...');
    const discovered = await discover(fs.readFileSync(path.join(ROOT, 'ssr', 'registry.ts'), 'utf8'));
    const { redirected, ssgTargets } = existingRules();
    const robotsExcluded = robotsExcludedRoutes();
    const robotsTxtBlocks = robotsTxtBlocker();

    const inventory = new Map();
    const entry = (pathname) => {
      if (!inventory.has(pathname)) inventory.set(pathname, { path: pathname, url: `${SITE}${pathname === '/' ? '' : pathname}`, sources: [] });
      return inventory.get(pathname);
    };

    for (const [pathname, sources] of discovered) {
      const item = entry(pathname);
      item.sources.push(...sources);
      const normalized = normalizeRequestPath(pathname);
      const canonical = canonicalUrlFor(normalized);
      if (normalized !== pathname) {
        Object.assign(item, { eligible: false, reason: `not normalised; redirects to ${normalized}` });
        entry(normalized).sources.push(`normalised from ${pathname}`);
      } else if (/%20|%09|%0A/i.test(pathname)) Object.assign(item, { eligible: false, reason: 'path contains whitespace (invalid slug in source data)' });
      else if (PRIVATE_ROUTE.test(pathname)) Object.assign(item, { eligible: false, reason: 'private/transactional route' });
      else if (robotsExcluded.has(pathname)) Object.assign(item, { eligible: false, reason: 'excluded by ssr/robots.ts' });
      else if (robotsTxtBlocks(pathname)) Object.assign(item, { eligible: false, reason: `blocked by robots.txt (${robotsTxtBlocks(pathname)})` });
      else if (isNumericIdPath(pathname)) Object.assign(item, { eligible: false, reason: 'numeric legacy path (no canonical)' });
      else if (redirected.has(pathname)) Object.assign(item, { eligible: false, reason: 'redirect rule matches first' });
      else if (canonical !== `${SITE}${pathname === '/' ? '' : pathname}`) Object.assign(item, { eligible: false, reason: `alias; canonical is ${canonical}` });
      else if (!matchSsrRoute(pathname)) Object.assign(item, { eligible: true, result: 'no-renderer' });
      else Object.assign(item, { eligible: true });
    }

    for (const item of inventory.values()) {
      if (item.eligible !== undefined) continue;
      item.eligible = !!matchSsrRoute(item.path);
      if (!item.eligible) item.reason = 'no server renderer';
    }

    fs.rmSync(OUT, { recursive: true, force: true });
    fs.mkdirSync(OUT, { recursive: true });
    const queue = [...inventory.values()].filter((item) => item.eligible && !item.result);
    console.log(`[ssg] Discovered ${discovered.size} unique source routes; ${queue.length} eligible routes queued.`);

    const renderOnce = (pathname, canonical) => routeContext.run({ calls: [] }, async () => {
      const store = routeContext.getStore();
      let result;
      try { result = await matchSsrRoute(pathname).render(pathname, '', canonical); }
      catch (error) { result = { error: error?.stack || error?.message || String(error) }; }
      return { result, calls: store.calls };
    });

    let completed = 0;
    const startedAt = Date.now();
    const renderOne = async (item) => {
      const canonical = canonicalUrlFor(item.path);
      for (let attempt = 1; attempt <= ROUTE_ATTEMPTS; attempt++) {
        const { result, calls } = await renderOnce(item.path, canonical);
        const temporary = calls.filter((call) => TEMPORARY.has(call.kind));
        item.attempts = attempt;
        item.api = calls.map((call) => `${call.status} ${call.kind} ${call.url}`);

        if (result && typeof result === 'object' && result.status === 404) { item.result = 'not-found'; return; }
        if (result && typeof result === 'object' && 'head' in result) {
          if (temporary.length && attempt < ROUTE_ATTEMPTS) {
            await sleep(1000 * attempt);
            continue;
          }
          if (isApprovedRobotsRoute(item.path)) result.head.robots = 'index, follow';
          if (/noindex/i.test(result.head.robots || '')) {
            item.result = 'noindex'; item.eligible = false; item.reason = `robots: ${result.head.robots}`; return;
          }
          const html = renderDocument(result);
          const problem = validateHtml(html, ENTRY_JS, canonical) || (!result.head.title ? 'empty title' : null);
          if (problem) { item.result = 'rejected'; item.detail = problem; return; }
          const relativeFile = fileFor(item.path);
          const fullPath = path.join(OUT, relativeFile);
          fs.mkdirSync(path.dirname(fullPath), { recursive: true });
          fs.writeFileSync(fullPath, html, 'utf8');
          Object.assign(item, {
            result: temporary.length ? 'prerendered-degraded' : 'prerendered',
            file: `/__ssg/${relativeFile}`,
            canonical,
            title: result.head.title,
            robots: result.head.robots || '',
          });
          return;
        }

        if (temporary.length) {
          if (attempt < ROUTE_ATTEMPTS) { await sleep(1000 * attempt); continue; }
          item.result = 'unresolved';
          item.detail = `temporary API failure after ${attempt} attempts: ${[...new Set(temporary.map((call) => `${call.kind} ${call.url}`))].join('; ')}`;
          return;
        }
        if (result?.error) { item.result = 'render-error'; item.detail = String(result.error).slice(0, 1000); return; }
        if (calls.some((call) => call.kind === 'not-found')) { item.result = 'not-found'; item.detail = 'API returned 404 for record'; return; }
        if (calls.some((call) => call.kind === 'empty')) { item.result = 'empty-data'; item.detail = 'API returned an empty record'; return; }
        item.result = 'renderer-declined';
        item.detail = 'renderer returned no page although API answered';
        return;
      }
    };

    let next = 0;
    await Promise.all(Array.from({ length: Math.min(CONCURRENCY, Math.max(queue.length, 1)) }, async () => {
      while (next < queue.length) {
        const item = queue[next++];
        try { await renderOne(item); }
        catch (error) { item.result = 'render-error'; item.detail = String(error?.message || error); }
        completed++;
        if (completed % 10 === 0 || completed === queue.length) {
          const elapsed = Math.round((Date.now() - startedAt) / 1000);
          console.log(`[ssg] Progress ${completed}/${queue.length}; elapsed ${elapsed}s; API requests ${apiStats.requests}; rate-limited ${apiStats.rateLimited}.`);
        }
      }
    }));

    // Existing Amplify rewrites must not target missing files. Supply SPA shell fallback files.
    const shell = fs.readFileSync(path.join(DIST, 'index.html'));
    const fallbackShells = [];
    for (const target of ssgTargets) {
      const fullPath = path.join(DIST, target.replace(/^\/+/, ''));
      if (fs.existsSync(fullPath)) continue;
      fs.mkdirSync(path.dirname(fullPath), { recursive: true });
      fs.writeFileSync(fullPath, shell);
      fallbackShells.push(target);
    }

    const all = [...inventory.values()].sort((a, b) => a.path.localeCompare(b.path));
    const count = (predicate) => all.filter(predicate).length;
    const byResult = {};
    for (const item of all) if (item.eligible || item.result === 'noindex') byResult[item.result || 'unprocessed'] = (byResult[item.result || 'unprocessed'] || 0) + 1;
    const byExclusion = {};
    for (const item of all) {
      if (!item.eligible) {
        const reason = String(item.reason || 'unspecified').replace(/[;(].*$/, '').replace(/ to .*$/, '').trim();
        byExclusion[reason] = (byExclusion[reason] || 0) + 1;
      }
    }
    const summary = {
      discoveredSourceUrls: [...discovered.values()].reduce((sum, sources) => sum + sources.size, 0),
      uniqueNormalizedUrls: all.length,
      eligible: count((item) => item.eligible),
      excluded: count((item) => !item.eligible),
      byResult,
      byExclusion,
      fallbackShells: fallbackShells.length,
    };
    const prerendered = all.filter((item) => ['prerendered', 'prerendered-degraded'].includes(item.result));

    fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify({
      generatedAt: new Date().toISOString(),
      entryJs: ENTRY_JS,
      api: apiStats,
      routes: prerendered.map(({ path: pathname, file, canonical, title, robots, result }) => ({ path: pathname, file, canonical, title, robots, degraded: result === 'prerendered-degraded' })),
      notFound: all.filter((item) => item.result === 'not-found').map((item) => item.path),
      fallbackShells,
    }, null, 2));
    fs.writeFileSync(path.join(OUT, 'route-inventory.json'), JSON.stringify({ generatedAt: new Date().toISOString(), summary, routes: all }, null, 2));

    console.log(`[ssg] Summary: ${JSON.stringify(summary)}`);
    console.log(`[ssg] API requests ${apiStats.requests}, de-duplicated ${apiStats.cacheHits}, retried ${apiStats.retried}, rate-limited ${apiStats.rateLimited}, waited ${Math.round(apiStats.waitedMs / 1000)}s`);
    for (const item of all.filter((entry) => ['unresolved', 'rejected', 'render-error', 'renderer-declined'].includes(entry.result))) {
      console.warn(`[ssg] ${item.result.toUpperCase()} ${item.path}: ${item.detail || 'No additional detail'}`);
    }
    if (!prerendered.length) console.warn('[ssg] WARNING: no routes were prerendered. Check API access and SSR renderer output.');
    console.log('[ssg] Prerender complete.');
  } finally {
    await vite.close();
  }
}

main().catch((error) => {
  console.error('[ssg] Fatal error:', error?.stack || error);
  process.exitCode = 1;
});