// SSR for the four Kanwar Yatra stay-listing routes:
//   /kanwar-yatra-2026/stays
//   /kanwar-yatra-2026/stays/haridwar      (initialCity="Haridwar")
//   /kanwar-yatra-2026/stays/deoghar       (initialCity="Deoghar")
//   /kanwar-yatra-2026/stays/city/:city
//
//   src/pages/Yatra/Kanwar Yatra/KanwarYatraStays.tsx
//
// All four render the same component; only the initial place filter differs, so
// one renderer covers them and derives the active city from the path — the same
// way the component derives it from its prop or route param.

import { fetchApi, unwrap } from '../data.js';
import { attr, esc } from '../html.js';
import { icon, sized } from '../icons.js';
import { renderFooter, renderHeader } from '../shell.js';
import type { RenderResult } from '../types.js';

interface Stay {
  _id: string;
  name: string;
  type: string;
  slug: string;
  temple: string;
  state: string;
  price: number;
  verified: boolean;
  walkingTime?: string;
  distance?: string;
  subtitle?: string;
  images?: string[];
}

const STAYS_PATH = '/kanwar-yatra-2026/stays';

/**
 * `initialCity || city.charAt(0).toUpperCase() + city.slice(1).toLowerCase()`,
 * expressed against the request path instead of props and route params.
 */
export const activeCityFor = (pathname: string): string | undefined => {
  if (pathname === `${STAYS_PATH}/haridwar`) return 'Haridwar';
  if (pathname === `${STAYS_PATH}/deoghar`) return 'Deoghar';
  if (pathname.startsWith(`${STAYS_PATH}/city/`)) {
    const city = pathname.slice(`${STAYS_PATH}/city/`.length);
    if (!city) return undefined;
    return city.charAt(0).toUpperCase() + city.slice(1).toLowerCase();
  }
  return undefined;
};

const stayCard = (stay: Stay): string => {
  const image =
    stay.images && stay.images.length > 0
      ? `<img src="${attr(stay.images[0])}" alt="${attr(stay.name)}" class="w-full h-full object-cover group-hover:scale-105 transition duration-500" />`
      : `<div class="w-full h-full flex items-center justify-center text-stone-400">${icon.building2('w-12 h-12')}</div>`;

  const verifiedTag = stay.verified
    ? `<span class="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-600 text-white rounded-full text-[10px] font-bold uppercase tracking-wider shadow-sm">${sized(icon.shieldCheck(), 11)} Naman Verified</span>`
    : '';

  const subtitle = stay.subtitle
    ? `<p class="text-stone-600 text-xs leading-relaxed line-clamp-2 mb-4">${esc(stay.subtitle)}</p>`
    : '';

  const walk = stay.walkingTime
    ? `<div class="flex items-center gap-1 text-stone-600 text-[11px]">${sized(icon.clock('text-orange-400'), 12)}<span>${esc(stay.walkingTime)} walk to ghat</span></div>`
    : '';
  const dist = stay.distance
    ? `<div class="flex items-center gap-1 text-stone-600 text-[11px]">${sized(icon.mapPin('text-orange-400'), 12)}<span>${esc(stay.distance)} from holy site</span></div>`
    : '';
  const proximity =
    stay.walkingTime || stay.distance
      ? `<div class="flex flex-wrap gap-x-4 gap-y-1.5 border-t border-stone-100 pt-3 mb-4">${walk}${dist}</div>`
      : '';

  return `<div class="group bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden flex flex-col hover:shadow-xl hover:-translate-y-1 transition duration-300">
                  <div class="h-48 bg-stone-100 relative overflow-hidden shrink-0">
                    ${image}
                    <div class="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
                      ${verifiedTag}<span class="inline-flex items-center px-2.5 py-1 bg-orange-600 text-white rounded-full text-[10px] font-bold uppercase tracking-wider shadow-sm w-fit">${esc(stay.type)}</span>
                    </div>

                    <div class="absolute bottom-3 right-3 bg-stone-900/80 backdrop-blur-sm text-white px-3 py-1.5 rounded-lg text-xs font-bold shadow-sm">
                      Starting ₹${esc(String(stay.price))}
                    </div>
                  </div>

                  <div class="p-5 flex-grow flex flex-col justify-between">
                    <div>
                      <div class="flex items-center gap-1 text-stone-500 text-xs font-semibold mb-2">
                        ${sized(icon.mapPin('text-orange-500 shrink-0'), 14)}<span>${esc(stay.temple)}, ${esc(stay.state)} Route</span>
                      </div>

                      <h3 class="font-serif text-lg font-bold text-stone-900 group-hover:text-orange-600 transition leading-tight mb-2">
                        ${esc(stay.name)}
                      </h3>

                      ${subtitle}${proximity}
                    </div>

                    <div class="grid grid-cols-2 gap-3 pt-3 border-t border-stone-100">
                      <a href="${attr(`${STAYS_PATH}/${stay.slug}`)}" class="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl border border-stone-200 hover:border-orange-500 hover:text-orange-600 text-stone-700 text-xs font-bold transition">
                        ${sized(icon.eye(), 14)} Details
                      </a>
                      <button class="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold shadow-sm transition">
                        Book Now
                      </button>
                    </div>
                  </div>
                </div>`;
};

