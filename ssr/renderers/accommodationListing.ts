// SSR for the per-temple accommodation listings
//   src/pages/Accommodation/index.tsx
//     /yatra/dharamshalas/:slug, /yatra/hotels/:slug, /yatra/ashrams/:slug
//
// Stays come from GET /api/accommodations, matched to the temple slug with the
// page's own matchTemple() (shared from ssr/renderers/accommodationLanding.ts).
//
// First-paint state reproduced here: every filter checkbox is unchecked,
// textSearch is empty, sortBy is "popularity", the mobile filter drawer is
// closed and the booking modal is closed. `loading` is true on the very first
// client render, but the settled DOM — what a visitor and a crawler see — is the
// list, which is what the server sends.

import { attr, esc } from '../html.js';
import { icon } from '../icons.js';
import { renderFooter, renderHeader } from '../shell.js';
import { fetchApi } from '../data.js';
import type { RenderResult } from '../types.js';
import {
  ACCOMMODATIONS_TIMEOUT_MS,
  matchTemple,
  type AccommodationType,
} from './accommodationLanding.js';

const PLURAL: Record<AccommodationType, string> = {
  Hotel: 'Hotels',
  Ashram: 'Ashrams',
  Dharamshala: 'Dharamshalas',
};

const LISTING_BASE: Record<AccommodationType, string> = {
  Hotel: '/yatra/hotels',
  Ashram: '/yatra/ashrams',
  Dharamshala: '/yatra/dharamshalas',
};

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=2070&auto=format&fit=crop';

/** src/pages/Accommodation/index.tsx — the local mock used when nothing matches. */
const STATIC_MOCK = [
  { _id: 'mock1', name: 'Mahakaleshwar Bhakt Niwas', price: 1250, verified: true, walkingTime: '3 min', distance: '200 m', subtitle: 'Safest 3 AM walk', food: 'Prasadam', ac: 'AC Available', slug: 'mahakaleshwar-bhakt-niwas', temple: 'Mahakaleshwar', rating: 4.8, reviewsCount: 312, images: [FALLBACK_IMAGE], type: 'Dharamshala' },
  { _id: 'mock2', name: 'Yadav Dharamshala', price: 900, verified: true, walkingTime: '2 min', distance: '200 m', subtitle: 'Closest to gate', food: 'None', ac: 'No AC', slug: 'yadav-dharamshala', temple: 'Mahakaleshwar', rating: 4.6, reviewsCount: 210, images: [FALLBACK_IMAGE], type: 'Dharamshala' },
  { _id: 'mock3', name: 'Balmukund Aashram', price: 700, verified: false, walkingTime: '5 min', distance: '400 m', subtitle: 'Quiet stay', food: 'Prasadam', ac: 'No AC', slug: 'balmukund-aashram', temple: 'Mahakaleshwar', rating: 4.2, reviewsCount: 96, images: [FALLBACK_IMAGE], type: 'Dharamshala' },
];

const checkboxRow = (labelInner: string, wrapperClass: string, inputClass: string): string =>
  `<label class="${attr(wrapperClass)}"><input type="checkbox" class="${attr(inputClass)}" />${labelInner}</label>`;

