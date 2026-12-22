// SSR for /kanwar-yatra-2026/samagri
//   src/pages/Yatra/Kanwar Yatra/KanwarYatraSamagri.tsx
//
// The page is entirely hardcoded — its only client state is the ?form= booking
// modal, a Radix dialog that renders nothing while closed. Every list below is a
// transcription of the module-level constants in that file.

import { attr, esc } from '../html.js';
import { icon, sized, withStroke } from '../icons.js';
import { renderFooter, renderHeader } from '../shell.js';
import { exploreByTopic, quickLinksSidebar, type KanwarQuickLink } from './kanwarShared.js';
import type { RenderResult } from '../types.js';

const SECTIONS = [
  { id: 'essentials', label: 'Essentials' },
  { id: 'clothing', label: 'Clothing & Gear' },
  { id: 'banned', label: "What's Banned" },
  { id: 'tips', label: 'Packing Tips' },
];

const ESSENTIAL_ITEMS: Array<[string, string, 'MUST' | 'OPTIONAL']> = [
  ['Kanwar (decorated pole)', 'To carry the holy water', 'MUST'],
  ['Water containers (kalash)', 'For Gangajal collection', 'MUST'],
  ['Orange cloth covering', 'Traditional kanwar covering', 'MUST'],
  ['Bell & bells set', 'Decoration, ritual sound', 'OPTIONAL'],
];

const CLOTHING_ITEMS = [
  'Saffron/orange kurta-dhoti or comfortable cotton wear',
  'Sturdy, broken-in footwear (or none, for barefoot kanwariyas)',
  'Lightweight backpack for personal essentials',
  'Rain cover — Shravan often brings sudden showers',
];

const BANNED_ITEMS = [
  'Sharp objects & weapons of any kind',
  'Kanwars exceeding the official height limit',
  'Loudspeakers above the permitted decibel level',
];

const PACKING_TIPS = [
  'Pack light — every extra kilo matters over multi-day walks.',
  'Use waterproof pouches for phone, ID, and cash.',
  'Carry electrolyte sachets for the heat and exertion.',
];

const QUICK_LINKS: KanwarQuickLink[] = [
  {
    iconSvg: sized(icon.route(), 18),
    label: 'Routes Guide',
    desc: 'Delhi, UP, Haryana & Bihar routes.',
    to: '/kanwar-yatra-2026/routes',
  },
  {
    iconSvg: sized(icon.landmark(), 18),
    label: '2026 Dates',
    desc: 'Shravan calendar, Shivratri, muhurtas.',
    to: '/kanwar-yatra-2026/dates',
  },
  {
    iconSvg: sized(icon.sparkle(), 18),
    label: 'At-Home Jalabhishek',
    desc: "Can't walk this year? Do it from home.",
    to: '/kanwar-yatra-2026/at-home-jalabhishek',
  },
  {
    iconSvg: sized(icon.backpack(), 18),
    label: 'Full Yatra Guide',
    desc: 'Everything about Kanwar Yatra 2026.',
    to: '/kanwar-yatra',
  },
];

