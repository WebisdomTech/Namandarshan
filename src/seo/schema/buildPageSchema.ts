// Central JSON-LD generator.
//
// One graph per indexable URL: the approved Organization + WebSite identity, plus
// only the page nodes the route's own content record supports. Conditional nodes
// (Offer, Product, FAQPage, ItemList) appear only when the backing facts are
// present AND flagged visible, so a node disappears by itself when the page stops
// showing the evidence for it.
//
// Pure and dependency-free on purpose: this module is imported by React pages and
// by the Vercel Edge middleware bundle, so it must not pull in either runtime.

import { SCHEMA_IDS, SITE } from './siteIdentity.js';

/* ------------------------------------------------------------------ types -- */

export type PageType =
  | 'homepage'
  | 'pujaHub'
  | 'pujaDetail'
  | 'darshanAssistance'
  | 'templeGuide'
  | 'prasadamDetail'
  | 'article'
  | 'panchang'
  | 'legal'
  | 'about'
  | 'contact'
  | 'generic'
  | 'redirect'
  | 'error';

export interface Crumb {
  name: string;
  url: string;
}

export interface FaqEntry {
  question: string;
  answer: string;
}

export interface ListEntry {
  name: string;
  url: string;
}

export interface ServiceRecord {
  name: string;
  description?: string;
  serviceType?: string;
  areaServed?: unknown;
  availableChannel?: unknown;
  termsUrl?: string;
  /** Offer is emitted only when this is true AND price/currency/availability are all set. */
  showOffer?: boolean;
  price?: number | string;
  priceCurrency?: string;
  availability?: string;
}

export interface ProductRecord {
  /** Product is emitted only when this is true. Default off. */
  enabled?: boolean;
  name?: string;
  description?: string;
  images?: string[];
  sku?: string;
  showOffer?: boolean;
  price?: number | string;
  priceCurrency?: string;
  availability?: string;
}

export interface PersonRecord {
  type?: 'Person' | 'Organization';
  name: string;
  url?: string;
}

export interface PageRecord {
  pageType: PageType;
  canonical?: string;
  statusCode?: number;

  title?: string;
  description?: string;
  image?: string;
  about?: unknown;

  datePublished?: string;
  dateModified?: string;

  breadcrumbs?: Crumb[];
  searchEnabled?: boolean;

  service?: ServiceRecord;
  product?: ProductRecord;

  author?: PersonRecord;
  reviewer?: PersonRecord;
  citations?: string[];

  /** ItemList is emitted only when the items are actually rendered and linked. */
  itemsVisible?: boolean;
  items?: ListEntry[];

  /** FAQPage is emitted only when the same Q&A text is rendered on the page. */
  faqsVisible?: boolean;
  faqs?: FaqEntry[];
}

export interface SchemaGraph {
  '@context': string;
  '@graph': Record<string, unknown>[];
}

/* -------------------------------------------------------------- utilities -- */

/**
 * Normalises to the exact form used in the sitemaps: absolute, no hash, no query,
 * and no trailing slash except on the site root.
 */
export const cleanUrl = (url?: string): string | undefined => {
  if (!url) return undefined;
  let parsed: URL;
  try {
    parsed = new URL(url, SITE.url);
  } catch {
    return undefined;
  }
  parsed.hash = '';
  parsed.search = '';
  const path = parsed.pathname === '/' ? '/' : parsed.pathname.replace(/\/+$/, '');
  return `${parsed.origin}${path}`;
};

const isBlank = (item: unknown): boolean =>
  item === undefined ||
  item === null ||
  item === '' ||
  (Array.isArray(item) && item.length === 0);

/** Recursively drops undefined/null/empty members so no hollow node reaches output. */
export const removeEmpty = <T>(value: T): T | undefined => {
  if (Array.isArray(value)) {
    const cleaned = value.map(removeEmpty).filter((item) => !isBlank(item));
    return (cleaned.length ? cleaned : undefined) as T | undefined;
  }

  if (value && typeof value === 'object') {
    const cleaned = Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .map(([key, item]) => [key, removeEmpty(item)])
        .filter(([, item]) => !isBlank(item))
    );
    return (Object.keys(cleaned).length ? cleaned : undefined) as T | undefined;
  }

  return value;
};

type Node = Record<string, unknown> | undefined;

/* ------------------------------------------------------------------ nodes -- */

export const organizationNode = (): Node =>
  removeEmpty({
    '@type': 'Organization',
    '@id': SCHEMA_IDS.organization,
    name: SITE.name,
    legalName: SITE.legalName,
    url: `${SITE.url}/`,
    logo: SITE.logo ? { '@type': 'ImageObject', url: SITE.logo } : undefined,
    telephone: SITE.telephone,
    email: SITE.email,
    contactPoint: SITE.telephone
      ? {
          '@type': 'ContactPoint',
          telephone: SITE.telephone,
          email: SITE.email,
          contactType: 'customer service',
          areaServed: SITE.areaServed,
          availableLanguage: SITE.availableLanguage,
        }
      : undefined,
    sameAs: SITE.sameAs,
  });

