import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import middleware from '../../middleware';

// The retired Dwarkadhish "assistance" URL must 301 straight to the canonical VIP Darshan
// page from the edge middleware, so it never depends on vercel.json redirect ordering.
const SOURCE = '/darshan/dwarkadhish-darshan-assistance';
const DESTINATION = '/darshan/dwarkadhish-darshan-vipdarshan';
const ORIGIN = 'https://namandarshan.com';

async function run(path: string, method = 'GET') {
  return middleware(new Request(`${ORIGIN}${path}`, { method, redirect: 'manual' }));
}

// Follows middleware redirects only, counting hops, to detect loops and chains.
async function follow(path: string, maxHops = 5) {
  let current = `${ORIGIN}${path}`;
  for (let hops = 0; hops <= maxHops; hops++) {
    const res = await middleware(new Request(current, { redirect: 'manual' }));
    const location = res.headers.get('location');
    if (res.status < 300 || res.status >= 400 || !location) {
      return { hops, status: res.status, finalUrl: current };
    }
    current = new URL(location, current).toString();
  }
  throw new Error(`Redirect loop or chain longer than ${maxHops} hops from ${path}`);
}

describe('Dwarkadhish assistance → VIP Darshan 301 redirect', () => {
  beforeEach(() => {
    // Keep the destination render offline: the SSR path falls back to bundled darshan data.
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network disabled in tests')));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns 301 with Location pointing at the VIP Darshan URL', async () => {
    const res = await run(SOURCE);
    expect(res.status).toBe(301);
    expect(res.headers.get('location')).toBe(`${ORIGIN}${DESTINATION}`);
  });

  it('redirects the trailing-slash variant in a single hop', async () => {
    const res = await run(`${SOURCE}/`);
    expect(res.status).toBe(301);
    expect(res.headers.get('location')).toBe(`${ORIGIN}${DESTINATION}`);
  });

  it('preserves query parameters', async () => {
    const res = await run(`${SOURCE}?utm_source=google&utm_campaign=dwarka`);
    expect(res.status).toBe(301);
    expect(res.headers.get('location')).toBe(`${ORIGIN}${DESTINATION}?utm_source=google&utm_campaign=dwarka`);

    const slashed = await run(`${SOURCE}/?utm_source=google`);
    expect(slashed.status).toBe(301);
    expect(slashed.headers.get('location')).toBe(`${ORIGIN}${DESTINATION}?utm_source=google`);
  });

  it('redirects www requests to the apex without looping', async () => {
    const res = await middleware(new Request(`https://www.namandarshan.com${SOURCE}`));
    expect(res.status).toBe(301);
    expect(res.headers.get('location')).toBe(`${ORIGIN}${SOURCE}`);
  });

  it('reaches the destination in exactly one hop with a 200 response', async () => {
    const chain = await follow(SOURCE);
    expect(chain.hops).toBe(1);
    expect(chain.status).toBe(200);
    expect(chain.finalUrl).toBe(`${ORIGIN}${DESTINATION}`);
  });

  it('serves the destination directly with 200 and no redirect back to the source', async () => {
    const res = await run(DESTINATION);
    expect(res.status).toBe(200);
    expect(res.headers.get('location')).toBeNull();
  });

  it('does not redirect unrelated darshan assistance pages', async () => {
    // Audited duplicates are redirected explicitly; any other assistance slug must pass through.
    const res = await run('/darshan/unaudited-example-temple-darshan-assistance');
    expect(res.status).not.toBe(301);
    expect(res.headers.get('location')).toBeNull();
  });
});
