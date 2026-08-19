// SSR ↔ hydrated-DOM parity harness.
//
// For each route it collects, from the raw server HTML (no JavaScript) and from the
// client-rendered React DOM:
//   title, meta description, canonical, H1/H2/H3 text, anchor hrefs + text,
//   internal/external split, image src + alt, and visible body text length.
// Then it diffs the two and reports the differences.
//
// It also loads the server-rendered page in a real browser to capture console
// errors, so hydration problems surface as failures rather than silent mismatches.
//
// Usage: node scripts/ssr-verify.mjs [route ...]

import { JSDOM } from 'jsdom';
import { chromium } from '@playwright/test';
import { startSsrServer } from './ssr-server.mjs';

const PORT = Number(process.env.PORT || 4178);
const BASE = `http://localhost:${PORT}`;

const DEFAULT_ROUTES = ['/temples'];

const isInternal = (href) => href.startsWith('/') || href.startsWith('#');
const isNavigational = (href) =>
  href.startsWith('/') || href.startsWith('http://') || href.startsWith('https://') ||
  href.startsWith('mailto:') || href.startsWith('tel:');

/**
 * The built client calls https://api.namandarshan.com directly, which the browser
 * blocks by CORS when the page is served from localhost. Proxy those calls through
 * Playwright so the client render sees the same data the server render used.
 */
const apiCache = new Map();

async function allowApi(page) {
  await page.route('**://api.namandarshan.com/**', async (route) => {
    const url = route.request().url();
    try {
      if (!apiCache.has(url)) {
        // Fetched from Node rather than route.fetch(), which does not resolve
        // external hosts reliably in this environment.
        const upstream = await fetch(url, { headers: { Accept: 'application/json' } });
        apiCache.set(url, { status: upstream.status, body: await upstream.text() });
      }
      const cached = apiCache.get(url);
      await route.fulfill({
        status: cached.status,
        contentType: 'application/json; charset=utf-8',
        headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' },
        body: cached.body,
      });
    } catch (error) {
      console.error(`[harness] API proxy failed for ${url}:`, error.message);
      await route.abort();
    }
  });
}

/** Navigate, wait for the app to settle, and tolerate long-lived connections. */
async function gotoSettled(page, url) {
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  try {
    await page.waitForLoadState('networkidle', { timeout: 15000 });
  } catch {
    // Sockets/analytics can keep the connection open; the render is what matters.
  }
  await page.waitForTimeout(2500);
}

/**
 * Opt-in (SSR_VERIFY_SCROLL=1). Pages that wrap sections in <RevealOnScroll>
 * render `{isVisible ? children : null}`, so below-fold content is absent from
 * the client DOM until an IntersectionObserver fires. Scrolling first lets those
 * sections mount, so the diff covers the whole page instead of reporting every
 * below-fold section as "extra in SSR". Off by default, and it can only ever
 * reveal more content to compare — never less.
 *
 * Use it only on pages that actually use <RevealOnScroll> (/referral,
 * /mahashivratari, /international-temples). On pages carrying a scroll-triggered
 * floating widget it reports a false positive: /temples mounts FeedbackFloating
 * only past 300px of scroll, and that widget is correctly absent from the server
 * render, so scrolling the client makes SSR look like it is missing content.
 */
async function revealAll(page) {
  if (process.env.SSR_VERIFY_SCROLL !== '1') return;
  await page.evaluate(async () => {
    const step = Math.max(200, window.innerHeight * 0.8);
    // Revealing a section makes the document taller, so the end of the page is
    // re-read every iteration rather than captured once up front.
    let y = 0;
    for (let guard = 0; guard < 400; guard += 1) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 120));
      const end = document.documentElement.scrollHeight;
      if (y >= end) break;
      y += step;
    }
    // Each reveal makes the document taller and pushes the next section down,
    // so settle at the bottom until the height stops changing.
    let previous = -1;
    for (let guard = 0; guard < 40; guard += 1) {
      const end = document.documentElement.scrollHeight;
      window.scrollTo(0, end);
      await new Promise((r) => setTimeout(r, 400));
      if (document.documentElement.scrollHeight === previous) break;
      previous = end;
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(800);
}

const norm = (s) => (s || '').replace(/\s+/g, ' ').trim();

