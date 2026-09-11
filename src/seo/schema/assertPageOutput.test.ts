import { describe, expect, it } from 'vitest';

import { assertPageOutput } from './assertPageOutput';
import { buildPageSchema, type PageRecord } from './buildPageSchema';

const build = (page: PageRecord) => buildPageSchema(page);

const templeGuide: PageRecord = {
  pageType: 'templeGuide',
  canonical: 'https://namandarshan.com/temples/badrinath-temple',
  title: 'Badrinath Temple Guide',
};

describe('assertPageOutput', () => {
  it('passes a well-formed page', () => {
    expect(() =>
      assertPageOutput(templeGuide, build(templeGuide), { h1: 'Badrinath Temple' })
    ).not.toThrow();
  });

  it('requires a canonical, a title and a schema', () => {
    expect(() => assertPageOutput({ pageType: 'generic' }, null)).toThrow(/canonical/i);
    expect(() =>
      assertPageOutput({ ...templeGuide, title: undefined }, build(templeGuide))
    ).toThrow(/title/i);
    expect(() => assertPageOutput(templeGuide, null)).toThrow(/Missing page schema/);
  });

  it('rejects an empty H1 when one was read back', () => {
    expect(() => assertPageOutput(templeGuide, build(templeGuide), { h1: '' })).toThrow(/H1/);
  });

  it('rejects a graph carrying a different page as its owner', () => {
    const wrong = build({
      ...templeGuide,
      canonical: 'https://namandarshan.com/temples/kedarnath-temple',
    });
    expect(() => assertPageOutput(templeGuide, wrong)).toThrow(/canonical/i);
  });

  it('rejects VIP schema anywhere but a darshan assistance page', () => {
    const graph = build(templeGuide)!;
    graph['@graph'].push({ '@type': 'Thing', name: 'VIP Temple Darshan Booking' });
    expect(() => assertPageOutput(templeGuide, graph)).toThrow(/VIP/);
  });

  it('rejects Service on a page type the registry does not allow it on', () => {
    const graph = build(templeGuide)!;
    graph['@graph'].push({ '@type': 'Service', name: 'Anything' });
    expect(() => assertPageOutput(templeGuide, graph)).toThrow(/not permitted/);
  });

  it('rejects a Service whose name disagrees with the page record', () => {
    const page: PageRecord = {
      pageType: 'pujaDetail',
      canonical: 'https://namandarshan.com/puja/sunderkand-path-puja',
      title: 'Sunderkand Path',
      service: { name: 'Sunderkand Path Assistance' },
    };
    const graph = build(page)!;
    const service = graph['@graph'].find((n) => n['@type'] === 'Service')!;
    service.name = 'Something else entirely';
    expect(() => assertPageOutput(page, graph)).toThrow(/entity mismatch/);
  });

  it('rejects FAQ, ItemList or Product without their backing evidence', () => {
    const withFaq = build(templeGuide)!;
    withFaq['@graph'].push({ '@type': 'FAQPage', mainEntity: [] });
    expect(() => assertPageOutput(templeGuide, withFaq)).toThrow(/FAQ/);

    const withList = build(templeGuide)!;
    withList['@graph'].push({ '@type': 'ItemList', itemListElement: [] });
    expect(() => assertPageOutput(templeGuide, withList)).toThrow(/ItemList/);

    const withProduct = build(templeGuide)!;
    withProduct['@graph'].push({ '@type': 'Product', name: 'Laddu' });
    expect(() => assertPageOutput(templeGuide, withProduct)).toThrow(/Product/);
  });

  it('rejects an Offer missing price, currency or availability', () => {
    const page: PageRecord = {
      pageType: 'prasadamDetail',
      canonical: 'https://namandarshan.com/prasadam/tirupati-balaji-laddu-prasadam',
      title: 'Tirupati Balaji Laddu',
      product: { enabled: true, name: 'Laddu' },
    };
    const graph = build(page)!;
    const product = graph['@graph'].find((n) => n['@type'] === 'Product')!;
    product.offers = { '@type': 'Offer', price: '500' };
    expect(() => assertPageOutput(page, graph)).toThrow(/price, currency or availability/);
  });

  it('rejects any rating or review, none of which the site can evidence', () => {
    const graph = build(templeGuide)!;
    graph['@graph'].push({ '@type': 'AggregateRating', ratingValue: '4.9' });
    expect(() => assertPageOutput(templeGuide, graph)).toThrow(/rating or review/);
  });

  it('catches a breadcrumb @id that resolves to nothing', () => {
    const graph = build(templeGuide)!;
    const webpage = graph['@graph'].find(
      (n) => typeof n['@id'] === 'string' && (n['@id'] as string).endsWith('#webpage')
    )!;
    webpage.breadcrumb = { '@id': `${templeGuide.canonical}#breadcrumb` };
    graph['@graph'] = graph['@graph'].filter((n) => n['@type'] !== 'BreadcrumbList');
    expect(() => assertPageOutput(templeGuide, graph)).toThrow(/Dangling @id/);
  });

  it('demands that error and redirect responses carry no schema', () => {
    const err: PageRecord = { pageType: 'error', statusCode: 404 };
    expect(() => assertPageOutput(err, null)).not.toThrow();
    expect(() => assertPageOutput(err, build(templeGuide))).toThrow(/must be absent/);
  });
});