const sidebarFilters = (): string => {
  const cbWrapper = 'flex items-center gap-2.5 cursor-pointer group';
  const cbInput = 'w-4.5 h-4.5 rounded border-stone-300 text-[#D77E1E] focus:ring-[#D77E1E] cursor-pointer';
  const span = (inner: string, extra = '') =>
    `<span class="text-sm text-stone-700 font-semibold group-hover:text-stone-900 transition-colors${extra}">${inner}</span>`;

  return `<aside class="hidden lg:block w-72 bg-white rounded-2xl border border-stone-200 shadow-sm p-6 shrink-0 sticky top-48">
            <div class="flex justify-between items-center border-b border-stone-100 pb-4 mb-5">
              <h2 class="font-extrabold text-stone-900 text-lg flex items-center gap-2">${icon.slidersHorizontal('w-5 h-5 text-[#D77E1E]')} Filters</h2>
            </div>

            <div class="mb-6">
              <h3 class="font-extrabold text-stone-850 text-sm uppercase tracking-wider mb-3">Verification</h3>
              ${checkboxRow(
                span(`${icon.circleCheck('w-4 h-4 text-emerald-600 shrink-0')} Naman Verified Only`, ' flex items-center gap-1.5'),
                cbWrapper,
                cbInput
              )}
            </div>

            <div class="mb-6 border-t border-stone-100 pt-5">
              <h3 class="font-extrabold text-stone-850 text-sm uppercase tracking-wider mb-3">Price Per Night</h3>
              <div class="flex flex-col gap-2.5">
                ${checkboxRow(span('Under ₹1,000'), cbWrapper, cbInput)}
                ${checkboxRow(span('₹1,000 - ₹2,000'), cbWrapper, cbInput)}
                ${checkboxRow(span('Over ₹2,000'), cbWrapper, cbInput)}
              </div>
            </div>

            <div class="mb-6 border-t border-stone-100 pt-5">
              <h3 class="font-extrabold text-stone-850 text-sm uppercase tracking-wider mb-3">Distance to Temple</h3>
              <div class="flex flex-col gap-2.5">
                ${checkboxRow(span('Under 200 meters'), cbWrapper, cbInput)}
                ${checkboxRow(span('200m - 500 meters'), cbWrapper, cbInput)}
                ${checkboxRow(span('Over 500 meters'), cbWrapper, cbInput)}
              </div>
            </div>

            <div class="mb-2 border-t border-stone-100 pt-5">
              <h3 class="font-extrabold text-stone-850 text-sm uppercase tracking-wider mb-3">Amenities</h3>
              <div class="flex flex-col gap-2.5">
                ${checkboxRow(
                  span(`${icon.snowflake('w-4 h-4 text-stone-400 shrink-0')} Air Conditioned (AC)`, ' flex items-center gap-2'),
                  cbWrapper,
                  cbInput
                )}
                ${checkboxRow(
                  span(`${icon.utensils('w-4 h-4 text-stone-400 shrink-0')} Prasadam/Meals Available`, ' flex items-center gap-2'),
                  cbWrapper,
                  cbInput
                )}
              </div>
            </div>
          </aside>`;
};

const stayCard = (item: any, type: AccommodationType, slug: string): string => {
  const displayImage = item.images && item.images[0] ? item.images[0] : FALLBACK_IMAGE;
  const ratingScore = item.rating || (item.verified ? 4.7 : 4.2);
  const reviews = item.reviewsCount || (item.verified ? 280 : 96);
  const ratingBadge = ratingScore >= 4.5 ? 'Excellent' : 'Very Good';
  const originalPrice = Math.round(Number(item.price || 1000) * 1.35);
  const walking =
    item.walkingTime && item.walkingTime.toLowerCase().includes('walk')
      ? item.walkingTime
      : `${item.walkingTime} walk`;

  return `<div class="bg-white rounded-2xl border border-stone-200 hover:border-[#D77E1E]/50 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col md:flex-row overflow-hidden w-full relative md:h-[195px]"><div class="w-full md:w-72 h-48 md:h-full shrink-0 relative bg-[#FAF9F5]"><img src="${attr(displayImage)}" alt="${attr(item.name)}" class="w-full h-full object-cover" />${
    item.verified
      ? `<div class="absolute top-4 left-4 bg-emerald-600 text-white text-[10px] sm:text-[11px] font-extrabold uppercase px-3 py-1 rounded-md shadow-md flex items-center gap-1">${icon.circleCheck('w-3.5 h-3.5')} Naman Verified</div>`
      : ''
  }<div class="absolute bottom-4 left-4 bg-stone-900/80 backdrop-blur-sm text-white px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1 border border-white/10 md:hidden">${icon.star('w-3.5 h-3.5 text-amber-400 fill-amber-400 shrink-0')} ${esc(ratingScore)} (${esc(reviews)} Reviews)</div></div><div class="p-5 flex-grow flex flex-col justify-center border-b md:border-b-0 md:border-r border-stone-100 md:h-full overflow-hidden"><div class="hidden md:flex items-center gap-2 mb-1.5"><div class="bg-[#D77E1E]/10 px-2 py-0.5 rounded text-[10px] sm:text-xs font-extrabold text-[#D77E1E] flex items-center gap-1">${icon.star('w-3.5 h-3.5 fill-[#D77E1E] text-transparent')} ${esc(ratingScore)}</div><span class="text-stone-850 text-xs font-extrabold">${esc(ratingBadge)}</span><span class="text-stone-400 text-xs font-bold">(${esc(reviews)} ratings)</span></div><h3 class="font-bold font-display text-lg sm:text-xl text-stone-900 tracking-tight leading-snug hover:text-[#D77E1E] transition-colors mb-2">${esc(item.name)}</h3><div class="flex flex-wrap items-center gap-y-1.5 gap-x-2.5 text-xs sm:text-sm text-stone-500 font-semibold"><span class="flex items-center gap-1 font-bold text-stone-600">${icon.mapPin('w-3.5 h-3.5 text-rose-500 shrink-0')} ${esc(item.temple)}</span>${
    item.distance
      ? `<span class="flex items-center gap-1 bg-stone-100 text-stone-600 px-2 py-0.5 rounded-full text-xs font-bold">${icon.footprints('w-3.5 h-3.5 text-stone-400')} ${esc(item.distance)} from gate</span>`
      : ''
  }${
    item.walkingTime
      ? `<span class="flex items-center gap-1 bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full text-xs font-bold">🚶 ${esc(walking)}</span>`
      : ''
  }</div></div><div class="p-5 md:w-60 shrink-0 flex flex-row md:flex-col justify-between items-center md:items-end gap-3 bg-stone-50/50 md:bg-white text-right md:h-full"><div class="text-left md:text-right"><div class="flex items-center gap-1.5 md:justify-end text-stone-400 text-[11px] font-bold line-through">₹${esc(originalPrice)}</div><div class="flex items-baseline gap-0.5 md:justify-end"><span class="text-stone-900 text-xl sm:text-2xl font-black font-display text-[#D77E1E]">₹${esc(item.price || '800')}</span><span class="text-stone-500 text-[10px] font-bold">/ night</span></div><span class="text-[9px] text-stone-400 font-semibold block mt-0.5">+ ₹${esc(
    Math.round(Number(item.price || 800) * 0.12)
  )} taxes &amp; fees</span></div><div class="flex flex-row md:flex-col gap-2 w-auto md:w-full"><button class="bg-[#D77E1E] text-white hover:bg-[#c2711b] px-3.5 py-2 rounded-xl font-extrabold text-[11px] sm:text-xs flex items-center justify-center gap-1.5 shadow-sm transition-colors cursor-pointer text-center whitespace-nowrap">${icon.calendar('w-3.5 h-3.5 shrink-0')} Book Room Now</button><a href="${attr(
    `${LISTING_BASE[type]}/${slug || 'temple'}/${item.slug}`
  )}" class="bg-white text-stone-800 border border-stone-300 hover:bg-stone-50 px-3.5 py-2 rounded-xl font-extrabold text-[11px] sm:text-xs flex items-center justify-center gap-1 shadow-sm transition-colors text-center whitespace-nowrap">View Details ${icon.arrowRight('w-3.5 h-3.5 shrink-0')}</a></div></div></div>`;
};

