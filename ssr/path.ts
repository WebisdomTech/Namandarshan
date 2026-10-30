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

/** The absolute canonical URL for an already-normalised path. */
export const canonicalUrlFor = (normalizedPath: string): string =>
  `https://namandarshan.com${normalizedPath === '' || normalizedPath === '/' ? '' : normalizedPath}`;
