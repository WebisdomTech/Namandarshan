// Request-path normalisation, shared by the edge middleware and the local SSR
// harness so both resolve a URL the same way.
//
// The rule deliberately mirrors getCanonicalUrl() in src/components/SEO.tsx:
// trim stray hyphens at the *edges* of each path segment, and drop a trailing
// slash. Hyphens inside a segment are content, not noise — that file's own
// comment says "not within slug" — and several slugs legitimately contain a
// double hyphen, e.g.
//   /chadhava/sri-radha-krishna-prem-chadawa--shringar-seva-chadhava
//
// Collapsing those (`/-+/g` → '-') rewrites the slug to one the API does not
// have, so the detail renderer finds no record, returns null, and the route
// falls through to the SPA shell — while the canonical header advertises a URL
// that 404s. Keeping SSR and the client on one rule is what stops that.

/** Trim leading/trailing hyphens from each segment. Inner hyphens are preserved. */
export const trimSegmentDashes = (pathname: string): string =>
  pathname
    .split('/')
    .map((segment) => segment.replace(/^-+/, '').replace(/-+$/, ''))
    .join('/');

/** Drop a trailing slash from everything except the root. */
export const stripTrailingSlash = (pathname: string): string =>
  pathname !== '/' && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;

/**
 * The canonical form of an incoming request path, used both for resource lookup
 * and for the canonical URL.
 */
export const normalizeRequestPath = (pathname: string): string =>
  stripTrailingSlash(trimSegmentDashes(pathname));

/** Legacy numeric-id paths (e.g. /temples/50) are left un-canonicalised. */
export const isNumericIdPath = (pathname: string): boolean => /\/\d+\/?$/.test(pathname);

/**
 * Alias routes that render the same page as another route (see src/App.tsx). Each
 * alias declares the primary URL — the one listed in the sitemaps — as canonical,
 * instead of every alias claiming to be canonical itself. Keep in sync with
 * CANONICAL_ALIASES in src/components/SEO.tsx.
 */
export const CANONICAL_ALIASES: Record<string, string> = {
  '/ai-kundli': '/ai-kundali',
  '/AIkundali': '/ai-kundali',
  '/hindu-calendar': '/aaj-ki-tithi',
  '/naman-calendar': '/aaj-ki-tithi',
  '/app-early-access': '/namandarshan-app',
  '/blog/shirdi-yatra': '/shirdi-yatra',
  '/puja/shiv-rudrabhishek-puja': '/puja/shiv-rudrabhishek',
  // Static-JSON blog keys that duplicate a listed blog URL (same title, description and body).
  '/blog/index': '/blog',
  '/blog/mathurahurangablog': '/blog/mathura-janmabhoomi-huranga-2026-darshan-guide',
  '/blog/legend-of-kedarnath': '/blogs/legend-of-kedarnath',
  '/blog/mysteries-of-jagannath-puri': '/blogs/mysteries-of-jagannath-puri',
  '/festivals': '/occasions',
  '/occasion': '/occasions',
};

/** The absolute canonical URL for an already-normalised path. */
export const canonicalUrlFor = (normalizedPath: string): string => {
  const path = CANONICAL_ALIASES[normalizedPath] ?? normalizedPath;
  return `https://namandarshan.com${path === '' || path === '/' ? '' : path}`;
};