export const websiteNode = (searchEnabled = false): Node =>
  removeEmpty({
    '@type': 'WebSite',
    '@id': SCHEMA_IDS.website,
    url: `${SITE.url}/`,
    name: SITE.name,
    publisher: { '@id': SCHEMA_IDS.organization },
    potentialAction: searchEnabled
      ? {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: `${SITE.url}/search?q={search_term_string}`,
          },
          'query-input': 'required name=search_term_string',
        }
      : undefined,
  });

const breadcrumbNode = (canonical: string, breadcrumbs: Crumb[] = []): Node => {
  if (!breadcrumbs.length) return undefined;
  return {
    '@type': 'BreadcrumbList',
    '@id': `${canonical}#breadcrumb`,
    itemListElement: breadcrumbs.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: cleanUrl(item.url),
    })),
  };
};

const baseWebPage = (
  page: PageRecord,
  canonical: string,
  typeOverride?: string
): Node =>
  removeEmpty({
    '@type': typeOverride || 'WebPage',
    '@id': `${canonical}#webpage`,
    url: canonical,
    name: page.title,
    description: page.description,
    isPartOf: { '@id': SCHEMA_IDS.website },
    about: page.about,
    primaryImageOfPage: page.image
      ? { '@type': 'ImageObject', url: cleanUrl(page.image) }
      : undefined,
    breadcrumb: page.breadcrumbs?.length ? { '@id': `${canonical}#breadcrumb` } : undefined,
    datePublished: page.datePublished,
    dateModified: page.dateModified,
  });

const collectionPage = (page: PageRecord, canonical: string): Node => {
  const base = baseWebPage(page, canonical);
  if (!base) return undefined;
  return { ...base, '@type': 'CollectionPage' };
};

const offerFrom = (
  source: ServiceRecord | ProductRecord,
  canonical: string,
  extra: Record<string, unknown> = {}
): Node => {
  if (!source.showOffer) return undefined;
  if (source.price === undefined || !source.priceCurrency || !source.availability) {
    return undefined;
  }
  return {
    '@type': 'Offer',
    url: canonical,
    price: String(source.price),
    priceCurrency: source.priceCurrency,
    availability: source.availability,
    ...extra,
  };
};

const serviceNode = (page: PageRecord, canonical: string): Node => {
  const service = page.service;
  if (!service?.name) return undefined;
  return removeEmpty({
    '@type': 'Service',
    '@id': `${canonical}#service`,
    name: service.name,
    description: service.description,
    url: canonical,
    provider: { '@id': SCHEMA_IDS.organization },
    serviceType: service.serviceType,
    areaServed: service.areaServed,
    availableChannel: service.availableChannel,
    termsOfService: cleanUrl(service.termsUrl),
    offers: offerFrom(service, canonical),
  });
};

const productNode = (page: PageRecord, canonical: string): Node => {
  const product = page.product;
  if (!product?.enabled || !product.name) return undefined;
  return removeEmpty({
    '@type': 'Product',
    '@id': `${canonical}#product`,
    name: product.name,
    description: product.description,
    image: product.images?.map((src) => cleanUrl(src)),
    brand: { '@id': SCHEMA_IDS.organization },
    sku: product.sku,
    offers: offerFrom(product, canonical, {
      itemCondition: 'https://schema.org/NewCondition',
    }),
  });
};

const personNode = (person: PersonRecord | undefined, suffix?: string): Node => {
  if (!person?.name) return undefined;
  const url = cleanUrl(person.url);
  return removeEmpty({
    '@type': person.type || 'Person',
    '@id': url && suffix ? `${url}#${suffix}` : undefined,
    name: person.name,
    url,
  });
};

const articleNode = (page: PageRecord, canonical: string): Node =>
  removeEmpty({
    '@type': 'Article',
    '@id': `${canonical}#article`,
    url: canonical,
    headline: page.title,
    description: page.description,
    image: page.image ? [cleanUrl(page.image)] : undefined,
    datePublished: page.datePublished,
    dateModified: page.dateModified,
    mainEntityOfPage: { '@id': `${canonical}#webpage` },
    author: personNode(page.author, 'author'),
    reviewedBy: personNode(page.reviewer),
    publisher: { '@id': SCHEMA_IDS.organization },
    citation: page.citations,
  });

const itemListNode = (page: PageRecord, canonical: string): Node => {
  if (!page.itemsVisible || !page.items?.length) return undefined;
  return {
    '@type': 'ItemList',
    '@id': `${canonical}#itemlist`,
    numberOfItems: page.items.length,
    itemListElement: page.items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      url: cleanUrl(item.url),
    })),
  };
};

