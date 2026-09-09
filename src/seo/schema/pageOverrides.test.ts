// Verifies the exact records the detail pages publish through usePageSchema()
// produce the graph their registry row requires, once merged over the
// URL-derived defaults that RoutePageSchema supplies.

import { describe, expect, it } from 'vitest';

import { assertPageOutput } from './assertPageOutput';
import { buildPageSchema, type PageRecord } from './buildPageSchema';
import { breadcrumbsFor, classifyRoute } from './routeClassifier';

/** Mirrors what RoutePageSchema assembles: URL-derived defaults + published data. */
const merge = (path: string, published: Partial<PageRecord>): PageRecord => {
  const canonical = `https://namandarshan.com${path}`;
  return {
    pageType: classifyRoute(path),
    canonical,
    breadcrumbs: breadcrumbsFor(path, published.title),
    ...published,
  };
};

const typesIn = (record: PageRecord) => {
  const graph = buildPageSchema(record, { includeIdentity: false })!;
  return graph['@graph'].flatMap((n) =>
    Array.isArray(n['@type']) ? (n['@type'] as string[]) : [n['@type'] as string]
  );
};

const faqs = [{ question: 'Q', answer: 'A' }];

describe('records published by the detail pages', () => {
  it('puja detail yields pujaDetail + BreadcrumbList + Service + FAQPage', () => {
    const record = merge('/puja/shiv-rudrabhishek', {
      pageType: 'pujaDetail',
      title: 'Shiv Rudrabhishek',
      service: { name: 'Shiv Rudrabhishek', description: 'Puja assistance' },
      faqsVisible: true,
      faqs,
    });
    expect(typesIn(record)).toEqual(
      expect.arrayContaining(['pujaDetail', 'BreadcrumbList', 'Service', 'FAQPage'])
    );
    expect(() => assertPageOutput(record, buildPageSchema(record))).not.toThrow();
  });

  it('darshan assistance yields a Service naming the assistance itself', () => {
    const record = merge('/darshan/dwarkadhish-darshan-vipdarshan', {
      pageType: 'darshanAssistance',
      title: 'Dwarkadhish Darshan',
      service: { name: 'Dwarkadhish Darshan' },
      faqsVisible: true,
      faqs,
    });
    const graph = buildPageSchema(record)!;
    const service = graph['@graph'].find((n) => n['@type'] === 'Service')!;
    expect(service.name).toBe('Dwarkadhish Darshan');
    expect(() => assertPageOutput(record, graph)).not.toThrow();
  });

  it('temple guide yields FAQs but never a Service', () => {
    const record = merge('/temples/badrinath-temple', {
      pageType: 'templeGuide',
      title: 'Badrinath Temple',
      faqsVisible: true,
      faqs,
    });
    const types = typesIn(record);
    expect(types).toEqual(expect.arrayContaining(['templeGuide', 'BreadcrumbList', 'FAQPage']));
    expect(types).not.toContain('Service');
  });

  it('prasadam keeps Product off while no price is displayed', () => {
    const record = merge('/prasadam/ram-mandir-prasad-prasadam', {
      pageType: 'prasadamDetail',
      title: 'Ram Mandir Prasad',
      product: { enabled: false },
      faqsVisible: true,
      faqs,
    });
    const types = typesIn(record);
    expect(types).toEqual(expect.arrayContaining(['prasadamDetail', 'BreadcrumbList', 'FAQPage']));
    expect(types).not.toContain('Product');
    expect(types).not.toContain('Offer');
  });

  it('a page whose data has not loaded publishes nothing, so the URL graph stands', () => {
    const record = merge('/puja/shiv-rudrabhishek', {});
    const types = typesIn(record);
    expect(types).toEqual(expect.arrayContaining(['pujaDetail', 'BreadcrumbList']));
    expect(types).not.toContain('Service');
  });

  it('names the breadcrumb leaf after the page once its title has loaded', () => {
    const loaded = merge('/prasadam/ram-mandir-prasad-prasadam', {
      title: 'Ram Mandir Prasad',
    });
    const graph = buildPageSchema(loaded)!;
    const crumbs = graph['@graph'].find((n) => n['@type'] === 'BreadcrumbList')!;
    expect(
      (crumbs.itemListElement as { name: string }[]).map((c) => c.name)
    ).toEqual(['Home', 'Prasadam', 'Ram Mandir Prasad']);
  });
});
