import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import fs from 'fs';
import path from 'path';
import middleware from '../../middleware';
import { LEGACY_404_REDIRECTS } from '../../ssr/data/legacyRedirects';
import { DARSHAN_REDIRECTS } from '../../ssr/data/darshanRedirects';
import { DARSHAN_ASSISTANCE_REDIRECTS } from '../../ssr/data/darshanAssistanceRedirects';

// Fixes for the "404 Error Ipsita" audit sheet: legacy 301s, corrected vercel.json
// destinations, the Goa Gajah original URL, and static blog pages shadowed by SSR 404s.
const ORIGIN = 'https://namandarshan.com';
const MAPPINGS = Object.entries(LEGACY_404_REDIRECTS);
const GOA_GAJAH = '/darshan/goa-gajah--the-mysticalelephant-cave-ofbali-vipdarshan';
const STATIC_BLOG = '/blog/omkareshwar-jyotirlinga';
const CMS_ONLY_BLOG = '/blog/rohini-shakat-bhedan-dasharath-krit-shani-stotra-katha';

const root = path.resolve(__dirname, '../..');
const vercel = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8'));
const sitemapLocs = new Set(
  fs.readdirSync(path.join(root, 'public'))
    .filter(f => /^sitemap.*\.xml$/.test(f))
    .flatMap(f => [...fs.readFileSync(path.join(root, 'public', f), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].trim()))
);

async function run(pathname: string) {
  return middleware(new Request(`${ORIGIN}${pathname}`, { redirect: 'manual' }));
}

const isRedirect = (status: number) => status >= 300 && status < 400;

describe('404 audit sheet fixes', () => {
  beforeEach(() => {
    // Offline API: detail endpoints return a minimal record; blogs are "not found" unless
    // stated otherwise, matching the live CMS for the sheet's blog URLs.
    vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (/\/v1\/public\/blogs\//.test(url)) {
        return new Response(JSON.stringify({ success: false, message: 'Blog not found' }), { status: 404 });
      }
      if (/\/v1\/public\/[a-z-]+(\?|$)/.test(url)) {
        return new Response('[]', { status: 200, headers: { 'Content-Type': 'application/json' } });
      }
      const detail = url.match(/\/v1\/public\/[a-z-]+\/([^/?]+)/);
      if (!detail) throw new Error('network disabled in tests');
      return new Response(JSON.stringify({ name: 'Test Temple', title: 'Test Temple', templeName: 'Test Temple', slug: detail[1] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('every legacy redirect returns 301 with the exact sitemap destination', async () => {
    expect(MAPPINGS.length).toBeGreaterThan(0);
    for (const [source, destination] of MAPPINGS) {
      expect(sitemapLocs.has(`${ORIGIN}${destination}`), destination).toBe(true);
      expect(sitemapLocs.has(`${ORIGIN}${source}`), source).toBe(false);

      const res = await run(source);
      expect(res.status, source).toBe(301);
      expect(res.headers.get('location'), source).toBe(`${ORIGIN}${destination}`);
    }
  });

  it('redirects trailing-slash variants in one hop and preserves query parameters', async () => {
    for (const [source, destination] of MAPPINGS) {
      const res = await run(`${source}/?utm_source=gsc`);
      expect(res.status, source).toBe(301);
      expect(res.headers.get('location'), source).toBe(`${ORIGIN}${destination}?utm_source=gsc`);
    }
  });

  it('never redirects a destination again (no chains or loops)', async () => {
    for (const [, destination] of MAPPINGS) {
      expect(LEGACY_404_REDIRECTS[destination], destination).toBeUndefined();
      expect(DARSHAN_REDIRECTS[destination], destination).toBeUndefined();
      expect(DARSHAN_ASSISTANCE_REDIRECTS[destination], destination).toBeUndefined();
      expect(vercel.redirects.some((r: { source: string }) => r.source === destination), destination).toBe(false);

      const res = await run(destination);
      expect(isRedirect(res.status), destination).toBe(false);
    }
  });

  it('serves server-rendered destinations as self-canonical 200 pages', async () => {
    for (const [, destination] of MAPPINGS) {
      if (!/^\/(darshan|temples|prasadam|puja)\//.test(destination)) continue;
      const res = await run(destination);
      expect(res.status, destination).toBe(200);
      expect(await res.text(), destination).toContain(`rel="canonical" href="${ORIGIN}${destination}"`);
    }
  });

  it('points the corrected vercel.json redirects at existing sitemap URLs', () => {
    const rule = (source: string) => vercel.redirects.find((r: { source: string }) => r.source === source);
    expect(rule('/dwarkadhish-darshan').destination).toBe('/darshan/dwarkadhish-darshan-vipdarshan');
    expect(rule('/tour/trimbakeshwar-jyotirlinga').destination).toBe('/temples/trimbakeshwar-jyotirlinga-temple');
    expect(sitemapLocs.has(`${ORIGIN}/darshan/dwarkadhish-darshan-vipdarshan`)).toBe(true);
    expect(sitemapLocs.has(`${ORIGIN}/temples/trimbakeshwar-jyotirlinga-temple`)).toBe(true);
  });

  it('serves the Goa Gajah sitemap URL itself instead of redirecting it to a missing slug', async () => {
    expect(sitemapLocs.has(`${ORIGIN}${GOA_GAJAH}`)).toBe(true);
    expect(vercel.redirects.some((r: { source: string }) => r.source === GOA_GAJAH)).toBe(false);

    const res = await run(GOA_GAJAH);
    expect(res.status).toBe(200);
    expect(await res.text()).toContain(`rel="canonical" href="${ORIGIN}${GOA_GAJAH}"`);
  });

  it('lets static React blog routes fall through to the SPA when the CMS has no record', async () => {
    const staticPage = await run(STATIC_BLOG);
    expect(staticPage.status).toBe(200);
    expect(staticPage.headers.get('x-middleware-next')).toBe('1');

    const missing = await run(CMS_ONLY_BLOG);
    expect(missing.status).toBe(404);
  });

  it('leaves ambiguous sheet URLs unredirected', async () => {
    for (const ambiguous of ['/darshan/birla-mandir', '/darshan/ayodhya', '/travel-category/birla-mandir']) {
      expect(LEGACY_404_REDIRECTS[ambiguous], ambiguous).toBeUndefined();
    }
  });
});