const faqNode = (page: PageRecord, canonical: string): Node => {
  if (!page.faqsVisible || !page.faqs?.length) return undefined;
  return {
    '@type': 'FAQPage',
    '@id': `${canonical}#faq`,
    mainEntity: page.faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: { '@type': 'Answer', text: faq.answer },
    })),
  };
};

/* ---------------------------------------------------------------- builders -- */

/** The identity pair carried by every indexable page. */
export const siteIdentityGraph = (searchEnabled = false): SchemaGraph => ({
  '@context': 'https://schema.org',
  '@graph': [organizationNode(), websiteNode(searchEnabled)].filter(Boolean) as Record<
    string,
    unknown
  >[],
});

const NON_INDEXABLE_STATUS = [301, 302, 404, 410];

/**
 * Returns the complete graph for one route, or null when the response must carry
 * no structured data at all (redirects and error pages).
 */
export interface BuildOptions {
  /**
   * Set false when the surrounding document already ships the Organization +
   * WebSite pair (the SPA shell does, from index.html). The page nodes still
   * reference them by @id, which resolves across separate blocks on one page.
   */
  includeIdentity?: boolean;
}

export function buildPageSchema(
  page: PageRecord,
  { includeIdentity = true }: BuildOptions = {}
): SchemaGraph | null {
  if (page.pageType === 'redirect' || page.pageType === 'error') return null;
  if (page.statusCode !== undefined && NON_INDEXABLE_STATUS.includes(page.statusCode)) {
    return null;
  }

  const canonical = cleanUrl(page.canonical);
  if (!canonical) throw new Error('Indexable page is missing a canonical URL');

  const graph: Node[] = includeIdentity
    ? [organizationNode(), websiteNode(page.searchEnabled)]
    : [];
  const crumbs = () => breadcrumbNode(canonical, page.breadcrumbs);

  switch (page.pageType) {
    case 'homepage':
      graph.push(baseWebPage(page, canonical), itemListNode(page, canonical));
      break;

    case 'pujaHub':
      graph.push(collectionPage(page, canonical), crumbs(), itemListNode(page, canonical));
      break;

    case 'pujaDetail':
      graph.push(
        baseWebPage(page, canonical, 'pujaDetail'),
        crumbs(),
        serviceNode(page, canonical),
        faqNode(page, canonical)
      );
      break;

    case 'darshanAssistance':
      graph.push(
        baseWebPage(page, canonical, 'darshanAssistance'),
        crumbs(),
        serviceNode(page, canonical),
        faqNode(page, canonical)
      );
      break;

    case 'templeGuide':
      graph.push(baseWebPage(page, canonical, 'templeGuide'), crumbs(), faqNode(page, canonical));
      break;

    case 'prasadamDetail':
      graph.push(
        baseWebPage(page, canonical, 'prasadamDetail'),
        crumbs(),
        productNode(page, canonical),
        faqNode(page, canonical)
      );
      break;

    case 'article':
      graph.push(
        baseWebPage(page, canonical, 'article'),
        crumbs(),
        articleNode(page, canonical),
        faqNode(page, canonical)
      );
      break;

    case 'about':
      graph.push(baseWebPage(page, canonical, 'AboutPage'), crumbs());
      break;

    case 'contact':
      graph.push(baseWebPage(page, canonical, 'ContactPage'), crumbs());
      break;

    case 'panchang':
      graph.push(baseWebPage(page, canonical, 'panchang'), crumbs());
      break;

    case 'legal':
    case 'generic':
    default:
      graph.push(baseWebPage(page, canonical), crumbs());
      break;
  }

  const nodes = graph.filter(Boolean) as Record<string, unknown>[];

  // A WebPage may only point at a BreadcrumbList that is actually in the graph.
  // The homepage is the case that bites: it carries no trail, so a caller that
  // passes a lone "Home" crumb would otherwise leave `breadcrumb` referencing an
  // @id that resolves to nothing.
  const hasBreadcrumbList = nodes.some((n) => n['@type'] === 'BreadcrumbList');
  if (!hasBreadcrumbList) {
    for (const node of nodes) delete node.breadcrumb;
  }

  return { '@context': 'https://schema.org', '@graph': nodes };
}

/** Serialises a graph for embedding in HTML, neutralising any `<` in the data. */
export const serializeSchema = (schema: SchemaGraph | null): string =>
  schema ? JSON.stringify(schema).replace(/</g, '\\u003c') : '';

/**
 * Ready-to-inject <script> block. Returns '' when the route must carry no schema,
 * so callers can concatenate the result unconditionally.
 */
export const pageSchemaScript = (page: PageRecord): string => {
  const json = serializeSchema(buildPageSchema(page));
  return json ? `<script id="page-jsonld" type="application/ld+json">${json}</script>` : '';
};