function extractFromDocument(doc) {
  const headings = (level) =>
    Array.from(doc.querySelectorAll(level)).map((el) => norm(el.textContent)).filter(Boolean);

  const anchors = Array.from(doc.querySelectorAll('a[href]')).map((a) => ({
    href: a.getAttribute('href'),
    text: norm(a.textContent),
  }));

  const images = Array.from(doc.querySelectorAll('img')).map((img) => ({
    src: img.getAttribute('src') || '',
    alt: img.getAttribute('alt') || '',
  }));

  // Visible text only: script/style/noscript contents are not rendered content.
  const body = doc.querySelector('body')?.cloneNode(true);
  body?.querySelectorAll('script, style, noscript').forEach((el) => el.remove());

  return {
    title: norm(doc.querySelector('title')?.textContent),
    description: doc.querySelector('meta[name="description"]')?.getAttribute('content') || '',
    canonical: doc.querySelector('link[rel="canonical"]')?.getAttribute('href') || '',
    robots: doc.querySelector('meta[name="robots"]')?.getAttribute('content') || '',
    ogTitle: doc.querySelector('meta[property="og:title"]')?.getAttribute('content') || '',
    jsonLd: Array.from(doc.querySelectorAll('script[type="application/ld+json"]')).length,
    h1: headings('h1'),
    h2: headings('h2'),
    h3: headings('h3'),
    anchors,
    hrefs: anchors.map((a) => a.href).filter(isNavigational),
    internal: anchors.map((a) => a.href).filter((h) => isNavigational(h) && isInternal(h)),
    external: anchors.map((a) => a.href).filter((h) => isNavigational(h) && !isInternal(h)),
    images,
    imageSrcs: images.map((i) => i.src),
    textLength: norm(body?.textContent).length,
  };
}

/** Multiset difference: entries in `a` that `b` does not cover, counting duplicates. */
function missingFrom(a, b) {
  const counts = new Map();
  for (const item of b) counts.set(item, (counts.get(item) || 0) + 1);
  const out = [];
  for (const item of a) {
    const n = counts.get(item) || 0;
    if (n === 0) out.push(item);
    else counts.set(item, n - 1);
  }
  return out;
}

function compareLists(label, ssr, react) {
  const missing = missingFrom(react, ssr); // in React but not in SSR
  const extra = missingFrom(ssr, react); // in SSR but not in React
  return {
    label,
    ssrCount: ssr.length,
    reactCount: react.length,
    match: missing.length === 0 && extra.length === 0,
    missing,
    extra,
  };
}

async function run() {
  // Git Bash rewrites a leading "/" argument into a Windows path, so accept
  // both "/temples" and "temples" and undo that mangling if it happened.
  const normalizeRoute = (raw) => {
    let route = raw.replace(/^[A-Za-z]:[\\/].*?[\\/](?=[^\\/]+$)/, '/');
    if (!route.startsWith('/')) route = `/${route}`;
    return route.replace(/\\/g, '/');
  };
  const argv = process.argv.slice(2);
  const routes = argv.length ? argv.map(normalizeRoute) : DEFAULT_ROUTES;
  const server = await startSsrServer(PORT);
  const browser = await chromium.launch();
  const results = [];

  try {
    for (const route of routes) {
      // 1. Raw server HTML, parsed without executing scripts.
      const ssrRes = await fetch(`${BASE}${route}`);
      const ssrHtml = await ssrRes.text();
      const ssrFlag = ssrRes.headers.get('x-ssr') === '1';
      const ssrMs = Number(ssrRes.headers.get('x-ssr-ms') || 0);
      const ssrDebug = ssrRes.headers.get('x-ssr-debug') || '{}';
      const ssrDoc = new JSDOM(ssrHtml).window.document;
      const ssr = extractFromDocument(ssrDoc);

      // 2. Pure client render of the same route.
      const csrPage = await browser.newPage({ extraHTTPHeaders: { 'x-force-csr': '1' } });
      const csrErrors = [];
      csrPage.on('console', (m) => m.type() === 'error' && csrErrors.push(m.text()));
      await allowApi(csrPage);
      await gotoSettled(csrPage, `${BASE}${route}`);
      await revealAll(csrPage);
      const reactHtml = await csrPage.content();
      await csrPage.close();
      const react = extractFromDocument(new JSDOM(reactHtml).window.document);

      // 3. Hydration check: load the server-rendered page for real.
      const hydPage = await browser.newPage();
      const hydErrors = [];
      hydPage.on('console', (m) => m.type() === 'error' && hydErrors.push(m.text()));
      hydPage.on('pageerror', (e) => hydErrors.push(String(e)));
      await allowApi(hydPage);
      await gotoSettled(hydPage, `${BASE}${route}`);
      await revealAll(hydPage);
      const hydratedHtml = await hydPage.content();
      await hydPage.close();
      const hydrated = extractFromDocument(new JSDOM(hydratedHtml).window.document);

      const hydrationErrors = hydErrors.filter(
        (e) => /hydrat/i.test(e) || /did not match/i.test(e) || /Minified React error #(418|423|425)/.test(e)
      );

      results.push({
        route,
        ssrFlag,
        ssrMs,
        ssrBytes: Buffer.byteLength(ssrHtml),
        ssrDebug,
        meta: {
          title: { ssr: ssr.title, react: react.title, match: ssr.title === react.title },
          description: {
            ssr: ssr.description,
            react: react.description,
            match: norm(ssr.description) === norm(react.description),
          },
          canonical: { ssr: ssr.canonical, react: react.canonical, match: ssr.canonical === react.canonical },
        },
        headings: [
          compareLists('H1', ssr.h1, react.h1),
          compareLists('H2', ssr.h2, react.h2),
          compareLists('H3', ssr.h3, react.h3),
        ],
        links: [
          compareLists('Internal links', ssr.internal, react.internal),
          compareLists('External links', ssr.external, react.external),
        ],
        anchorText: compareLists(
          'Anchor text',
          ssr.anchors.map((a) => `${a.href} :: ${a.text}`),
          react.anchors.map((a) => `${a.href} :: ${a.text}`)
        ),
        images: compareLists('Images', ssr.imageSrcs, react.imageSrcs),
        imageAlt: compareLists('Image alt', ssr.images.map((i) => i.alt), react.images.map((i) => i.alt)),
        text: { ssr: ssr.textLength, react: react.textLength },
        hydration: {
          errors: hydrationErrors,
          otherErrors: hydErrors.filter((e) => !hydrationErrors.includes(e)),
          // After hydration the page must still show the same content.
          h1Preserved: JSON.stringify(hydrated.h1) === JSON.stringify(react.h1),
          contentPreserved: Math.abs(hydrated.textLength - react.textLength) < react.textLength * 0.05,
        },
        csrErrors,
      });
    }
  } finally {
    await browser.close();
    await server.close();
  }

  report(results);
  const failed = results.some(
    (r) =>
      !r.ssrFlag ||
      !r.meta.title.match ||
      !r.meta.description.match ||
      !r.meta.canonical.match ||
      r.headings.some((h) => !h.match) ||
      r.links.some((l) => !l.match) ||
      !r.images.match ||
      r.hydration.errors.length > 0
  );
  process.exit(failed ? 1 : 0);
}

