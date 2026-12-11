// Fragments repeated verbatim across the Kanwar Yatra pages.
//
// The "Explore by Topic" card grid and the Quick Links sidebar are duplicated
// in the CSR components themselves; they are written once here so the renderers
// stay in step with each other.

import { attr, esc } from '../html.js';
import { icon, sized } from '../icons.js';

export interface KanwarQuickLink {
  iconSvg: string;
  label: string;
  desc: string;
  to: string;
}

const TOPIC_CARDS: Array<{ title: string; desc: string; to: string; cta: string; span?: boolean }> = [
  {
    title: 'Dates & Calendar',
    desc: 'Full Shravan 2026 calendar with auspicious muhurtas, Ekadashi and Shivratri dates.',
    to: '/kanwar-yatra-2026/dates',
    cta: 'Dates →',
  },
  {
    title: 'Route Guides',
    desc: 'Detailed route maps, rest camp locations, road closure schedules, and safety contacts.',
    to: '/kanwar-yatra-2026/routes',
    cta: 'Routes →',
  },
  {
    title: 'Samagri Checklist',
    desc: 'Complete puja item list — what to carry, quantities needed, and where to buy.',
    to: '/kanwar-yatra-2026/samagri',
    cta: 'Samagri List →',
  },
  {
    title: 'Temple Guide',
    desc: 'Darshan timings, queue management, dress code, and offerings accepted at key temples.',
    to: '/temples',
    cta: 'Temples →',
  },
  {
    title: 'At-Home Jalabhishek',
    desc: "Can't travel? Step-by-step guide to performing jalabhishek at your nearest mandir or home.",
    to: '/kanwar-yatra-2026/at-home-jalabhishek',
    cta: 'At-Home Jalabhishek',
    span: true,
  },
];

/**
 * The "Explore by Topic" card grid. KanwarYatra.tsx writes the grid class
 * without the stray leading space the other two pages carry, so callers pass it.
 */
