// The shared route-layout schema call (section 6 of the implementation guide).
//
// Mounted once in App, so every React route emits a page graph derived from its
// own URL — page type and breadcrumb trail both come from the shared classifier
// that the edge renderer uses, so a route is described identically on both sides.
//
// Identity is deliberately excluded: index.html already ships the Organization +
// WebSite pair on every SPA response. The page nodes reference them by @id, which
// resolves across separate blocks on the same page, so nothing is duplicated and
// no fact can disagree with itself.
//
// A route with richer content (a service, an author, visible FAQs) passes it via
// `page`; those fields are merged over the URL-derived defaults.

import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';

import {
  buildPageSchema,
  serializeSchema,
  type PageRecord,
} from './buildPageSchema';
import { usePublishedPageSchema } from './PageSchemaContext';
import { breadcrumbsFor, classifyRoute, normalisePath } from './routeClassifier';
import { SITE } from './siteIdentity';

interface RoutePageSchemaProps {
  /** Route-specific overrides. Everything omitted is derived from the URL. */
  page?: Partial<PageRecord>;
  title?: string;
  description?: string;
}

/** Mirrors the canonical rule in SEO.tsx: absolute, no trailing slash except root. */
const canonicalFor = (pathname: string): string | null => {
  const path = normalisePath(pathname);
  // Numeric legacy slugs (e.g. /temples/50) are not canonical URLs of their own.
  if (/\/\d+$/.test(path)) return null;
  return `${SITE.url}${path === '/' ? '/' : path}`;
};

const RoutePageSchema = ({ page, title, description }: RoutePageSchemaProps) => {
  const { pathname } = useLocation();
  // Content published by the route itself once its data has loaded. Merged over
  // the URL-derived defaults so a detail page contributes its Service, FAQs or
  // Product without rendering a second graph.
  const published = usePublishedPageSchema(pathname);

  const canonical = canonicalFor(pathname);
  if (!canonical) return null;

  const path = normalisePath(pathname);
  const overrides = { ...published, ...page };
  const leafName = overrides.title || title;

  const record: PageRecord = {
    pageType: classifyRoute(path),
    canonical,
    title,
    description,
    breadcrumbs: breadcrumbsFor(path, leafName, SITE.url),
    ...overrides,
  };

  let json = '';
  try {
    json = serializeSchema(buildPageSchema(record, { includeIdentity: false }));
  } catch {
    // A route we cannot describe truthfully gets no schema, never a guess.
    return null;
  }
  if (!json) return null;

  return (
    <Helmet>
      <script id="page-jsonld" type="application/ld+json">
        {json}
      </script>
    </Helmet>
  );
};

export default RoutePageSchema;
