// SSR for the Darshan listing.
//
// Source of truth:
//   listing  src/pages/Darshan/index.tsx + src/pages/Darshan/components/DarshanCard.tsx
//   API      GET /api/darshan
//
// `?category=international` seeds the international filter, matching the page's
// useState initialiser.

import { attr, esc, mapJoin } from '../html.js';
import { icon } from '../icons.js';
import { button } from '../ui.js';
import { renderFilterBar } from '../components/filterBar.js';
import { renderFooter, renderHeader } from '../shell.js';
import { asArray, fetchApi } from '../data.js';
import { formatDarshanName, generateSlug } from '../slug.js';
import { isHiddenDarshanResult } from '../../src/utils/darshanVisibility.js';
import type { RenderResult } from '../types.js';

interface DarshanTemple {
  id: number | string;
  name: string;
  image: string;
  location: string;
  slug?: string;
  seoKeywords?: string;
}

const isInternational = (d: DarshanTemple): boolean =>
  !!d.seoKeywords && d.seoKeywords.toLowerCase().includes('international');

// The three "How It Works" steps are static content in the page component.
const STEPS = [
  {
    icon: icon.mousePointerClick('w-10 h-10 text-orange-600'),
    title: 'Select Temple',
    description: 'Choose your desired deity and temple location.',
  },
  {
    icon: icon.calendarCheck('w-10 h-10 text-orange-600'),
    title: 'Choose Date',
    description: 'Pick a convenient date and time slot for darshan.',
  },
  {
    icon: icon.ticket('w-10 h-10 text-orange-600'),
    title: 'Get Darshan Assistance',
    description: 'Get confirmation and guided assistance for your scheduled temple visit.',
  },
];

/** src/pages/Darshan/components/DarshanCard.tsx */
export const renderDarshanCard = (temple: DarshanTemple, index = 0): string => {
  const uniqueId = temple.slug || generateSlug(temple.name, 'darshan');
  const darshanName = formatDarshanName(temple.name);
  const isYatra =
    temple.slug === 'dwarkadhish-darshan-vipdarshan' ||
    temple.slug === 'somnath-jyotirlinga-darshan-vipdarshan';
  const loadingAttr = index < 3 ? 'loading="eager"' : 'loading="lazy"';
  const priorityAttr = index === 0 ? ' fetchpriority="high"' : '';

  return `<div class="bg-white rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 border border-border/50 flex flex-col h-full group">
                <div class="relative h-64 overflow-hidden">
                    <img src="${attr(temple.image)}" alt="${attr(darshanName)}" width="400" height="256" ${loadingAttr} decoding="async"${priorityAttr} class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                    <div class="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-60"></div>
                    <div class="absolute bottom-4 left-4 text-white">
                        <div class="flex items-center gap-1 text-sm font-medium mb-1 opacity-90">
                            ${icon.mapPin('w-4 h-4 text-orange-400')}
                            ${esc(temple.location)}
                        </div>
                        <h3 class="font-display text-2xl font-bold">${esc(darshanName)}</h3>
                    </div>
                </div>
                <div class="p-6 flex flex-col flex-grow">
                    <div class="mb-6 flex-grow">
                        <p class="text-gray-600 italic text-sm">Experience divine grace with our premium darshan services.</p>
                    </div>
                    <div class="space-y-3">
                        <a class="block" href="${attr(`/darshan/${uniqueId}`)}">
                            ${button('View Details', { size: 'lg', className: 'w-full bg-orange-600 hover:bg-orange-700 font-bold' })}
                        </a>
                       ${button(isYatra ? 'Book Full Yatra Package' : 'Book Guided Darshan', {
                         className:
                           'w-full bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white shadow-md font-semibold text-lg py-6',
                       })}
                    </div>
                </div>
            </div>`;
};

export const renderDarshanListing = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | null> => {
  const darshans = asArray<DarshanTemple>(await fetchApi('/api/darshan')).filter(
    (item) => !isHiddenDarshanResult(item)
  );
  if (darshans.length === 0) return null;

  const params = new URLSearchParams(search);
  const selectedInternational = params.get('category') === 'international' ? 'all_international' : 'all';
  const filtered =
    selectedInternational === 'all_international' ? darshans.filter(isInternational) : darshans;

  const body = `<div class="min-h-screen flex flex-col bg-stone-50">
    ${renderHeader(pathname, search)}
    <main class="flex-grow pt-40 md:pt-48 lg:pt-52 pb-16">
                <div class="container mx-auto px-4 text-center mb-16 space-y-4">
                    <span class="inline-block py-1 px-3 rounded-full bg-orange-100 text-orange-700 text-sm font-semibold tracking-wide uppercase mb-2">
                        Guided Darshan Assistance
                    </span>
                    <h1 class="font-display text-4xl md:text-6xl font-bold text-primary mb-4 drop-shadow-sm">
                        Guided Darshan Assistance
                    </h1>
                    <p class="max-w-3xl mx-auto text-lg md:text-xl text-muted-foreground leading-relaxed">
                        A knowledgeable Pandit Ji will accompany you, guide you through the temple, and share insights about the temple's history and significance.
                    </p>
                </div>
                <div class="container mx-auto px-4 mb-20">
                    <div class="bg-white rounded-2xl p-8 md:p-12 shadow-sm border border-orange-100">
                        <div class="text-center mb-10">
                            <h2 class="font-display text-3xl font-bold text-foreground">How It Works</h2>
                        </div>
                        <div class="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
                            <div class="hidden md:block absolute top-1/2 left-0 w-full h-0.5 bg-gradient-to-r from-transparent via-orange-200 to-transparent -translate-y-1/2 z-0"></div>
                            ${mapJoin(
                              STEPS,
                              (step) => `<div class="relative z-10 flex flex-col items-center text-center bg-white p-4">
                                    <div class="w-20 h-20 rounded-full bg-orange-50 flex items-center justify-center mb-4 shadow-sm border border-orange-100">
                                        ${step.icon}
                                    </div>
                                    <h3 class="font-bold text-xl mb-2">${esc(step.title)}</h3>
                                    <p class="text-muted-foreground text-sm">${esc(step.description)}</p>
                                </div>`
                            )}
                        </div>
                    </div>
                </div>
                <div id="available-darshans" class="container mx-auto px-4">
                    <div class="flex items-center justify-between mb-8">
                        <h2 class="font-display text-3xl font-bold text-primary">Available Temples</h2>
                        <div class="h-1 flex-grow mx-6 bg-gradient-to-r from-orange-200 to-transparent rounded-full"></div>
                    </div>
                    ${renderFilterBar({
                      placeholder: 'Search Guided Darshan Assistance...',
                      selectedState: 'all',
                      selectedInternational,
                      withInternational: true,
                      className: 'mb-10',
                    })}
                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        ${mapJoin(filtered, renderDarshanCard)}
                    </div>
                </div>
    </main>
    ${renderFooter()}
</div>`;

  return {
    head: {
      // Mirrors the <SEO> props on src/pages/Darshan/index.tsx
      title: 'Temple Darshan Assistance & Timings | Naman Darshan',
      description:
        'Find temple darshan timings, entry details and seva information.',
      keywords:
        'Get Assisted Darshan, Skip the Queue, Temple Entry Pass, Darshan Booking India, Special Darshan',
      canonical,
    },
    body,
    debug: { apiCalls: 1, records: filtered.length },
  };
};