export const exploreByTopic = (gridClass = ' grid grid-cols-1 md:grid-cols-2 gap-5 mb-14'): string =>
  `<div class="text-xs uppercase tracking-widest font-semibold text-amber-700 mb-2">
              Explore by Topic
            </div>
            <h2 class="font-serif text-3xl font-bold text-stone-900 mb-4">
              Explore by Topic
            </h2>
            <p class="text-stone-700 leading-relaxed mb-6">
              Use the links below to go deeper on any aspect of Kanwar Yatra 2026.
            </p>

            <div class="${attr(gridClass)}">
              ${TOPIC_CARDS.map(
                (card) =>
                  `<div class="${attr(
                    `${card.span ? 'md:col-span-2 ' : ''}border border-stone-200 rounded-2xl p-6 bg-white hover:shadow-lg hover:border-amber-300 transition`
                  )}"><h4 class="font-serif text-lg font-bold text-stone-900 mb-2">${esc(card.title)}</h4><p class="text-stone-600 text-sm mb-3">${esc(card.desc)}</p><a href="${attr(card.to)}" class="text-amber-700 font-semibold text-sm hover:text-amber-800">${esc(card.cta)}</a></div>`
              ).join('')}
            </div>`;

/** The desktop-only Quick Links sidebar, ending in the booking button. */
export const quickLinksSidebar = (links: KanwarQuickLink[], buttonLabel = 'Book Yatra Support →'): string =>
  `<div class="sticky top-24 z-20 space-y-4">
              <div class="text-xs uppercase tracking-widest font-semibold text-red-900 mb-1 px-1">
                Quick Links
              </div>
              ${links
                .map(
                  (link) =>
                    `<a href="${attr(link.to)}" class="group block rounded-2xl border border-stone-200 bg-white p-4 hover:border-orange-300 hover:shadow-md transition"><div class="h-10 w-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center mb-3 group-hover:bg-orange-100 transition">${link.iconSvg}</div><div class="font-serif font-bold text-stone-900 text-sm mb-1">${esc(link.label)}</div><p class="text-stone-500 text-xs leading-relaxed mb-2">${esc(link.desc)}</p><span class="text-orange-600 text-xs font-semibold inline-flex items-center gap-1">Explore ${sized(icon.arrowRight(), 12)}</span></a>`
                )
                .join('')}

              <button class="w-full rounded-2xl bg-gradient-to-br from-amber-600 to-orange-600 text-white font-semibold text-sm px-4 py-4 shadow-lg shadow-orange-500/30 hover:shadow-orange-500/50 transition">
                ${esc(buttonLabel)}
              </button>
            </div>`;

/** The desktop-only Accommodations sidebar (left column). */
export const accommodationsSidebar = (): string =>
  `            <div class="sticky top-24 z-20 space-y-4">
              <div class="text-xs uppercase tracking-widest font-extrabold text-[#D77E1E] mb-2 px-1">
                Accommodations
              </div>

              <a href="/kanwar-yatra-2026/stays" class="group block rounded-2xl border border-orange-100 bg-gradient-to-br from-amber-50/60 to-white p-5 hover:border-orange-300 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
                <div class="absolute top-0 right-0 w-24 h-24 bg-orange-100/30 rounded-full blur-2xl -mr-6 -mt-6 group-hover:bg-orange-200/40 transition-colors"></div>
                <div class="h-11 w-11 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 text-white flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-md shadow-orange-500/20">
                  ${sized(icon.hotel(), 20)}
                </div><div class="font-serif font-black text-stone-900 text-base mb-1.5 flex items-center gap-1.5">Kanwar Yatra Stays<span class="inline-flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span></div><p class="text-stone-600 text-xs leading-relaxed mb-3 font-sans">Verified hotels, ashrams &amp; dharamshalas for pilgrims.</p><span class="text-[#D77E1E] text-xs font-bold inline-flex items-center gap-1 font-sans group-hover:translate-x-1 transition-transform">Explore Stays ${sized(icon.arrowRight(), 13)}</span>
              </a>

              <div class="space-y-4 pt-2">
                <div class="group border border-stone-200/80 rounded-2xl p-5 bg-white hover:shadow-lg hover:border-amber-300 hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between relative overflow-hidden">
                  <div>
                    <span class="inline-block bg-amber-100/70 text-amber-800 border border-amber-200/60 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full mb-3 uppercase tracking-wider">
                      Starting Point
                    </span>
                    <h4 class="font-serif text-sm font-bold text-stone-900 mb-1.5 group-hover:text-amber-700 transition-colors">Stays in Haridwar</h4>
                    <p class="text-stone-500 text-[11px] leading-relaxed mb-4">
                      Find clean hotels, ashrams, and community dharamshalas near Har Ki Pauri and bathing ghats in Haridwar.
                    </p>
                  </div>
                  <a href="/kanwar-yatra-2026/stays/haridwar" class="text-amber-700 font-bold text-xs hover:text-amber-800 flex items-center gap-1 mt-auto font-sans group-hover:translate-x-1 transition-transform">
                    Explore Haridwar Stays ${sized(icon.arrowRight(), 13)}
                  </a>
                </div>

                <div class="group border border-stone-200/80 rounded-2xl p-5 bg-white hover:shadow-lg hover:border-orange-300 hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between relative overflow-hidden">
                  <div>
                    <span class="inline-block bg-orange-100/70 text-orange-800 border border-orange-200/60 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full mb-3 uppercase tracking-wider">
                      Destination Point
                    </span>
                    <h4 class="font-serif text-sm font-bold text-stone-900 mb-1.5 group-hover:text-orange-600 transition-colors">Stays in Deoghar</h4>
                    <p class="text-stone-500 text-[11px] leading-relaxed mb-4">
                      Book convenient stays adjacent to Baba Baidyanath Dham temple for smooth jalabhishek and rest.
                    </p>
                  </div>
                  <a href="/kanwar-yatra-2026/stays/deoghar" class="text-orange-600 font-bold text-xs hover:text-[#D77E1E] flex items-center gap-1 mt-auto font-sans group-hover:translate-x-1 transition-transform">
                    Explore Deoghar Stays ${sized(icon.arrowRight(), 13)}
                  </a>
                </div>
              </div>
            </div>`;
