// SSR for the Temples section.
//
// Source of truth:
//   listing  src/pages/Temples/index.tsx + src/pages/Temples/components/TempleCard.tsx
//   API      GET /api/temples
//
// The React page filters client-side from the full list, and seeds
// `selectedInternational` from `?category=international`, so the server honours
// the same initial URL state.

import { attr, esc, mapJoin, stripHtmlToText } from '../html.js';
import { icon } from '../icons.js';
import { button } from '../ui.js';
import { renderFilterBar } from '../components/filterBar.js';
import { renderFooter, renderHeader } from '../shell.js';
import { asArray, fetchApi } from '../data.js';
import { generateSlug } from '../slug.js';
import type { RenderResult } from '../types.js';

export interface Temple {
  id: number | string;
  _id?: string;
  slug?: string;
  name: string;
  location: string;
  image: string;
  description: string;
  seoKeywords?: string;
}

const isInternational = (t: Temple): boolean =>
  !!t.seoKeywords && t.seoKeywords.toLowerCase().includes('international');

/** src/pages/Temples/components/TempleCard.tsx */
export const renderTempleCard = (temple: Temple, index = 0): string => {
  const slug = temple.slug || generateSlug(temple.name, 'temple');
  const linkPath = isInternational(temple) ? `/international-temples/${slug}` : `/temples/${slug}`;
  const isYatraTemple = slug === 'dwarkadhish-temple' || slug === 'shree-somnath-jyotirling-temple';
  const loadingAttr = index < 3 ? 'loading="eager"' : 'loading="lazy"';
  const priorityAttr = index === 0 ? ' fetchpriority="high"' : '';

  return `<div class="group bg-card rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 border border-border/50 flex flex-col h-full">
        <div class="relative h-64 overflow-hidden">
          <img src="${attr(temple.image)}" alt="${attr(temple.name)}" width="400" height="256" ${loadingAttr} decoding="async"${priorityAttr} class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
        </div>
        <div class="p-6 pt-8 flex-grow flex flex-col">
          <div class="mb-4">
            <div class="flex items-center gap-2 text-primary text-sm font-medium mb-2 uppercase tracking-wide">
              ${icon.mapPin('w-4 h-4')}
              ${esc(temple.location)}
            </div>
            <h3 class="font-display text-xl font-bold text-foreground mb-2 group-hover:text-primary transition-colors">
              ${esc(temple.name)}
            </h3>
            <p class="text-muted-foreground text-sm leading-relaxed line-clamp-2">
              ${esc(stripHtmlToText(temple.description))}
            </p>
          </div>
          <div class="mt-auto pt-4 border-t border-border/50 flex flex-col gap-2">
            <a class="w-full" href="${attr(linkPath)}">
              ${button('View More', { variant: 'outline', className: 'w-full font-medium' })}
            </a>
            ${button(isYatraTemple ? 'Book full Yatra Package' : 'Book Guided Darshan', {
              className:
                'w-full bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white shadow-md font-semibold text-lg py-6',
            })}
          </div>
        </div>
      </div>`;
};

/** Reproduces the `filteredTemples` computation for the page's initial state. */
const filterTemples = (temples: Temple[], selectedInternational: string): Temple[] =>
  temples.filter((temple) => {
    if (selectedInternational === 'all_international') return isInternational(temple);
    return true;
  });

export const renderTemplesListing = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | null> => {
  const temples = asArray<Temple>(await fetchApi('/api/temples'));
  if (temples.length === 0) return null;

  const params = new URLSearchParams(search);
  const selectedInternational = params.get('category') === 'international' ? 'all_international' : 'all';
  const filtered = filterTemples(temples, selectedInternational);

  const domestic = temples.filter((t) => !isInternational(t));
  const international = temples.filter(isInternational);
  const states = Array.from(
    new Set(domestic.map((t) => t.location?.split(',').pop()?.trim() || 'Unknown'))
  ).filter((s) => s !== 'Unknown');
  const internationalLocations = Array.from(
    new Set(international.map((t) => t.location?.split(',')[0]?.trim()))
  ).filter(Boolean);

  const body = `<div class="min-h-screen flex flex-col bg-background">
    ${renderHeader(pathname, search)}
    <main class="flex-grow pt-52 md:pt-56 lg:pt-60 pb-16">
        <div class="container mx-auto px-4">
            <div class="text-center mb-12">
                <h1 class="font-display text-4xl md:text-5xl font-bold text-primary mb-4 italic">
                    Sacred Temples Worldwide
                </h1>
                <p class="max-w-4xl mx-auto mt-6" style="font-family:'Tangerine', sans-serif;font-size:75px;font-weight:800;color:#e0763f;line-height:1.2">
                    Explore sacred places, seek blessings, and plan your spiritual visits to temples across the world.
                </p>
            </div>
            ${renderFilterBar({
              placeholder: 'Search temples...',
              selectedState: 'all',
              selectedInternational,
              withInternational: true,
              className: 'max-w-4xl mx-auto mb-12',
            })}
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                ${mapJoin(filtered, (temple, index) => `<div>${renderTempleCard(temple, index)}</div>`)}
            </div>
        </div>
    </main>
    ${renderFooter()}
</div>`;

  return {
    head: {
      // Mirrors the <SEO> props on src/pages/Temples/index.tsx
      title: 'Famous Hindu Temples Worldwide | Naman Darshan',
      description:
        'Discover famous Hindu temples, timings, rituals and festivals.',
      keywords: 'Temples in India, Hindu Temples, Pilgrimage Sites, Temple List, Sacred Sites',
      canonical,
    },
    body,
    // No bootstrap payload: the listing dataset is ~140KB and nothing on the client
    // reads it, so inlining it would only inflate every response.
    debug: {
      apiCalls: 1,
      records: filtered.length,
      states: states.length,
      internationalLocations: internationalLocations.length,
    },
  };
};
