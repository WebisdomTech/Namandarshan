// Asserts the approved schema registry (section 2 of the implementation guide)
// row by row, against the actual server-rendered document.

import { describe, expect, it } from 'vitest';

import { renderDocument, type DocumentHead } from '../../../ssr/shell';
import { buildRecordForHead } from '../../../ssr/pageRecord';
import { buildPageSchema } from './buildPageSchema';
import { classifyRoute, breadcrumbsFor } from './routeClassifier';
import { SCHEMA_IDS } from './siteIdentity';

const headFor = (canonical: string, extra: Partial<DocumentHead> = {}): DocumentHead => ({
  title: 'Test Page',
  description: 'Test description',
  canonical,
  ...extra,
});

const graphFor = (canonical: string, extra: Partial<DocumentHead> = {}) => {
  const record = buildRecordForHead(headFor(canonical, extra));
  expect(record, `no record built for ${canonical}`).toBeTruthy();
  return buildPageSchema(record!)!;
};

const typesIn = (graph: ReturnType<typeof buildPageSchema>) =>
  (graph!['@graph'] as Record<string, unknown>[]).flatMap((n) =>
    Array.isArray(n['@type']) ? (n['@type'] as string[]) : [n['@type'] as string]
  );

const blockCount = (html: string) =>
  (html.match(/<script type="application\/ld\+json">/g) || []).length;

/* ------------------------------------------------------------- every page -- */

describe('registry: all indexable pages', () => {
  const routes = [
    'https://namandarshan.com/temples/badrinath-temple',
    'https://namandarshan.com/puja/sunderkand-path-puja',
    'https://namandarshan.com/blogs/holi-2026',
    'https://namandarshan.com/privacy-policy',
    'https://namandarshan.com/aaj-ki-tithi',
  ];

  it.each(routes)('%s ships exactly one JSON-LD graph', (canonical) => {
    expect(blockCount(renderDocument({ head: headFor(canonical), body: '' }))).toBe(1);
  });

  it.each(routes)('%s reuses the global identity @ids', (canonical) => {
    const graph = graphFor(canonical);
    expect(graph['@graph'][0]['@id']).toBe(SCHEMA_IDS.organization);
    expect(graph['@graph'][1]['@id']).toBe(SCHEMA_IDS.website);
  });

  it.each(routes)('%s self-canonicalises every owner node', (canonical) => {
    const graph = graphFor(canonical);
    const webpage = graph['@graph'].find(
      (n) => typeof n['@id'] === 'string' && (n['@id'] as string).endsWith('#webpage')
    )!;
    expect(webpage['@id']).toBe(`${canonical}#webpage`);
    expect(webpage.url).toBe(canonical);
  });
});

/* -------------------------------------------------------------- row types -- */

