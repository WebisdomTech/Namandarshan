// Build-time schema and entity assertions (section 10 of the implementation guide).
//
// These run over generated output, not over source, so they catch a page whose
// schema drifted from what it actually renders — the failure mode the whole
// exercise exists to prevent. Throwing here fails the build rather than shipping
// a page that misdescribes itself.

import type { PageRecord, SchemaGraph } from './buildPageSchema';
import { cleanUrl } from './buildPageSchema';

/** What the page actually rendered, as read back from the generated HTML. */
export interface RenderedPage {
  title?: string;
  h1?: string;
  canonical?: string;
}

const typesOf = (node: Record<string, unknown>): string[] =>
  Array.isArray(node['@type']) ? (node['@type'] as string[]) : [node['@type'] as string];

const findNode = (schema: SchemaGraph, type: string) =>
  schema['@graph'].find((node) => typesOf(node).includes(type));

/**
 * Throws on the first violation. `rendered` carries what the built page really
 * contains; omit a field only when the caller genuinely cannot read it back.
 */
export function assertPageOutput(
  page: PageRecord,
  schema: SchemaGraph | null,
  rendered: RenderedPage = {}
): void {
  const where = page.canonical || '(unknown URL)';

  // Non-indexable responses must carry nothing at all.
  if (page.pageType === 'error' || page.pageType === 'redirect') {
    if (schema) throw new Error(`Schema must be absent on a ${page.pageType} response: ${where}`);
    return;
  }

  if (!page.canonical) throw new Error(`Missing canonical: ${where}`);
  if (!page.title && !rendered.title) throw new Error(`Missing page title: ${where}`);
  if (rendered.h1 !== undefined && !rendered.h1) throw new Error(`Missing page H1: ${where}`);
  if (!schema) throw new Error(`Missing page schema: ${where}`);

  const canonical = cleanUrl(page.canonical);
  if (!canonical) throw new Error(`Canonical is not a valid URL: ${where}`);

  const serialized = JSON.stringify(schema);
  if (!serialized.includes(canonical)) {
    throw new Error(`Schema does not reference its own canonical: ${canonical}`);
  }

  // A page must never carry another page's canonical as its owner node.
  const webpage = schema['@graph'].find((n) => typeof n['@id'] === 'string' && (n['@id'] as string).endsWith('#webpage'));
  if (webpage && webpage['@id'] !== `${canonical}#webpage`) {
    throw new Error(`WebPage @id does not match the canonical on ${canonical}`);
  }

  // The VIP assistance claim belongs only on genuine assistance routes.
  if (
    page.pageType !== 'darshanAssistance' &&
    /VIP Temple Darshan|Naman VIP Darshan/i.test(serialized)
  ) {
    throw new Error(`Unrelated VIP schema found on ${canonical}`);
  }

  // Service is permitted only where the registry allows it, and must name the
  // same service the page's own record does.
  const service = findNode(schema, 'Service');
  if (service) {
    const allowed = page.pageType === 'pujaDetail' || page.pageType === 'darshanAssistance';
    if (!allowed) {
      throw new Error(`Service schema is not permitted on a ${page.pageType} page: ${canonical}`);
    }
    if (service.name !== page.service?.name) {
      throw new Error(`Service entity mismatch on ${canonical}`);
    }
  }

  // Conditional nodes may only appear with the evidence that backs them.
  if (findNode(schema, 'FAQPage') && !page.faqsVisible) {
    throw new Error(`FAQ schema without visibly rendered FAQs on ${canonical}`);
  }
  if (findNode(schema, 'ItemList') && !page.itemsVisible) {
    throw new Error(`ItemList schema without visibly linked items on ${canonical}`);
  }

  const product = findNode(schema, 'Product');
  if (product) {
    if (!page.product?.enabled) {
      throw new Error(`Product schema on a page with Product disabled: ${canonical}`);
    }
    const offer = product.offers as Record<string, unknown> | undefined;
    if (offer && (!offer.price || !offer.priceCurrency || !offer.availability)) {
      throw new Error(`Offer is missing price, currency or availability on ${canonical}`);
    }
  }

  // Nothing about a rating or review may be asserted without visible evidence,
  // and nothing in this codebase currently supplies any.
  if (/"@type":\s*"(AggregateRating|Review)"/.test(serialized)) {
    throw new Error(`Unsupported rating or review schema on ${canonical}`);
  }

  // Every node id must resolve inside this graph.
  const ids = new Set(
    schema['@graph'].map((n) => n['@id']).filter((id): id is string => typeof id === 'string')
  );
  const localRefs = serialized.match(/"@id":"([^"]*#[a-z]+)"/g) || [];
  for (const ref of localRefs) {
    const id = ref.slice('"@id":"'.length, -1);
    if (id.startsWith(canonical) && !ids.has(id)) {
      throw new Error(`Dangling @id reference ${id} on ${canonical}`);
    }
  }
}
