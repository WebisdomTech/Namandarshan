// Server-side equivalents of the two wrappers most static pages are built from:
//   src/components/layout/Layout.tsx
//   src/components/ui/container.tsx
//
// Keeping them here means a page renderer mirrors only its own markup and picks
// up the shared chrome (Header/Footer) exactly as the React tree does.

import { attr } from '../html.js';
import { cn } from '../ui.js';
import { renderFooter, renderHeader } from '../shell.js';

/** src/components/ui/container.tsx */
export const container = (content: string, className = ''): string =>
  `<div class="${attr(cn('container mx-auto px-4 md:px-6', className))}">${content}</div>`;

/** src/components/layout/Layout.tsx */
export const layout = (pathname: string, search: string, children: string): string =>
  `<div class="min-h-screen flex flex-col bg-stone-50">${renderHeader(pathname, search)}<main class="flex-grow pt-40 md:pt-48 lg:pt-52">${children}</main>${renderFooter()}</div>`;

/**
 * The default <SEO /> values from src/components/SEO.tsx, used by the pages that
 * render `<SEO />` with no props.
 */
export const DEFAULT_SEO_TITLE = 'Namandarshan - Your Gateway to Divine India';
export const DEFAULT_SEO_DESCRIPTION =
  "Book verified online darshan, puja, and offerings at India's most sacred temples. Experience spiritual journeys with ease and trust.";

/**
 * index.html's own <title>/<meta description>. A page that renders no <SEO> at
 * all never overrides them, so its server markup has to use these instead of the
 * SEO component defaults above.
 */
export const INDEX_HTML_TITLE = 'Temple Darshan Assistance & Online Puja | Naman Darshan';
export const INDEX_HTML_DESCRIPTION =
  'Book VIP temple darshan, online puja booking, prasad delivery and priority entry passes for major temples in India.';