export const renderAccommodationListing =
  (type: AccommodationType) =>
  async (pathname: string, search: string, canonical: string): Promise<RenderResult | null> => {
    const prefix = LISTING_BASE[type];
    if (!pathname.startsWith(`${prefix}/`)) return null;
    const slug = pathname.slice(prefix.length + 1);
    if (!slug || slug.includes('/') || slug === 'detail') return null;

    const payload = await fetchApi<any>('/api/accommodations', ACCOMMODATIONS_TIMEOUT_MS);
    const dbStays: any[] = Array.isArray(payload?.data)
      ? payload.data
      : Array.isArray(payload)
        ? payload
        : [];
    if (!dbStays.length) return null;

    const slugNorm = slug.toLowerCase().replace(/[^a-z0-9]/g, '');
    const matchingDb = dbStays.filter((item) => matchTemple(item, slug));
    const currentStays =
      matchingDb.length > 0
        ? matchingDb
        : STATIC_MOCK.filter(
            (item) =>
              item.slug === slugNorm || (item.temple && item.temple.toLowerCase() === slugNorm)
          );

    // No filters are active on first paint, so only the URL type filter applies.
    const filtered = currentStays.filter((item) => {
      const itemType = (item.type || '').toLowerCase();
      const targetType = type.toLowerCase();
      return itemType.includes(targetType) || targetType.includes(itemType);
    });

    // sortBy defaults to "popularity": rating desc, verified treated as 4.5.
    const filteredData = [...filtered].sort((a, b) => {
      const ratingA = a.rating || (a.verified ? 4.5 : 4.0);
      const ratingB = b.rating || (b.verified ? 4.5 : 4.0);
      return ratingB - ratingA;
    });

    const templeLabel = slug.replace(/-/g, ' ');

    const body = `<div class="min-h-screen flex flex-col bg-[#F5F5F9] font-sans text-stone-800">
    ${renderHeader(pathname, search)}

    <main class="flex-grow pt-52 md:pt-60 lg:pt-64 pb-24 px-4 md:px-8 lg:px-12 max-w-7xl mx-auto w-full">
        <div class="flex items-center text-xs md:text-sm text-stone-500 mb-6 font-medium">
          <a href="/" class="hover:text-[#D77E1E] transition-colors">Home</a>
          ${icon.chevronRight('w-3.5 h-3.5 mx-1.5')}
          <a href="${attr(prefix)}" class="hover:text-[#D77E1E] transition-colors capitalize">${esc(PLURAL[type])}</a>
          ${icon.chevronRight('w-3.5 h-3.5 mx-1.5')}
          <span class="text-stone-800 font-bold capitalize">Near ${esc(templeLabel)}</span>
        </div>

        <div class="bg-white rounded-2xl p-6 md:p-8 border border-stone-200 shadow-sm mb-8 relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div class="z-10">
            <div class="flex items-center gap-2 mb-2">
              <span class="bg-[#D77E1E]/10 text-[#D77E1E] text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1">${icon.sparkles('w-3.5 h-3.5')} Verified Stays</span>
              <span class="bg-emerald-50 text-emerald-700 text-xs font-semibold px-3 py-1 rounded-full">
                Closest First
              </span>
            </div>
            <h1 class="text-3xl md:text-4xl font-bold font-display text-stone-900 mb-2 tracking-tight capitalize leading-tight">${esc(PLURAL[type])} Near ${esc(templeLabel)}</h1>
            <p class="text-stone-500 text-sm md:text-base leading-relaxed font-medium">
              Check in with complete peace of mind. All listings feature walking proximity to temple gates.
            </p>
          </div>
          <div class="flex items-center gap-2 md:self-center shrink-0">
            <span class="text-3xl font-extrabold text-stone-900 font-display">${filteredData.length}</span>
            <span class="text-stone-500 text-sm font-semibold text-left leading-tight">Verified Properties<br />Available</span>
          </div>
          <div class="absolute top-0 right-0 w-48 h-48 bg-[#D77E1E]/5 rounded-full translate-x-20 -translate-y-20 pointer-events-none"></div>
        </div>

        <div class="bg-white rounded-xl p-4 border border-stone-200 shadow-sm mb-6 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div class="flex items-center gap-2 w-full sm:w-auto relative">
            ${icon.search('w-4.5 h-4.5 text-stone-400 absolute left-3')}
            <input type="text" placeholder="Search by hotel / property name..." class="pl-10 pr-4 py-2 w-full sm:w-72 bg-stone-50 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#D77E1E] focus:border-transparent font-medium" value="" />
          </div>
          <div class="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto">
            <button class="lg:hidden flex items-center gap-1.5 px-4 py-2 bg-stone-100 hover:bg-stone-200 border border-stone-200 rounded-lg text-xs font-bold text-stone-700 transition-colors">${icon.slidersHorizontal('w-4 h-4')} Filters </button>

            <div class="flex items-center gap-2">
              <span class="text-stone-500 text-xs md:text-sm font-bold whitespace-nowrap">Sort By:</span>
              <select class="bg-white border border-stone-200 rounded-lg px-3 py-2 text-xs md:text-sm font-bold text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#D77E1E]">
                <option value="popularity" selected>Popularity (Best Rated)</option>
                <option value="priceLow">Price: Low to High</option>
                <option value="priceHigh">Price: High to Low</option>
                <option value="distance">Distance: Closest First</option>
              </select>
            </div>
          </div>
        </div>

        <div class="flex gap-8 items-start">

          ${sidebarFilters()}

          <div class="flex-grow flex flex-col gap-6">
            ${
              filteredData.length > 0
                ? filteredData.map((item) => stayCard(item, type, slug)).join('')
                : `<div class="py-20 text-center bg-white border border-stone-200 rounded-2xl shadow-sm max-w-2xl mx-auto w-full px-6">
                ${icon.shieldAlert('w-12 h-12 text-[#D77E1E] mx-auto mb-4')}
                <p class="text-stone-900 font-extrabold text-xl mb-2">No Matching Accommodations Found</p>
                <p class="text-stone-500 text-sm font-semibold max-w-md mx-auto mb-6">
                  ${esc("We couldn't find any listings matching your active filters. Try clearing some selections or searching a different term!")}
                </p>
                <button class="px-6 py-2.5 bg-[#D77E1E] text-white font-extrabold text-sm rounded-xl hover:bg-[#c2711b] transition-colors">
                  Clear All Filters
                </button>
              </div>`
            }
          </div>

        </div>

    </main>

    ${renderFooter()}
  </div>`;

    return {
      head: {
        title: `Compare & Book ${PLURAL[type]} Near ${templeLabel} | Naman Darshan`,
        description:
          "Book verified online darshan, puja, and offerings at India's most sacred temples. Experience spiritual journeys with ease and trust.",
        canonical,
      },
      body,
      debug: { type, slug, stays: filteredData.length },
    };
  };
