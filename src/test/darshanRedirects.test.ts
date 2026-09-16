import { describe, it, expect } from 'vitest';
import { DARSHAN_REDIRECTS } from '../../ssr/data/darshanRedirects';
import { stripTrailingSlash } from '../../ssr/path';
import fs from 'fs';
import path from 'path';

// Load raw 69 source of truth records
const apiRecordsPath = path.resolve(__dirname, '../../tmp/api_source_of_truth.json');
const rawRecords = JSON.parse(fs.readFileSync(apiRecordsPath, 'utf8'));

describe('Authoritative Darshan Redirect Architecture (All 69 Records)', () => {
  it('confirms exactly 69 active Darshan records in the source of truth', () => {
    expect(rawRecords.length).toBe(69);
  });

  // Simulated Edge Middleware routing logic matching middleware.ts
  function simulateEdgeMiddleware(rawUrl: string, method: string = 'GET') {
    const url = new URL(rawUrl);
    let pathname = url.pathname;

    // Filter out API and static assets
    if (pathname.startsWith('/api/') || pathname.startsWith('/_vercel/') || pathname.startsWith('/assets/') || /\.[a-zA-Z0-9]+$/.test(pathname)) {
      return { action: 'next', status: 200, location: null };
    }

    // Clean trailing slash for all paths except root '/'
    pathname = stripTrailingSlash(pathname);

    // Darshan Authoritative Redirect Mapping
    if (pathname.startsWith('/darshan/')) {
      const targetVip = DARSHAN_REDIRECTS[pathname];
      if (targetVip) {
        const dest = new URL(`https://namandarshan.com${targetVip}`);
        dest.search = url.search;
        return {
          action: 'redirect',
          status: 301,
          location: dest.pathname + dest.search,
          fullLocation: dest.toString(),
          hops: 1
        };
      }
    }

    // Generic slashless canonical rule
    if ((method === 'GET' || method === 'HEAD') && url.pathname !== '/' && url.pathname.endsWith('/')) {
      url.pathname = pathname;
      return {
        action: 'redirect',
        status: 301,
        location: url.pathname + url.search,
        fullLocation: url.toString(),
        hops: 1
      };
    }

    // Normal canonical VIP or unredirected route reaching SSR
    return {
      action: 'render',
      status: 200,
      location: null,
      path: pathname
    };
  }

  // Follow redirect simulation (multi-hop checker)
  function simulateFullChain(rawUrl: string, maxHops = 5) {
    let curr = rawUrl;
    let hops = 0;
    const chain: Array<{ url: string; status: number; location: string | null }> = [];

    for (let i = 0; i < maxHops; i++) {
      const res = simulateEdgeMiddleware(curr);
      chain.push({ url: curr, status: res.status, location: res.location });
      if (res.action === 'redirect' && res.fullLocation) {
        hops++;
        curr = res.fullLocation;
      } else {
        return { hops, finalStatus: res.status, finalUrl: curr, chain };
      }
    }
    return { hops, finalStatus: 0, finalUrl: curr, chain };
  }

  it('verifies all 69 records have valid canonical VIP destinations that do not loop', () => {
    for (const item of rawRecords) {
      const dbVipSlug = item.slug;
      let canonicalVipSlug = dbVipSlug;
      if (dbVipSlug === 'pura-ulun-danu-bratan--the-floating-temple-of-bali-vipdarshan') {
        canonicalVipSlug = 'pura-ulun-danu-bratan-the-floating-temple-of-bali-vipdarshan';
      }
      if (dbVipSlug === 'goa-gajah--the-mystical-elephant-cave-of-bali-vipdarshan') {
        canonicalVipSlug = 'goa-gajah-the-mystical-elephant-cave-of-bali-vipdarshan';
      }

      const expectedVipPath = `/darshan/${canonicalVipSlug}`;
      // Canonical VIP path must NEVER be a redirect source
      expect(DARSHAN_REDIRECTS[expectedVipPath]).toBeUndefined();
    }
  });

  // TEST 1: Normal URLs redirect 301 to exact canonical VIP URL (0 return 200)
  it('TEST 1: 69/69 normal URLs return HTTP 301 directly to canonical VIP URL', () => {
    let count = 0;
    for (const item of rawRecords) {
      const normalSlug = item.slug.replace(/-vipdarshan$/, '');
      let expectedVip = item.slug;
      if (expectedVip === 'pura-ulun-danu-bratan--the-floating-temple-of-bali-vipdarshan') {
        expectedVip = 'pura-ulun-danu-bratan-the-floating-temple-of-bali-vipdarshan';
      }
      if (expectedVip === 'goa-gajah--the-mystical-elephant-cave-of-bali-vipdarshan') {
        expectedVip = 'goa-gajah-the-mystical-elephant-cave-of-bali-vipdarshan';
      }

      const normalUrl = `https://namandarshan.com/darshan/${normalSlug}`;
      const res = simulateEdgeMiddleware(normalUrl);

      expect(res.status).toBe(301);
      expect(res.location).toBe(`/darshan/${expectedVip}`);
      count++;
    }
    expect(count).toBe(69);
  });

  // TEST 2: Normal URLs with trailing slash redirect directly to VIP URL in EXACTLY 1 hop
  it('TEST 2: 69/69 normal trailing slash URLs return HTTP 301 directly to VIP URL in 1 hop', () => {
    let count = 0;
    for (const item of rawRecords) {
      const normalSlug = item.slug.replace(/-vipdarshan$/, '');
      let expectedVip = item.slug;
      if (expectedVip === 'pura-ulun-danu-bratan--the-floating-temple-of-bali-vipdarshan') {
        expectedVip = 'pura-ulun-danu-bratan-the-floating-temple-of-bali-vipdarshan';
      }
      if (expectedVip === 'goa-gajah--the-mystical-elephant-cave-of-bali-vipdarshan') {
        expectedVip = 'goa-gajah-the-mystical-elephant-cave-of-bali-vipdarshan';
      }

      const normalSlashUrl = `https://namandarshan.com/darshan/${normalSlug}/`;
      
      // Step 1: Initial response must be 301 directly targeting VIP (NOT slashless normal)
      const initial = simulateEdgeMiddleware(normalSlashUrl);
      expect(initial.status).toBe(301);
      expect(initial.location).toBe(`/darshan/${expectedVip}`);

      // Step 2: Full chain must be exactly 1 hop
      const chain = simulateFullChain(normalSlashUrl);
      expect(chain.hops).toBe(1);
      expect(chain.finalStatus).toBe(200);
      expect(chain.finalUrl).toBe(`https://namandarshan.com/darshan/${expectedVip}`);
      count++;
    }
    expect(count).toBe(69);
  });

  // TEST 3: Canonical VIP URLs return HTTP 200 directly (0 hops)
  it('TEST 3: 69/69 canonical VIP URLs return HTTP 200 directly with zero redirects', () => {
    let count = 0;
    for (const item of rawRecords) {
      let expectedVip = item.slug;
      if (expectedVip === 'pura-ulun-danu-bratan--the-floating-temple-of-bali-vipdarshan') {
        expectedVip = 'pura-ulun-danu-bratan-the-floating-temple-of-bali-vipdarshan';
      }
      if (expectedVip === 'goa-gajah--the-mystical-elephant-cave-of-bali-vipdarshan') {
        expectedVip = 'goa-gajah-the-mystical-elephant-cave-of-bali-vipdarshan';
      }

      const vipUrl = `https://namandarshan.com/darshan/${expectedVip}`;
      const res = simulateEdgeMiddleware(vipUrl);
      expect(res.status).toBe(200);
      expect(res.action).toBe('render');

      const chain = simulateFullChain(vipUrl);
      expect(chain.hops).toBe(0);
      expect(chain.finalStatus).toBe(200);
      count++;
    }
    expect(count).toBe(69);
  });

  // TEST 4: VIP URLs with trailing slash redirect 301 to slashless VIP URL in 1 hop
  it('TEST 4: 69/69 VIP trailing slash URLs return HTTP 301 to slashless VIP in 1 hop', () => {
    let count = 0;
    for (const item of rawRecords) {
      let expectedVip = item.slug;
      if (expectedVip === 'pura-ulun-danu-bratan--the-floating-temple-of-bali-vipdarshan') {
        expectedVip = 'pura-ulun-danu-bratan-the-floating-temple-of-bali-vipdarshan';
      }
      if (expectedVip === 'goa-gajah--the-mystical-elephant-cave-of-bali-vipdarshan') {
        expectedVip = 'goa-gajah-the-mystical-elephant-cave-of-bali-vipdarshan';
      }

      const vipSlashUrl = `https://namandarshan.com/darshan/${expectedVip}/`;
      const initial = simulateEdgeMiddleware(vipSlashUrl);
      expect(initial.status).toBe(301);
      expect(initial.location).toBe(`/darshan/${expectedVip}`);

      const chain = simulateFullChain(vipSlashUrl);
      expect(chain.hops).toBe(1);
      expect(chain.finalStatus).toBe(200);
      expect(chain.finalUrl).toBe(`https://namandarshan.com/darshan/${expectedVip}`);
      count++;
    }
    expect(count).toBe(69);
  });

  // Query parameter preservation
  it('preserves query parameters on both normal and trailing slash redirects', () => {
    const normalWithParams = 'https://namandarshan.com/darshan/shahji-temple?utm_source=google&utm_campaign=winter';
    const res1 = simulateEdgeMiddleware(normalWithParams);
    expect(res1.status).toBe(301);
    expect(res1.location).toBe('/darshan/shahji-temple-vipdarshan?utm_source=google&utm_campaign=winter');

    const normalSlashWithParams = 'https://namandarshan.com/darshan/shahji-temple/?utm_source=google&utm_campaign=winter';
    const res2 = simulateEdgeMiddleware(normalSlashWithParams);
    expect(res2.status).toBe(301);
    expect(res2.location).toBe('/darshan/shahji-temple-vipdarshan?utm_source=google&utm_campaign=winter');

    const vipSlashWithParams = 'https://namandarshan.com/darshan/shahji-temple-vipdarshan/?utm_source=google&utm_campaign=winter';
    const res3 = simulateEdgeMiddleware(vipSlashWithParams);
    expect(res3.status).toBe(301);
    expect(res3.location).toBe('/darshan/shahji-temple-vipdarshan?utm_source=google&utm_campaign=winter');
  });

  // Unknown / invalid URLs
  it('leaves unknown or invalid Darshan URLs untouched by redirect mapping', () => {
    const res1 = simulateEdgeMiddleware('https://namandarshan.com/darshan/unknown-temple-999999');
    expect(res1.action).toBe('render');
    expect(res1.status).toBe(200); // Passes through to SSR which emits 404

    const res2 = simulateEdgeMiddleware('https://namandarshan.com/darshan/this-darshan-slug-does-not-exist');
    expect(res2.action).toBe('render');
  });

  // API endpoints
  it('leaves /api/darshan/* endpoints untouched', () => {
    const res = simulateEdgeMiddleware('https://namandarshan.com/api/darshan/shahji-temple');
    expect(res.action).toBe('next');
  });
});
