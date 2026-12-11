// Lets a route contribute its own content to the one page graph.
//
// <RoutePageSchema> is mounted once in App and derives a record from the URL.
// A detail page that has loaded real data (a service, visible FAQs, an author)
// publishes it here, and the single mounted component merges it over the derived
// defaults. Nothing renders a second <script>, so the "one graph per URL" rule
// holds no matter how many pages opt in.
//
// Overrides are keyed by pathname: a stale record from the previous route can
// never leak onto the next one.

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useLocation } from 'react-router-dom';

import type { PageRecord } from './buildPageSchema';
import { normalisePath } from './routeClassifier';

/**
 * What a route publishes: content for the generated graph, plus — for records
 * with an Admin CMS `structuredData` field — that raw value as `manualSchema`.
 * A valid manual schema replaces the generated graph (see manualSchema.ts).
 */
export type PublishedPage = Partial<PageRecord> & { manualSchema?: unknown };

interface Entry {
  path: string;
  page: PublishedPage;
}

interface ContextValue {
  entry: Entry | null;
  publish: (entry: Entry | null) => void;
}

const PageSchemaContext = createContext<ContextValue>({
  entry: null,
  publish: () => undefined,
});

export const PageSchemaProvider = ({ children }: { children: ReactNode }) => {
  const [entry, setEntry] = useState<Entry | null>(null);
  const publish = useCallback((next: Entry | null) => setEntry(next), []);
  const value = useMemo(() => ({ entry, publish }), [entry, publish]);

  return <PageSchemaContext.Provider value={value}>{children}</PageSchemaContext.Provider>;
};

/** Read the override for the current path, ignoring anything left by another route. */
export const usePublishedPageSchema = (pathname: string): PublishedPage | null => {
  const { entry } = useContext(PageSchemaContext);
  if (!entry) return null;
  return entry.path === normalisePath(pathname) ? entry.page : null;
};

/**
 * Publish route-specific schema content for the current page.
 *
 * Pass `null` (or nothing) while the data is still loading — a partially loaded
 * page contributes nothing rather than a half-true record.
 *
 * The record is compared by value, so callers can pass a fresh object literal on
 * every render without causing an update loop.
 */
export const usePageSchema = (page: PublishedPage | null | undefined): void => {
  const { publish } = useContext(PageSchemaContext);
  const { pathname } = useLocation();

  const serialised = page ? JSON.stringify(page) : '';

  useEffect(() => {
    if (!serialised) return;
    publish({ path: normalisePath(pathname), page: JSON.parse(serialised) });
    return () => publish(null);
  }, [serialised, pathname, publish]);
};

export default PageSchemaContext;
