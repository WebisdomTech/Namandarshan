import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import { buildPageSchema, siteIdentityGraph, type PageRecord } from './buildPageSchema';
import { SCHEMA_IDS, SITE } from './siteIdentity';

const ROOT = path.resolve(__dirname, '../../..');

const readGraphFrom = (file: string) => {
  const source = fs.readFileSync(path.join(ROOT, file), 'utf8');
  const match = source.match(/<script type=\\?"application\/ld\+json\\?">([\s\S]*?)<\/script>/);
  if (!match) throw new Error(`No JSON-LD block found in ${file}`);
  return match[1];
};

describe('site-wide identity graph', () => {
  it('index.html carries exactly the graph the generator produces', () => {
    const fromHtml = JSON.parse(readGraphFrom('index.html'));
    expect(fromHtml).toEqual(siteIdentityGraph());
  });

  it('is mirrored into the server snippet used by the edge renderer', () => {
    const source = fs.readFileSync(path.join(ROOT, 'ssr/indexSnippets.ts'), 'utf8');
    // Matched by regex rather than by line, so the assertion holds under either
    // line-ending style — git normalises this file to CRLF on checkout.
    const exported = source.match(/export const SITE_JSON_LD = ("(?:[^"\\]|\\.)*");/);
    expect(exported, 'SITE_JSON_LD export missing').toBeTruthy();

    const raw = JSON.parse(exported![1]);
    const inner = raw.match(/<script[^>]*>([\s\S]*?)<\/script>/)![1];
    expect(JSON.parse(inner)).toEqual(siteIdentityGraph());
  });

  it('declares one organisation identity, with the approved facts', () => {
    const [org, site] = siteIdentityGraph()['@graph'];

    expect(org['@id']).toBe(SCHEMA_IDS.organization);
    expect(org.name).toBe('Naman Darshan');
    expect(org.legalName).toBe('Traininglobe Consultancy Pvt Ltd');
    expect(org.telephone).toBe('+918796973199');
    expect(org.email).toBe('sales@namandarshan.com');
    expect(org.sameAs).toEqual(SITE.sameAs);

    expect(site['@id']).toBe(SCHEMA_IDS.website);
    expect(site.name).toBe('Naman Darshan');
    expect(site.publisher).toEqual({ '@id': SCHEMA_IDS.organization });
  });

  it('claims no SearchAction, because the site has no /search route', () => {
    expect(siteIdentityGraph()['@graph'][1].potentialAction).toBeUndefined();
  });

  // The old sitewide graph asserted a "VIP Temple Darshan Booking" service and a
  // ContactPage on every URL, including blogs, temple guides and legal pages.
  //
  // Scoped to the JSON-LD block on purpose. The same claim also appears as visible
  // copy in the #seo-fallback block of index.html; that is page content, not
  // structured data, and rewriting it is a positioning decision rather than a
  // schema one.
  it.each(['index.html', 'ssr/indexSnippets.ts'])(
    '%s declares no sitewide commercial claim',
    (file) => {
      const block = readGraphFrom(file);
      expect(block).not.toMatch(/VIP Temple Darshan/i);
      expect(block).not.toMatch(/Naman VIP Darshan/i);
      expect(block).not.toMatch(/Naman Request Darshan Assistance/i);
      expect(block).not.toMatch(/"@type":\s*\\?"Service\\?"/);
      expect(block).not.toMatch(/"@type":\s*\\?"ContactPage\\?"/);
    }
  );
});

// scripts/ssr-verify.mjs compares the number of JSON-LD scripts between the server
// response and the React render. The server shell must therefore ship exactly the
// blocks the SPA shell does: the site-wide identity, plus whatever the route's own
// renderer passes through `structuredData`.
describe('server shell JSON-LD parity', () => {
  const head = {
    title: 'Badrinath Temple',
    description: 'Guide',
    canonical: 'https://namandarshan.com/temples/badrinath-temple',
  };

  const countBlocks = (html: string) =>
    (html.match(/<script type="application\/ld\+json">/g) || []).length;

  it('emits one identity block when the route adds no schema of its own', async () => {
    const { renderDocument } = await import('../../../ssr/shell');
    expect(countBlocks(renderDocument({ head, body: '' }))).toBe(1);
  });

  // Legacy CMS-authored schema was a second, schema-only copy of the page that
  // could drift from what the page actually showed. The generated graph is now the
  // single authority, so `structuredData` is accepted but no longer emitted.
  it('still emits one graph when a renderer passes legacy structuredData', async () => {
    const { renderDocument } = await import('../../../ssr/shell');
    const html = renderDocument({
      head: {
        ...head,
        structuredData:
          '<script type="application/ld+json">{"@type":"LegacyThing"}</script>',
      },
      body: '',
    });
    expect(countBlocks(html)).toBe(1);
    expect(html).not.toMatch(/LegacyThing/);
  });

  it('no longer emits the retired per-page Organization block', async () => {
    const { renderDocument } = await import('../../../ssr/shell');
    const html = renderDocument({ head: { ...head, organizationSchema: true }, body: '' });
    expect(countBlocks(html)).toBe(1);
    expect(html).not.toMatch(/namandarshan\.com\/logo\.png/);
    expect(html).not.toMatch(/parentOrganization/);
  });
});