function line(cmp) {
  const status = cmp.match ? 'MATCH' : 'MISMATCH';
  let out = `${cmp.label}:\n  SSR: ${cmp.ssrCount}\n  React: ${cmp.reactCount}\n  ${status}`;
  if (!cmp.match) {
    if (cmp.missing.length) out += `\n  Missing (in React, absent from SSR): ${cmp.missing.length}\n${cmp.missing.slice(0, 15).map((m) => `    - ${m}`).join('\n')}`;
    if (cmp.extra.length) out += `\n  Extra (in SSR, absent from React): ${cmp.extra.length}\n${cmp.extra.slice(0, 15).map((m) => `    + ${m}`).join('\n')}`;
  }
  return out;
}

function report(results) {
  for (const r of results) {
    console.log('='.repeat(72));
    console.log(`Page: ${r.route}`);
    console.log(`SSR served: ${r.ssrFlag ? 'yes' : 'NO (fell through to SPA shell)'}  ${r.ssrMs}ms  ${(r.ssrBytes / 1024).toFixed(1)}KB  ${r.ssrDebug}`);
    console.log('');
    for (const [key, v] of Object.entries(r.meta)) {
      console.log(`${key}: ${v.match ? 'MATCH' : 'MISMATCH'}`);
      if (!v.match) {
        console.log(`  SSR:   ${v.ssr}`);
        console.log(`  React: ${v.react}`);
      }
    }
    console.log('');
    for (const h of r.headings) console.log(line(h));
    console.log('');
    for (const l of r.links) console.log(line(l));
    console.log('');
    console.log(line(r.anchorText));
    console.log('');
    console.log(line(r.images));
    console.log(line(r.imageAlt));
    console.log('');
    console.log(`Visible text length — SSR: ${r.text.ssr}  React: ${r.text.react}`);
    console.log('');
    console.log(`Hydration errors: ${r.hydration.errors.length}`);
    r.hydration.errors.slice(0, 5).forEach((e) => console.log(`  ! ${e}`));
    console.log(`Content preserved after hydration: ${r.hydration.contentPreserved ? 'yes' : 'NO'}`);
    console.log(`Other console errors (SSR page): ${r.hydration.otherErrors.length}`);
    r.hydration.otherErrors.slice(0, 5).forEach((e) => console.log(`  · ${e}`));
    console.log(`Console errors (pure CSR baseline): ${r.csrErrors.length}`);
    r.csrErrors.slice(0, 5).forEach((e) => console.log(`  · ${e}`));
    console.log('');
  }
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
