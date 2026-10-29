import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import fs from 'fs';
import path from 'path';
import middleware from '../../middleware';
import { DARSHAN_ASSISTANCE_REDIRECTS } from '../../ssr/data/darshanAssistanceRedirects';
import { DARSHAN_REDIRECTS } from '../../ssr/data/darshanRedirects';

// Duplicate "-darshan-assistance" URLs must 301 in one hop to their canonical
// "-darshan-assistance-vipdarshan" URL (Duplicate Darshan Pages audit, 70 pairs).
const ORIGIN = 'https://namandarshan.com';
const MAPPINGS = Object.entries(DARSHAN_ASSISTANCE_REDIRECTS);
const sitemap = fs.readFileSync(path.resolve(__dirname, '../../public/sitemap-darshan.xml'), 'utf8');
const sitemapLocs = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]));

async function run(url: string) {
  return middleware(new Request(url.startsWith('http') ? url : `${ORIGIN}${url}`, { redirect: 'manual' }));
}

// Follows middleware redirects only, counting hops, to detect loops and chains.
async function follow(pathname: string, maxHops = 5) {
  let current = `${ORIGIN}${pathname}`;
  for (let hops = 0; hops <= maxHops; hops++) {
    const res = await run(current);
    const location = res.headers.get('location');
    if (res.status < 300 || res.status >= 400 || !location) {
      return { hops, res, finalUrl: current };
    }
    current = new URL(location, current).toString();
  }
  throw new Error(`Redirect loop or chain longer than ${maxHops} hops from ${pathname}`);
}

describe('Duplicate Darshan assistance → VIP Darshan 301 redirects', () => {
  beforeEach(() => {
    // Offline API: every darshan slug resolves to a minimal record so the SSR head renders.
    vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      const match = url.match(/\/v1\/public\/darshan-services\/([^/?]+)/);
      if (!match) throw new Error('network disabled in tests');
      return new Response(JSON.stringify({ name: 'Test Temple Darshan', slug: match[1] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('maps exactly the 70 audited pairs, each to its own -vipdarshan variant', () => {
    expect(MAPPINGS).toHaveLength(70);
    for (const [source, destination] of MAPPINGS) {
      expect(source).toMatch(/^\/darshan\/[a-z0-9-]+-darshan-assistance$/);
      expect(destination).toBe(`${source}-vipdarshan`);
    }
  });

  it('never uses a destination as a redirect source in any darshan redirect table', () => {
    for (const [, destination] of MAPPINGS) {
      expect(DARSHAN_ASSISTANCE_REDIRECTS[destination]).toBeUndefined();
      expect(DARSHAN_REDIRECTS[destination]).toBeUndefined();
    }
  });

  it('returns 301 with the exact VIP Location for every source', async () => {
    for (const [source, destination] of MAPPINGS) {
      const res = await run(source);
      expect(res.status, source).toBe(301);
      expect(res.headers.get('location'), source).toBe(`${ORIGIN}${destination}`);
    }
  });

  it('redirects trailing-slash sources in one hop and preserves query parameters', async () => {
    for (const [source, destination] of MAPPINGS) {
      const slashed = await run(`${source}/`);
      expect(slashed.status, source).toBe(301);
      expect(slashed.headers.get('location'), source).toBe(`${ORIGIN}${destination}`);

      const withQuery = await run(`${source}/?utm_source=google&utm_campaign=darshan`);
      expect(withQuery.status, source).toBe(301);
      expect(withQuery.headers.get('location'), source).toBe(`${ORIGIN}${destination}?utm_source=google&utm_campaign=darshan`);
    }
  });

  it('reaches a self-canonical 200 destination in exactly one hop', async () => {
    for (const [source, destination] of MAPPINGS) {
      const chain = await follow(source);
      expect(chain.hops, source).toBe(1);
      expect(chain.finalUrl, source).toBe(`${ORIGIN}${destination}`);
      expect(chain.res.status, source).toBe(200);
      const html = await chain.res.text();
      expect(html, source).toContain(`rel="canonical" href="${ORIGIN}${destination}"`);
    }
  });

  it('lists every VIP destination in the darshan sitemap and none of the duplicate sources', () => {
    for (const [source, destination] of MAPPINGS) {
      expect(sitemapLocs.has(`${ORIGIN}${destination}`), destination).toBe(true);
      expect(sitemapLocs.has(`${ORIGIN}${source}`), source).toBe(false);
    }
  });

  it('leaves the existing Dwarkadhish assistance redirect and unrelated darshan pages unchanged', async () => {
    const dwarkadhish = await run('/darshan/dwarkadhish-darshan-assistance');
    expect(dwarkadhish.status).toBe(301);
    expect(dwarkadhish.headers.get('location')).toBe(`${ORIGIN}/darshan/dwarkadhish-darshan-vipdarshan`);

    const normalDarshan = await run('/darshan/kedarnath-dham');
    expect(normalDarshan.status).toBe(301);
    expect(normalDarshan.headers.get('location')).toBe(`${ORIGIN}/darshan/kedarnath-dham-vipdarshan`);

    const vipPage = await run('/darshan/kedarnath-dham-vipdarshan');
    expect(vipPage.status).toBe(200);
    expect(vipPage.headers.get('location')).toBeNull();
  });
});