describe('buildPageSchema', () => {
  const base: PageRecord = {
    pageType: 'templeGuide',
    canonical: 'https://namandarshan.com/temples/badrinath-temple',
    title: 'Badrinath Temple Guide',
  };

  it('emits no schema at all on redirects and error responses', () => {
    expect(buildPageSchema({ ...base, pageType: 'redirect', statusCode: 301 })).toBeNull();
    expect(buildPageSchema({ ...base, pageType: 'error', statusCode: 404 })).toBeNull();
    expect(buildPageSchema({ ...base, statusCode: 410 })).toBeNull();
  });

  it('refuses to build an indexable page without a canonical', () => {
    expect(() => buildPageSchema({ pageType: 'templeGuide' })).toThrow(/canonical/i);
  });

  it('normalises the canonical to the sitemap form', () => {
    const graph = buildPageSchema({
      ...base,
      canonical: 'https://namandarshan.com/temples/badrinath-temple/?utm=x#top',
    })!;
    const webpage = graph['@graph'].find(
      (n) => typeof n['@id'] === 'string' && (n['@id'] as string).endsWith('#webpage')
    )!;
    expect(webpage.url).toBe('https://namandarshan.com/temples/badrinath-temple');
  });

  it('reuses the same identity nodes on every page', () => {
    const graph = buildPageSchema(base)!;
    expect(graph['@graph'][0]['@id']).toBe(SCHEMA_IDS.organization);
    expect(graph['@graph'][1]['@id']).toBe(SCHEMA_IDS.website);
  });

  it('keeps Service off a temple guide even when one is offered elsewhere', () => {
    const graph = buildPageSchema({
      ...base,
      service: { name: 'Should never appear' },
    } as PageRecord)!;
    expect(graph['@graph'].some((n) => n['@type'] === 'Service')).toBe(false);
  });

  it('omits FAQ unless the same Q&A is rendered on the page', () => {
    const faqs = [{ question: 'Q', answer: 'A' }];
    expect(
      buildPageSchema({ ...base, faqs, faqsVisible: false })!['@graph'].some(
        (n) => n['@type'] === 'FAQPage'
      )
    ).toBe(false);
    expect(
      buildPageSchema({ ...base, faqs, faqsVisible: true })!['@graph'].some(
        (n) => n['@type'] === 'FAQPage'
      )
    ).toBe(true);
  });

  it('drops the Offer when any of price, currency or availability is missing', () => {
    const withOffer = (product: PageRecord['product']) =>
      buildPageSchema({
        pageType: 'prasadamDetail',
        canonical: 'https://namandarshan.com/prasadam/tirupati-balaji-laddu-prasadam',
        title: 'Tirupati Balaji Laddu Prasadam',
        product,
      })!['@graph'].find((n) => n['@type'] === 'Product') as
        | Record<string, unknown>
        | undefined;

    expect(withOffer({ enabled: false, name: 'Laddu' })).toBeUndefined();

    const noPrice = withOffer({ enabled: true, name: 'Laddu', showOffer: true });
    expect(noPrice).toBeDefined();
    expect(noPrice!.offers).toBeUndefined();

    const priced = withOffer({
      enabled: true,
      name: 'Laddu',
      showOffer: true,
      price: 500,
      priceCurrency: 'INR',
      availability: 'https://schema.org/InStock',
    });
    expect((priced!.offers as Record<string, unknown>).price).toBe('500');
  });

  it('never invents an author on an article', () => {
    const graph = buildPageSchema({
      pageType: 'article',
      canonical: 'https://namandarshan.com/blogs/holi-2026',
      title: 'Holi 2026',
    })!;
    const article = graph['@graph'].find((n) => n['@type'] === 'Article')!;
    expect(article.author).toBeUndefined();
    expect(article.datePublished).toBeUndefined();
  });
});
