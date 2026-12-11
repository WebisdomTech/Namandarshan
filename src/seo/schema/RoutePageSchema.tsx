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

import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';

import {
  buildPageSchema,
  serializeSchema,
  type PageRecord,
} from './buildPageSchema';
import {
  MANUAL_SCHEMA_ATTR,
  MANUAL_SCHEMA_INVALID_META,
  MANUAL_SCHEMA_VALUE,
  manualSchemaId,
  parseManualSchema,
  type ManualSchema,
} from './manualSchema';
import { usePublishedPageSchema } from './PageSchemaContext';
import { breadcrumbsFor, classifyRoute, normalisePath } from './routeClassifier';
import { SITE } from './siteIdentity';

interface RoutePageSchemaProps {
  /** Route-specific overrides. Everything omitted is derived from the URL. */
  page?: Partial<PageRecord>;
  title?: string;
  description?: string;
}

type ServerManual = { path: string; schema: ManualSchema } | null;
let serverManual: ServerManual | undefined;

/**
 * Reads the manual JSON-LD the edge renderer put in <head> for the URL this
 * document was served at. Captured once, on the first render, before Helmet has
 * touched the head, so later renders see the same blocks.
 */
export const captureServerManualSchema = (doc: Document, pathname: string): ServerManual => {
  if (doc.querySelector(`meta[name="${MANUAL_SCHEMA_INVALID_META}"]`)) {
    return { path: normalisePath(pathname), schema: { status: 'invalid', error: 'server' } };
  }
  const nodes = Array.from(
    doc.head.querySelectorAll<HTMLScriptElement>(
      `script[type="application/ld+json"][${MANUAL_SCHEMA_ATTR}="${MANUAL_SCHEMA_VALUE}"]`
    )
  );
  if (!nodes.length) return null;
  return {
    path: normalisePath(pathname),
    schema: { status: 'valid', blocks: nodes.map((n) => n.textContent || '') },
  };
};

const serverManualSchemaFor = (path: string): ManualSchema => {
  if (serverManual === undefined) {
    serverManual =
      typeof document === 'undefined'
        ? null
        : captureServerManualSchema(document, window.location.pathname);
  }
  return serverManual && serverManual.path === path ? serverManual.schema : { status: 'none' };
};

/** Test hook: forget the captured server copy. */
export const resetServerManualSchemaCapture = (): void => {
  serverManual = undefined;
};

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

  // react-helmet-async (2.0.5) registers a <Helmet> in a page-global list during
  // render and only unregisters it on unmount. A render React throws away — every
  // hydration of the hand-written SSR markup is one (see src/main.tsx) — therefore
  // leaves its JSON-LD in <head> for the rest of the page's life: the stale partial
  // graph seen next to the real one in production. Rendering the Helmet only once
  // mounted means a discarded render never registers one. Until then the server's
  // JSON-LD stays in place untouched.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  const canonical = canonicalFor(pathname);
  if (!canonical) return null;

  const path = normalisePath(pathname);
  const overrides = { ...published, ...page };
  const leafName = overrides.title || title;

  let record: PageRecord = {
    pageType: classifyRoute(path),
    canonical,
    title,
    description,
    breadcrumbs: breadcrumbsFor(path, leafName, SITE.url),
  };

  // A record with Admin CMS JSON-LD ships that and nothing else. Until the route
  // has published its record, the copy the server already rendered for this URL
  // stands in, so no generated graph is ever emitted for a manual-schema page —
  // not even by a render React later discards during hydration.
  const manual =
    published && 'manualSchema' in published
      ? parseManualSchema(published.manualSchema)
      : serverManualSchemaFor(path);
  if (manual.status === 'valid') {
    return (
      <Helmet>
        {manual.blocks.map((json, i) => (
          <script
            key={manualSchemaId(i)}
            id={manualSchemaId(i)}
            type="application/ld+json"
            {...{ [MANUAL_SCHEMA_ATTR]: MANUAL_SCHEMA_VALUE }}
          >
            {json}
          </script>
        ))}
      </Helmet>
    );
  }
  if (manual.status === 'invalid') return null;

  const { manualSchema: _ignored, ...contentOverrides } = overrides;
  record = { ...record, ...contentOverrides };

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