describe('registry: page graph per row', () => {
  it('homepage — WebPage, and ItemList only when items are visible', () => {
    expect(classifyRoute('/')).toBe('homepage');
    expect(typesIn(graphFor('https://namandarshan.com/'))).toContain('WebPage');
    expect(typesIn(graphFor('https://namandarshan.com/'))).not.toContain('ItemList');

    const withItems = buildPageSchema({
      pageType: 'homepage',
      canonical: 'https://namandarshan.com/',
      title: 'Home',
      itemsVisible: true,
      items: [{ name: 'Temples', url: 'https://namandarshan.com/temples' }],
    })!;
    expect(typesIn(withItems)).toContain('ItemList');
  });

  it('puja hub — CollectionPage + BreadcrumbList', () => {
    expect(classifyRoute('/puja')).toBe('pujaHub');
    const types = typesIn(graphFor('https://namandarshan.com/puja'));
    expect(types).toContain('CollectionPage');
    expect(types).toContain('BreadcrumbList');
  });

  it('puja detail — pujaDetail + BreadcrumbList + Service', () => {
    expect(classifyRoute('/puja/sunderkand-path-puja')).toBe('pujaDetail');
    const graph = graphFor('https://namandarshan.com/puja/sunderkand-path-puja', {
      page: { service: { name: 'Sunderkand Path Assistance' } },
    });
    const types = typesIn(graph);
    expect(types).toEqual(expect.arrayContaining(['pujaDetail', 'BreadcrumbList', 'Service']));
  });

  it('temple guide — templeGuide + BreadcrumbList, and never a Service', () => {
    expect(classifyRoute('/temples/badrinath-temple')).toBe('templeGuide');
    const graph = graphFor('https://namandarshan.com/temples/badrinath-temple', {
      // Even if a renderer wrongly supplies one, the guide row must not carry it.
      page: { service: { name: 'Should not appear' } },
    });
    const types = typesIn(graph);
    expect(types).toEqual(expect.arrayContaining(['templeGuide', 'BreadcrumbList']));
    expect(types).not.toContain('Service');
  });

  it('darshan assistance — darshanAssistance + BreadcrumbList + Service', () => {
    expect(classifyRoute('/darshan/dwarkadhish-darshan-vipdarshan')).toBe('darshanAssistance');
    const types = typesIn(
      graphFor('https://namandarshan.com/darshan/dwarkadhish-darshan-vipdarshan', {
        page: { service: { name: 'Dwarkadhish Temple Visit Assistance' } },
      })
    );
    expect(types).toEqual(expect.arrayContaining(['darshanAssistance', 'BreadcrumbList', 'Service']));
  });

  it('prasadam detail — prasadamDetail + BreadcrumbList, Product only when enabled', () => {
    expect(classifyRoute('/prasadam/tirupati-balaji-laddu-prasadam')).toBe('prasadamDetail');
    const canonical = 'https://namandarshan.com/prasadam/tirupati-balaji-laddu-prasadam';

    expect(typesIn(graphFor(canonical))).not.toContain('Product');
    expect(
      typesIn(graphFor(canonical, { page: { product: { enabled: true, name: 'Laddu' } } }))
    ).toContain('Product');
  });

  it('article — Article + BreadcrumbList', () => {
    expect(classifyRoute('/blogs/holi-2026')).toBe('article');
    const types = typesIn(graphFor('https://namandarshan.com/blogs/holi-2026'));
    expect(types).toEqual(expect.arrayContaining(['WebPage', 'BreadcrumbList', 'Article']));
  });

  it('daily panchang — panchang + BreadcrumbList', () => {
    expect(classifyRoute('/aaj-ki-tithi')).toBe('panchang');
    const types = typesIn(graphFor('https://namandarshan.com/aaj-ki-tithi'));
    expect(types).toEqual(expect.arrayContaining(['panchang', 'BreadcrumbList']));
  });

  it('legal / about / contact carry the matching page type', () => {
    expect(typesIn(graphFor('https://namandarshan.com/privacy-policy'))).toContain('WebPage');
    expect(typesIn(graphFor('https://namandarshan.com/about-us'))).toContain('AboutPage');
    expect(typesIn(graphFor('https://namandarshan.com/contact'))).toContain('ContactPage');
  });

  it('error and redirect responses carry no graph at all', () => {
    expect(buildPageSchema({ pageType: 'error', statusCode: 404 })).toBeNull();
    expect(buildPageSchema({ pageType: 'redirect', statusCode: 301 })).toBeNull();
  });

  it('noindex routes get no structured data', () => {
    const record = buildRecordForHead(
      headFor('https://namandarshan.com/some-page', { robots: 'noindex, nofollow' })
    );
    expect(record).toBeNull();
  });
});

/* ------------------------------------------------------------ breadcrumbs -- */

describe('breadcrumbs follow the URL hierarchy', () => {
  it('builds a full trail with the page name as the leaf', () => {
    const crumbs = breadcrumbsFor('/temples/badrinath-temple', 'Badrinath Temple Guide');
    expect(crumbs).toEqual([
      { name: 'Home', url: 'https://namandarshan.com/' },
      { name: 'Temples', url: 'https://namandarshan.com/temples' },
      {
        name: 'Badrinath Temple Guide',
        url: 'https://namandarshan.com/temples/badrinath-temple',
      },
    ]);
  });

  it('gives the homepage no trail', () => {
    expect(breadcrumbsFor('/')).toEqual([]);
  });

  it('handles nested listings', () => {
    const crumbs = breadcrumbsFor('/yatra/dharamshalas');
    expect(crumbs.map((c) => c.name)).toEqual(['Home', 'Yatra Packages', 'Dharamshalas']);
  });

  it('points every crumb at a real, canonical-form URL', () => {
    for (const crumb of breadcrumbsFor('/kanwar-yatra-2026/stays/haridwar', 'Haridwar')) {
      expect(crumb.url).toMatch(/^https:\/\/namandarshan\.com(\/|\/[^?#]*[^/])$/);
    }
  });
});