export const renderKanwarSamagri = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | null> => {
  const body = `<div class="min-h-screen flex flex-col bg-stone-50">
    ${renderHeader(pathname, search)}

    <main class="flex-grow">
       <section class="relative overflow-hidden bg-stone-950 mt-12 pt-44 pb-20 md:pt-44 md:pb-28">
  <div class="absolute inset-0 z-0">
    <img src="/assets/BgKanwarYatraRoutesSmall.jpg" alt="Kanwar Yatra packing essentials" class="block md:hidden w-full h-full object-cover" />
    <img src="/assets/BgKanwarYatraRoutes.jpg" alt="Kanwar Yatra packing essentials" class="hidden md:block w-full h-full " />
    <div class="absolute inset-0 bg-stone-950/60"></div>
  </div>

  <div class="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 grid lg:grid-cols-[1.2fr_0.8fr] gap-12 items-center">
    <div>
      <div class="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-4 py-1.5 text-xs font-semibold text-amber-300 mb-6">
        <span class="text-amber-400">★</span>
        ${esc("Don't Leave Without These")}
      </div>

      <h1 class="font-serif text-4xl md:text-5xl lg:text-6xl font-bold leading-tight text-white mb-6">
        Kanwar Yatra 2026:${' '}
        <span class="bg-gradient-to-r from-amber-400 via-orange-400 to-red-400 bg-clip-text text-transparent">
          Complete Packing List
        </span>
      </h1>

      <p class="text-lg text-orange-50 leading-relaxed mb-8 max-w-xl">
        ${esc("Everything a kanwariya needs to carry — the essential samagri, clothing and gear, what's banned on official routes, and a few tips to pack smart for the walk.")}
      </p>

      <div class="flex flex-col sm:flex-row sm:items-center gap-3 mb-8 w-full max-w-md sm:max-w-none">
        <button class="relative inline-flex items-center justify-center gap-2 text-white font-semibold text-sm px-5 py-3 sm:px-6 sm:py-3.5 rounded-full whitespace-nowrap bg-gradient-to-r from-amber-600 via-orange-500 to-red-600 shadow-lg shadow-orange-500/40 animate-pulse hover:animate-none transition w-full sm:w-auto">
          Join Kanwar Yatra
          ${sized(icon.arrowRight(), 16)}
        </button>
        <a href="/kanwar-yatra-2026/at-home-jalabhishek" class="inline-flex items-center justify-center text-amber-700 bg-white font-semibold text-sm px-5 py-3 sm:px-6 sm:py-3.5 rounded-full border border-stone-300 hover:bg-stone-50 transition whitespace-nowrap w-full sm:w-auto text-center">
          Jalabhishek from Home
        </a>
        <a href="/kanwar-yatra-2026/stays" class="inline-flex items-center justify-center text-white bg-[#D77E1E] hover:bg-[#b86a16] font-semibold text-sm px-5 py-3 sm:px-6 sm:py-3.5 rounded-full shadow-lg transition whitespace-nowrap w-full sm:w-auto text-center">
          Book Stays &amp; Hotels
        </a>
      </div>

      <div class="flex flex-wrap gap-x-6 gap-y-2 text-sm text-amber-100">
        <span class="flex items-center gap-2">
          <span class="h-1.5 w-1.5 rounded-full bg-amber-500"></span>
          Essential Samagri
        </span>
        <span class="flex items-center gap-2">
          <span class="h-1.5 w-1.5 rounded-full bg-amber-500"></span>
          Clothing &amp; Gear
        </span>
        <span class="flex items-center gap-2">
          <span class="h-1.5 w-1.5 rounded-full bg-amber-500"></span>
          Banned Items on Route
        </span>
      </div>
    </div>

    <div class="hidden md:block relative rounded-3xl border border-amber-500/30 bg-white/5 backdrop-blur-sm shadow-2xl">
      <div class="rounded-2xl overflow-hidden">
        <img src="/assets/BgKanwarYatraRoutesSmall.jpg" alt="Kanwar Yatra packing list essentials" class="w-full h-96 object-cover rounded-2xl" />
      </div>
    </div>
  </div>
</section>

        <div class="max-w-6xl mx-auto px-4 sm:px-6 grid lg:grid-cols-[80%_20%] gap-10">
          <div class="flex flex-wrap gap-3 -mt-6 mb-4 relative z-10">
            ${SECTIONS.map(
              (section, i) =>
                `<a href="#${attr(section.id)}" class="${attr(
                  `px-5 py-2 rounded-full text-sm font-semibold border transition ${
                    i === 0
                      ? 'bg-amber-600 text-white border-amber-600 shadow-lg'
                      : 'bg-white text-stone-700 border-stone-200 hover:border-amber-300'
                  }`
                )}">${esc(section.label)}</a>`
            ).join('')}

            <a href="/kanwar-yatra-2026/dates" class="px-5 py-2 rounded-full text-sm font-semibold border bg-red-950 text-white border-red-950 hover:border-red-900 transition">
              2026 Dates
            </a>
          </div>

          <div class="hidden lg:block -mt-6 mb-4 relative z-10">
            <button class="w-full px-5 py-2 rounded-full text-sm font-semibold border bg-gradient-to-r from-amber-600 to-rose-700 text-white border-transparent shadow-lg hover:shadow-xl transition">
              Book Your Yatra
            </button>
          </div>
        </div>

        <div class="max-w-6xl mx-auto px-4 sm:px-6 py-14 grid lg:grid-cols-[80%_20%] gap-10 items-start">
          <div class="min-w-0">
            <div id="essentials" class="scroll-mt-24">
              <div class="text-xs uppercase tracking-widest font-semibold text-amber-700 mb-2">
                Essential Items
              </div>
              <h2 class="font-serif text-3xl font-bold text-stone-900 mb-6">
                🎒 Essential Items
              </h2>

              <div class="overflow-x-auto mb-10 rounded-2xl border border-stone-200">
                <table class="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr class="bg-stone-900 text-white">
                      <th class="px-4 py-3 font-semibold">Item</th>
                      <th class="px-4 py-3 font-semibold">Purpose</th>
                      <th class="px-4 py-3 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${ESSENTIAL_ITEMS.map(
                      ([item, purpose, status]) =>
                        `<tr class="odd:bg-white even:bg-stone-50 border-t border-stone-200"><td class="px-4 py-3 font-semibold text-stone-900">${esc(item)}</td><td class="px-4 py-3 text-stone-600">${esc(purpose)}</td><td class="px-4 py-3"><span class="${attr(
                          `text-xs font-bold px-3 py-1 rounded-full ${
                            status === 'MUST' ? 'bg-rose-100 text-rose-700' : 'bg-stone-100 text-stone-600'
                          }`
                        )}">${esc(status)}</span></td></tr>`
                    ).join('')}
                  </tbody>
                </table>
              </div>

              <div class="border-l-4 border-amber-600 bg-amber-50 rounded-r-lg px-5 py-4 text-stone-700 mt-2 mb-14">
                ${esc('📍 The kanwar and kalash are non-negotiable — buy these a few days early near your starting point, since prices and stock get tight closer to the peak Shravan dates.')}
              </div>
            </div>

            <div id="clothing" class="scroll-mt-24">
              <div class="text-xs uppercase tracking-widest font-semibold text-amber-700 mb-2">
                Clothing &amp; Gear
              </div>
              <h2 class="font-serif text-3xl font-bold text-stone-900 mb-6">
                👕 Clothing &amp; Gear
              </h2>

              <div class="border border-stone-200 rounded-2xl p-6 bg-white mb-14">
                <ul class="space-y-4">
                  ${CLOTHING_ITEMS.map(
                    (item) =>
                      `<li class="flex gap-3 items-start"><span class="flex-shrink-0 w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mt-0.5">${withStroke(
                        sized(icon.check(), 14),
                        3
                      )}</span><p class="text-stone-700 leading-relaxed">${esc(item)}</p></li>`
                  ).join('')}
                </ul>
              </div>
            </div>

            <div id="banned" class="scroll-mt-24">
              <div class="text-xs uppercase tracking-widest font-semibold text-amber-700 mb-2">
                ${esc("What's Banned")}
              </div>
              <h2 class="font-serif text-3xl font-bold text-stone-900 mb-6">
                ${esc("⚠️ What's Banned")}
              </h2>

              <div class="border-l-4 border-rose-500 bg-rose-50 rounded-r-lg px-5 py-5 mb-14">
                <div class="font-semibold text-rose-800 mb-3 flex items-center gap-2">
                  ${sized(icon.shieldAlert(), 16)}
                  Prohibited on most official routes:
                </div>
                <ul class="space-y-3">
                  ${BANNED_ITEMS.map(
                    (item) =>
                      `<li class="flex gap-3 items-start"><span class="flex-shrink-0 w-6 h-6 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center mt-0.5">${withStroke(
                        sized(icon.x(), 14),
                        3
                      )}</span><p class="text-stone-700 leading-relaxed">${esc(item)}</p></li>`
                  ).join('')}
                </ul>
              </div>
            </div>

            <div id="tips" class="scroll-mt-24">
              <div class="text-xs uppercase tracking-widest font-semibold text-amber-700 mb-2">
                Smart Packing Tips
              </div>
              <h2 class="font-serif text-3xl font-bold text-stone-900 mb-6">
                💡 Smart Packing Tips
              </h2>

              <ul class="space-y-4 mb-6">
                ${PACKING_TIPS.map(
                  (tip) =>
                    `<li class="flex gap-3 items-start"><span class="flex-shrink-0 w-2 h-2 rounded-full bg-amber-600 mt-2"></span><p class="text-stone-700 leading-relaxed">${esc(tip)}</p></li>`
                ).join('')}
              </ul>
            </div>
          </div> <div class="block md:hidden">
            ${exploreByTopic()}</div>


          <aside class="hidden lg:block">
            ${quickLinksSidebar(QUICK_LINKS)}
          </aside>
        </div>

        <div class="bg-gradient-to-br from-amber-600 to-rose-800 py-16 px-4">
          <div class="max-w-2xl mx-auto text-center text-white">
            <h3 class="font-serif text-3xl font-bold mb-4">
              ${esc("Can't make the yatra this year?")}
            </h3>
            <p class="text-amber-50 leading-relaxed mb-1">
              ${esc('Offer Ganga jal from your nearest temple — or perform jalabhishek at home during Shravan Maas 2026.')}
            </p>
            <em class="block text-amber-100 mb-8">
              The devotion is the same. The distance is different.
            </em>
            <a href="/kanwar-yatra-2026/at-home-jalabhishek" class="inline-block bg-white text-amber-700 font-semibold px-7 py-3 rounded-full hover:bg-stone-100 transition">
              ${esc('Do Jalabhishek from Home →')}
            </a>
          </div>
        </div>
    </main>

    ${renderFooter()}
  </div>`;

  return {
    head: {
      title: 'Kanwar Yatra 2026 Packing List & Samagri Guide | Naman Darshan',
      description:
        "Everything a kanwariya needs to pack for Kanwar Yatra 2026 — essential items, clothing, gear, what's banned on official routes, and smart packing tips.",
      canonical,
      keywords:
        'kanwar yatra samagri list, kanwar yatra packing list, what to carry kanwar yatra, kanwar yatra banned items, kanwar yatra 2026',
    },
    body,
  };
};
