import fs from 'fs';
import path from 'path';
import { describe, expect, it } from 'vitest';
import { CANONICAL_ALIASES, canonicalUrlFor, normalizeRequestPath } from '../../ssr/path';

const SITE = 'https://namandarshan.com';

describe('canonical URLs (ssr/path.ts — used by the SSR middleware and the SSG prerender)', () => {
  it('uses the apex host over https with no trailing slash on the homepage', () => {
    expect(canonicalUrlFor('/')).toBe(SITE);
    expect(canonicalUrlFor('')).toBe(SITE);
  });

  it('is self-referencing and absolute for ordinary routes, never the homepage', () => {
    for (const p of ['/temples', '/temples/kedarnath-temple', '/blogs/legend-of-kedarnath', '/occasions/diwali', '/product']) {
      expect(canonicalUrlFor(p)).toBe(`${SITE}${p}`);
      expect(canonicalUrlFor(p)).not.toBe(SITE);
    }
  });

  it('normalises trailing slashes and edge hyphens but keeps inner double hyphens', () => {
    expect(normalizeRequestPath('/temples/kedarnath-temple/')).toBe('/temples/kedarnath-temple');
    expect(normalizeRequestPath('/temples/-kedarnath-temple-')).toBe('/temples/kedarnath-temple');
    expect(normalizeRequestPath('/chadhava/sri-radha-krishna-prem-chadawa--shringar-seva-chadhava'))
      .toBe('/chadhava/sri-radha-krishna-prem-chadawa--shringar-seva-chadhava');
    expect(normalizeRequestPath('/')).toBe('/');
  });

  it('keeps percent-encoded Unicode slugs exactly as requested', () => {
    const p = new URL(`${SITE}/bhajan-aarti/ॐ-जय-जगदीश-हरे-आरती`).pathname;
    expect(p).toMatch(/^\/bhajan-aarti\/%E0%A5%90-/);
    expect(normalizeRequestPath(p)).toBe(p);
    expect(canonicalUrlFor(p)).toBe(`${SITE}${p}`);
  });

  it('resolves every alias to its primary URL in one step', () => {
    for (const [alias, primary] of Object.entries(CANONICAL_ALIASES)) {
      expect(canonicalUrlFor(alias)).toBe(`${SITE}${primary}`);
      expect(CANONICAL_ALIASES[primary]).toBeUndefined();
      expect(canonicalUrlFor(primary)).toBe(`${SITE}${primary}`);
    }
  });

  it('matches the alias map of the client <SEO> component', () => {
    const seo = fs.readFileSync(path.resolve(__dirname, '../components/SEO.tsx'), 'utf8');
    const block = seo.slice(seo.indexOf('const CANONICAL_ALIASES'), seo.indexOf('};', seo.indexOf('const CANONICAL_ALIASES')));
    const clientMap = Object.fromEntries([...block.matchAll(/'([^']+)':\s*'([^']+)'/g)].map((m) => [m[1], m[2]]));
    expect(clientMap).toEqual(CANONICAL_ALIASES);
  });
});