export const renderKanwarStays = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | null> => {
  const payload = await fetchApi<any>('/api/kanwar-stays');
  const stays: Stay[] = (unwrap<Stay[]>(payload) as Stay[]) || [];
  if (!Array.isArray(stays) || stays.length === 0) return null;

  const activeCity = activeCityFor(pathname);
  const selectedPlace = activeCity || 'All';

  const uniquePlaces = ['All', ...Array.from(new Set(stays.map((s) => s.temple).filter(Boolean)))];
  const uniqueStates = Array.from(new Set(stays.map((s) => s.state).filter(Boolean)));

  // searchTerm/state/type all start at their defaults on a fresh page load, so
  // the place filter is the only one that narrows the list.
  const filteredStays = stays.filter((s) => selectedPlace === 'All' || s.temple === selectedPlace);

  const filterSummary =
    selectedPlace !== 'All'
      ? `<div class="flex items-center justify-between mt-4 pt-3 border-t border-stone-100 text-xs text-stone-500">
                <div>
                  Showing ${filteredStays.length} stays matching active filters
                </div>
                <button class="text-orange-600 hover:text-orange-800 font-semibold">
                  Clear All Filters
                </button>
              </div>`
      : '';

  const listing =
    filteredStays.length === 0
      ? `<div class="py-20 text-center border border-stone-200 rounded-2xl bg-white max-w-xl mx-auto shadow-sm">
              ${icon.building2('w-12 h-12 text-stone-300 mx-auto mb-3')}
              <h3 class="text-lg font-bold text-stone-800">No accommodations found</h3>
              <p class="text-stone-500 text-sm mt-1">${esc("We couldn't find any stays matching your current criteria. Try widening your search or state filters.")}</p>
            </div>`
      : `<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              ${filteredStays.map(stayCard).join('')}
            </div>`;

  const body = `<div class="min-h-screen flex flex-col bg-orange-50/30">
    ${renderHeader(pathname, search)}

    <main class="flex-grow pb-24" style="padding-top: var(--header-height);">
        <div class="relative bg-gradient-to-br from-red-950 via-red-900 to-amber-950 text-white py-16 px-6 sm:px-10 overflow-hidden shadow-md">
          <div class="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_70%_120%,#fdba74_0%,transparent_50%)]"></div>
          <div class="absolute inset-0 bg-gradient-to-t from-red-950/70 to-transparent"></div>

          <div class="relative max-w-6xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div class="max-w-2xl space-y-6">
              <div>
                <div class="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] font-semibold text-orange-400 mb-4">
                  <span class="w-6 h-px bg-orange-400"></span>
                  Pilgrimage Accommodations
                </div>
                <h1 class="font-serif text-3xl sm:text-4xl md:text-5xl font-bold leading-tight text-white">
                  Kanwar Yatra 2026 Stays &amp; Dharamshalas
                </h1>
                <p class="text-orange-100/90 leading-relaxed mt-4 text-sm sm:text-base">
                  ${esc('Find clean, secure, and yatri-friendly accommodations along the holy routes. Explore verified hotels, ashrams, and community dharamshalas with private ghat access and pure vegetarian food options.')}
                </p>
              </div>

              <div class="flex flex-wrap gap-4 pt-2">
                <a href="/kanwar-yatra-2026/routes" class="inline-flex items-center justify-center gap-2 text-white font-semibold px-6 py-3 rounded-full border border-white/20 bg-white/10 backdrop-blur-sm hover:bg-white/20 transition text-sm text-center">
                  View Route Maps
                </a>
                <a href="/kanwar-yatra" class="inline-flex items-center justify-center gap-2 text-amber-950 font-bold px-6 py-3 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 transition text-sm text-center">
                  Yatra Full Guide
                </a>
              </div>
            </div>

            <div class="hidden md:flex justify-center items-center shrink-0 pr-8">
              <svg viewBox="0 0 100 150" class="w-36 h-52 text-orange-400/20 fill-current hover:text-orange-400/40 transition-colors duration-500 filter drop-shadow-[0_0_15px_rgba(251,146,60,0.2)]">
                <path d="M 50 10 L 53 32 C 53 32, 51 35, 50 35 C 49 35, 47 32, 47 32 Z"></path>
                <rect x="49" y="32" width="2" height="110" rx="1"></rect>
                <path d="M 50 48 C 30 48, 22 36, 22 22 C 22 32, 28 58, 50 58 Z"></path>
                <path d="M 50 48 C 70 48, 78 36, 78 22 C 78 32, 72 58, 50 58 Z"></path>
                <path d="M 45 68 L 55 68 L 47 78 L 55 78 Z" class="text-orange-500/30"></path>
                <path d="M 50 82 C 58 82, 68 78, 74 86 C 68 90, 58 88, 50 90 Z" class="text-amber-500/40"></path>
              </svg>
            </div>
          </div>
        </div>

        <div class="max-w-6xl mx-auto px-4 sm:px-6 -mt-6 relative z-20">
          <div class="bg-white rounded-2xl border border-stone-200 shadow-xl p-5 md:p-6">
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div class="relative">
                ${icon.search('absolute left-3 top-1/2 transform -translate-y-1/2 text-stone-400 w-5 h-5')}
                <input type="text" placeholder="Search by property name or city..." class="w-full pl-11 pr-4 py-3 rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 text-sm transition" value="" />
              </div>

              <div>
                <select class="w-full px-4 py-3 rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 text-sm transition">
                  <option value="All">Select State</option>
                  ${uniqueStates
                    .map(
                      (state) =>
                        `<option value="${attr(state)}">${esc(state === 'UP' ? 'Uttar Pradesh (UP)' : state)}</option>`
                    )
                    .join('')}
                </select>
              </div>

              <div>
                <select class="w-full px-4 py-3 rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 text-sm transition">
                  <option value="All">All Accommodation Types</option>
                  <option value="Dharamshala">Dharamshala</option>
                  <option value="Ashram">Ashram</option>
                  <option value="Hotel">Hotel</option>
                </select>
              </div>
            </div>
            ${filterSummary}
          </div>
        </div>

        <div class="max-w-6xl mx-auto px-4 sm:px-6 mt-8">
            <div class="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
              <span class="text-xs font-extrabold text-stone-500 uppercase tracking-wider whitespace-nowrap mr-2 flex items-center gap-1">
                ${sized(icon.mapPin('text-orange-500'), 13)} Filter by City/Place:
              </span>
              ${uniquePlaces
                .map((place) => {
                  const count = stays.filter((s) => place === 'All' || s.temple === place).length;
                  const active = selectedPlace === place;
                  return `<button class="${attr(
                    `px-4 py-2 rounded-full text-xs font-bold transition-all whitespace-nowrap border flex items-center gap-2 shadow-sm ${
                      active
                        ? 'bg-orange-600 text-white border-orange-600 shadow-md transform scale-[1.02]'
                        : 'bg-white text-stone-700 border-stone-200 hover:border-orange-300 hover:bg-orange-50/20'
                    }`
                  )}"><span>${esc(place === 'All' ? 'All Places' : place)}</span><span class="${attr(
                    `inline-flex items-center justify-center px-1.5 py-0.5 rounded-full text-[9px] font-black ${
                      active ? 'bg-white/20 text-white' : 'bg-stone-100 text-stone-500'
                    }`
                  )}">${count}</span></button>`;
                })
                .join('')}
            </div>
          </div>

        <div class="max-w-6xl mx-auto px-4 sm:px-6 mt-8">
          ${listing}
        </div>
    </main>

    ${renderFooter()}
  </div>`;

  return {
    head: {
      title: 'Kanwar Yatra 2026 Stays | Verified Dharamshalas & Hotels',
      description:
        'Book verified Dharamshalas, Ashrams, and budget hotels along the Kanwar Yatra route in Haridwar, Roorkee, Muzaffarnagar, Shamli, Baghpat, and Karnal.',
      canonical,
      keywords:
        'kanwar yatra stays, kanwar yatra dharamshalas, haridwar stays kanwar yatra, kanwar route hotels, naman verified dharamshalas',
    },
    body,
    debug: { records: stays.length, filtered: filteredStays.length, place: selectedPlace },
  };
};
