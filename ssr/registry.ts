// Route → renderer table for server-rendered sections.
//
// Only the six marketing sections and their detail routes are listed here.
// Anything not matched falls through to the normal SPA response, which keeps
// admin, auth, dashboard, checkout, cart, booking and API routes untouched.

import type { SsrRenderer } from './types';
import { renderTemplesListing } from './renderers/temples';
import { renderDarshanListing } from './renderers/darshan';
import { renderPrasadamListing } from './renderers/prasadam';
import { renderChadhavaListing } from './renderers/chadhava';
import { renderPujaListing } from './renderers/puja';
import { renderYatraListing } from './renderers/yatra';
import { renderChadhavaDetail } from './renderers/chadhavaDetail';
import { renderTempleDetail } from './renderers/templeDetail';
import { renderPujaDetail } from './renderers/pujaDetail';
import { renderPrasadamDetail } from './renderers/prasadamDetail';
import { renderDarshanDetail } from './renderers/darshanDetail';

import { renderBlogsListing } from './renderers/blogs';
import { renderBlogDetail } from './renderers/blogDetail';

interface RouteEntry {
  /** Exact path, or a prefix with `:slug` for a single dynamic segment. */
  pattern: string;
  render: SsrRenderer;
}

/**
 * Paths that must never be server-rendered even if they sit under a section
 * prefix — they are transactional or represent a different component.
 */
const EXCLUDED_PATHS = new Set<string>([
  '/puja/booking',
  '/temples/new',
  '/suggest-temple',
  '/yatra/dharamshalas',
  '/yatra/hotels',
  '/yatra/ashrams',
]);

const ROUTES: RouteEntry[] = [
  { pattern: '/temples', render: renderTemplesListing },
  { pattern: '/darshan', render: renderDarshanListing },
  { pattern: '/prasadam', render: renderPrasadamListing },
  { pattern: '/chadhava', render: renderChadhavaListing },
  { pattern: '/puja', render: renderPujaListing },
  { pattern: '/yatra', render: renderYatraListing },
  { pattern: '/blogs', render: renderBlogsListing },
  { pattern: '/blog', render: renderBlogsListing },
  { pattern: '/chadhava/:slug', render: renderChadhavaDetail },
  { pattern: '/temples/:slug', render: renderTempleDetail },
  { pattern: '/puja/:slug', render: renderPujaDetail },
  { pattern: '/prasadam/:slug', render: renderPrasadamDetail },
  { pattern: '/darshan/:slug', render: renderDarshanDetail },
  { pattern: '/blogs/:slug', render: renderBlogDetail },
  { pattern: '/blog/:slug', render: renderBlogDetail },
];

export interface MatchedRoute {
  render: SsrRenderer;
}

export const matchSsrRoute = (pathname: string): MatchedRoute | null => {
  if (EXCLUDED_PATHS.has(pathname)) return null;

  for (const route of ROUTES) {
    if (route.pattern.endsWith('/:slug')) {
      const prefix = route.pattern.slice(0, -'/:slug'.length);
      if (pathname.startsWith(`${prefix}/`)) {
        const rest = pathname.slice(prefix.length + 1);
        // Single segment only — nested routes are not part of this migration.
        if (rest.length > 0 && !rest.includes('/')) return { render: route.render };
      }
      continue;
    }
    if (pathname === route.pattern) return { render: route.render };
  }

  return null;
};

export const ssrRoutePatterns = (): string[] => ROUTES.map((r) => r.pattern);
