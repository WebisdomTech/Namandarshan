// Turns a server-rendered route's DocumentHead into the content record the schema
// generator consumes.
//
// The default record is derived entirely from facts the page already renders — its
// canonical, title, description and social image — plus the breadcrumb trail implied
// by the URL. That gives every server-rendered route a correct WebPage and
// BreadcrumbList with no per-renderer work.
//
// A renderer that has richer data (a service, an author, visible FAQs) passes it as
// `head.page`, and those fields are merged over the derived defaults. Nothing is
// invented: a renderer that supplies nothing simply produces a smaller graph.

import type { DocumentHead } from './shell.js';
import {
  buildPageSchema,
  serializeSchema,
  type PageRecord,
} from '../src/seo/schema/buildPageSchema.js';
import {
  breadcrumbsFor,
  classifyRoute,
  normalisePath,
} from '../src/seo/schema/routeClassifier.js';

const SITE_ORIGIN = 'https://namandarshan.com';

/** Pulls the path out of a canonical URL without needing the request object. */
export const pathFromCanonical = (canonical: string): string => {
  if (!canonical) return '/';
  try {
    return normalisePath(new URL(canonical, SITE_ORIGIN).pathname);
  } catch {
    return '/';
  }
};

/**
 * `robots` carrying noindex means the route is not an indexable page, so it gets
 * no structured data at all.
 */
const isIndexable = (head: DocumentHead): boolean =>
  !head.robots || !/noindex/i.test(head.robots);

export function buildRecordForHead(head: DocumentHead): PageRecord | null {
  if (!head.canonical || !isIndexable(head)) return null;

  const path = pathFromCanonical(head.canonical);
  const overrides = head.page || {};

  // The leaf crumb reads better as the page's own name than as its slug.
  const leafName = overrides.title || head.title;

  const derived: PageRecord = {
    pageType: overrides.pageType || classifyRoute(path),
    canonical: head.canonical,
    title: head.title,
    description: head.description,
    image: head.image,
    breadcrumbs: breadcrumbsFor(path, leafName, SITE_ORIGIN),
  };

  return { ...derived, ...overrides };
}

/** The single JSON-LD block a server-rendered route ships, or '' when it ships none. */
export function pageSchemaFor(head: DocumentHead): string {
  const record = buildRecordForHead(head);
  if (!record) return '';

  const json = serializeSchema(buildPageSchema(record));
  return json ? `<script type="application/ld+json">${json}</script>` : '';
}
