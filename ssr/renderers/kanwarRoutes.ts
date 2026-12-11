// SSR for /kanwar-yatra-2026/routes
//   src/pages/Yatra/Kanwar Yatra/KanwarYatraRoutes.tsx
//
// Fully hardcoded; the only client state is the ?form= booking modal, a Radix
// dialog that renders nothing while closed.

import { attr, esc } from '../html.js';
import { icon, sized } from '../icons.js';
import { renderFooter, renderHeader } from '../shell.js';
import { accommodationsSidebar, exploreByTopic } from './kanwarShared.js';
import type { RenderResult } from '../types.js';

type Difficulty =
  | 'Easy'
  | 'Low–Moderate'
  | 'Moderate'
  | 'Moderate–High'
  | 'High'
  | 'Demanding'
  | 'Extreme';

const DIFFICULTY_STYLES: Record<Difficulty, string> = {
  Easy: 'bg-emerald-100 text-emerald-700',
  'Low–Moderate': 'bg-emerald-100 text-emerald-700',
  Moderate: 'bg-amber-100 text-amber-700',
  'Moderate–High': 'bg-orange-100 text-orange-700',
  High: 'bg-orange-100 text-orange-700',
  Demanding: 'bg-rose-100 text-rose-700',
  Extreme: 'bg-rose-100 text-rose-700',
};

interface RouteItem {
  name: string;
  distance: string;
  duration: string;
  difficulty: Difficulty;
  stops: string;
}

const routeCard = (route: RouteItem): string =>
  `<div class="border border-stone-200 rounded-2xl p-6 bg-white mb-4"><div class="flex items-start justify-between gap-4 mb-2"><h3 class="font-serif text-lg font-bold text-stone-900">${esc(
    route.name
  )}</h3><span class="${attr(
    `inline-block px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${DIFFICULTY_STYLES[route.difficulty]}`
  )}">${esc(
    route.difficulty.toUpperCase()
  )}</span></div><div class="flex flex-wrap gap-x-4 gap-y-1 text-stone-700 font-semibold mb-2"><span>${esc(
    route.distance
  )}</span><span class="text-stone-400 font-normal">•</span><span>${esc(
    route.duration
  )}</span></div><p class="text-sm text-stone-600"><span class="font-medium text-stone-800">Key stops:</span> ${esc(
    route.stops
  )}</p></div>`;

const REGIONS: Array<[string, string]> = [
  ['delhi', 'Delhi'],
  ['up', 'UP'],
  ['haryana', 'Haryana'],
  ['bihar', 'Bihar'],
];

const DELHI_ROUTES: RouteItem[] = [
  {
    name: 'Haridwar → Delhi',
    distance: '~220 km',
    duration: '4–5 days on foot',
    difficulty: 'Moderate',
    stops: 'Roorkee, Muzaffarnagar, Meerut, Ghaziabad',
  },
  {
    name: 'Haridwar → Neelkanth Mahadev',
    distance: '~15 km',
    duration: '3–4 hrs',
    difficulty: 'Easy',
    stops: 'Rishikesh, Swarg Ashram',
  },
  {
    name: 'Delhi → Haridwar (Gangajal collection leg)',
    distance: '~210 km',
    duration: '3–5 days on foot; ~5–6 hrs by vehicle',
    difficulty: 'Moderate–High',
    stops: 'Partapur, Modipuram, Muzaffarnagar',
  },
];

const UP_ROUTES: RouteItem[] = [
  {
    name: 'Haridwar → Meerut (Augharnath Temple)',
    distance: '~110 km',
    duration: '2–3 days',
    difficulty: 'Moderate',
    stops: 'Roorkee, Muzaffarnagar',
  },
  {
    name: 'Haridwar → Baghpat (Pura Mahadeva Temple)',
    distance: '~140 km',
    duration: '3 days',
    difficulty: 'Moderate–High',
    stops: 'Muzaffarnagar, Shamli',
  },
  {
    name: 'Haridwar → Muzaffarnagar (Shiv Temple)',
    distance: '~90 km',
    duration: '2 days',
    difficulty: 'Moderate',
    stops: 'Roorkee, Landhaura',
  },
];

const HARYANA_ROUTES: RouteItem[] = [
  {
    name: 'Panipat → Haridwar',
    distance: '~175 km',
    duration: '3–4 days',
    difficulty: 'Moderate',
    stops: 'Karnal, Roorkee',
  },
  {
    name: 'Karnal → Haridwar',
    distance: '~145 km',
    duration: '3 days',
    difficulty: 'Moderate',
    stops: 'Roorkee',
  },
  {
    name: 'Haridwar → Ambala / Chandigarh (return leg)',
    distance: '~225 km one way (~450 km round trip)',
    duration: '5–6 days round trip',
    difficulty: 'High',
    stops: 'Saharanpur, Yamunanagar',
  },
];

const BIHAR_ROUTES: RouteItem[] = [
  {
    name: 'Sultanganj → Deoghar (Baidyanath Dham)',
    distance: '~105 km one way',
    duration: '2–3 days, walked barefoot',
    difficulty: 'Demanding',
    stops: 'Bhagalpur border, Tarapith, Jharkhand crossing near Deoghar',
  },
];

const SAFETY_TIPS = [
  'Carry enough water and electrolytes — most of the walk happens during monsoon heat and humidity; dehydration is the most common issue among Kanwariyas.',
  'Wear well-broken-in footwear (or go barefoot only if trained for it) — blisters and foot injuries are the top reason pilgrims drop out midway.',
  'Avoid peak crowd days — the final 2–3 days before Shivratri (this year, 9–11 August 2026) see the heaviest crowds and traffic restrictions on key highways.',
  'Start walking early morning, before 6 AM, to beat both the heat and the densest crowd hours.',
  'Travel in a group, especially at night or on long stretches — most official camps and langars are spaced along main routes, but groups are safer in case of medical issues.',
  'Carry a valid ID at all times — checkpoints on UP and Uttarakhand stretches require it.',
  'Carry a basic first-aid kit — blister pads, ORS sachets, and any personal medication, since government medical camps can get overwhelmed during peak days.',
  'Stick to marked camps (police, medical, or Kanwar Sangh–run) for rest stops — they carry basic medical aid and clean drinking water.',
  'Keep a charged phone and local emergency numbers — Haridwar and major UP towns set up dedicated Kanwar Yatra helplines during Shravan; note these before you start.',
  'Check local traffic advisories — NH334 and connecting highways see one-way diversions and vehicle bans during peak Kanwar days; budget 2–3 extra hours if driving a support vehicle.',
  'Keep music volume controlled near residential areas and hospitals — this is enforced in both Delhi and UP.',
  "Don't rest the kanwar on the ground if you're observing strict Dak Kanwar rules — plan your rest stops accordingly with support from your group.",
];

const QUICK_LINKS: Array<{
  iconSvg: string;
  label: string;
  desc: string;
  to: string;
  bgLight: string;
  borderHover: string;
}> = [
  {
    iconSvg: sized(icon.calendar(), 20),
    label: 'Dates & Calendar',
    desc: 'Shravan 2026 dates, Shivratri, muhurtas.',
    to: '/kanwar-yatra-2026/dates',
    bgLight: 'bg-amber-50 text-amber-600 group-hover:bg-amber-100/80 group-hover:text-amber-700',
    borderHover: 'hover:border-amber-300',
  },
  {
    iconSvg: sized(icon.route(), 20),
    label: 'Route Guides',
    desc: 'Maps, rest camps, road closures.',
    to: '/kanwar-yatra-2026/routes',
    bgLight:
      'bg-emerald-50 text-emerald-600 group-hover:bg-emerald-100/80 group-hover:text-emerald-700',
    borderHover: 'hover:border-emerald-300',
  },
  {
    iconSvg: sized(icon.droplets(), 20),
    label: 'Samagri Checklist',
    desc: 'Full puja item list & where to buy.',
    to: '/kanwar-yatra-2026/samagri',
    bgLight: 'bg-sky-50 text-sky-600 group-hover:bg-sky-100/80 group-hover:text-sky-700',
    borderHover: 'hover:border-sky-300',
  },
  {
    iconSvg: sized(icon.landmark(), 20),
    label: 'Temple Guide',
    desc: 'Darshan timings & dress code.',
    to: '/temples',
    bgLight: 'bg-purple-50 text-purple-600 group-hover:bg-purple-100/80 group-hover:text-purple-700',
    borderHover: 'hover:border-purple-300',
  },
];

/** One `#id` region block: eyebrow, H2, intro, its route cards, and a callout. */
const regionBlock = (
  id: string,
  eyebrow: string,
  heading: string,
  intro: string,
  routes: RouteItem[],
  callouts: string
): string =>
  `<div id="${attr(id)}" class="scroll-mt-24">
              <div class="text-xs uppercase tracking-widest font-semibold text-amber-700 mb-2">
                ${esc(eyebrow)}
              </div>
              <h2 class="font-serif text-3xl font-bold text-stone-900 mb-4">
                ${esc(heading)}
              </h2>
              <p class="text-stone-700 leading-relaxed mb-6">
                ${esc(intro)}
              </p>

              ${routes.map(routeCard).join('')}

              ${callouts}
            </div>`;

/** The three inline route-map figures. */
const routeMap = (src: string, alt: string): string =>
  `<div class="mb-14">
              <div class="w-full aspect-[16/9] rounded-2xl overflow-hidden shadow-xl border border-stone-200 bg-stone-200 flex items-center justify-center">
                <img src="${attr(src)}" alt="${attr(alt)}" class="w-full h-full object-cover" />
              </div>
            </div>`;

export const renderKanwarRoutes = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | null> => {
  const body = `<div class="min-h-screen flex flex-col bg-stone-50">
    ${renderHeader(pathname, search)}

    <main class="flex-grow">
        <section class="relative overflow-hidden bg-stone-950 mt-12 pt-44 pb-20 md:pt-44 md:pb-28">
  <div class="absolute inset-0 z-0">
    <img src="/assets/BgKanwarYatraRoutesSmall.jpg" alt="Kanwar Yatra route through Delhi, UP and Haryana" class="block md:hidden w-full h-full object-cover" />
    <img src="/assets/BgKanwarYatraRoutes.jpg" alt="Kanwar Yatra route through Delhi, UP and Haryana" class="hidden md:block w-full h-full object-cover" />
    <div class="absolute inset-0 bg-stone-950/60"></div>
  </div>

  <div class="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 grid lg:grid-cols-[1.2fr_0.8fr] gap-12 items-center">
    <div>
      <h1 class="font-serif text-4xl md:text-5xl lg:text-6xl font-bold leading-tight text-white mb-6">
        ${esc('Kanwar Yatra Routes —')}${' '}
        <span class="bg-gradient-to-r from-amber-400 via-orange-400 to-red-400 bg-clip-text text-transparent">
          Delhi, UP &amp; Haryana
        </span>
      </h1>

      <p class="text-lg text-orange-50 leading-relaxed mb-8 max-w-xl">
        ${esc('Planning your Kanwar Yatra route in 2026? Your starting point, fitness level, and time available will decide the right path for you — from a short walk to Neelkanth Mahadev, to multi-day treks covering hundreds of kilometers. This guide breaks down the major routes by region so you can pick the one that fits your journey.')}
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
          Route Maps by Region
        </span>
        <span class="flex items-center gap-2">
          <span class="h-1.5 w-1.5 rounded-full bg-amber-500"></span>
          Distance &amp; Difficulty
        </span>
        <span class="flex items-center gap-2">
          <span class="h-1.5 w-1.5 rounded-full bg-amber-500"></span>
          Rest Camps &amp; Facilities
        </span>
      </div>
    </div>

    <div class="hidden md:block relative rounded-3xl border border-amber-500/30 bg-white/5 backdrop-blur-sm shadow-2xl">
      <div class="rounded-2xl overflow-hidden">
        <img src="/assets/BgKanwarYatraRoutesSmall.jpg" alt="Kanwar Yatra route map" class="w-full h-96 object-cover rounded-2xl" />
      </div>
    </div>
  </div>
</section>

        <div class="max-w-6xl mx-auto px-4 sm:px-6 grid lg:grid-cols-[80%_20%] gap-10">
          <div class="flex flex-wrap gap-3 -mt-6 mb-4 relative z-10">
            ${REGIONS.map(
              ([id, label], i) =>
                `<a href="#${attr(id)}" class="${attr(
                  `px-5 py-2 rounded-full text-sm font-semibold border transition ${
                    i === 0
                      ? 'bg-amber-600 text-white border-amber-600 shadow-lg'
                      : 'bg-white text-stone-700 border-stone-200 hover:border-amber-300'
                  }`
                )}">${esc(label)}</a>`
            ).join('')}

            <a href="/kanwar-yatra-2026/dates" class="px-5 py-2 rounded-full text-sm font-semibold border bg-red-950 text-stone-700 text-white border-red-950 hover:border-red-900 transition">
              2026 Dates
            </a>
          </div>

          <div class="hidden lg:block -mt-6 mb-4 relative z-10">
            <button class="w-full px-5 py-2 rounded-full text-sm font-semibold border bg-gradient-to-r from-amber-600 to-rose-700 text-white border-transparent shadow-lg hover:shadow-xl transition">
              Book Your Yatra
            </button>
          </div>
        </div>

        <div class="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 lg:grid-cols-[280px_1fr_240px] gap-8 items-start">
          <aside class="hidden lg:block space-y-6">
${accommodationsSidebar()}
          </aside>

          <div class="min-w-0">
            <p class="text-xs text-stone-500 italic mb-10">
              ${esc('Distances and durations are approximate and may vary by exact route. Confirm current road status locally before departure.')}
            </p>

            ${regionBlock(
              'delhi',
              'Delhi Region Routes',
              '🛕 Routes from Delhi',
              'Most Delhi-based Kanwariyas head to Haridwar first to collect Gangajal, then either return to local temples in Delhi-NCR or continue on to Neelkanth Mahadev near Rishikesh.',
              DELHI_ROUTES,
              `<div class="border-l-4 border-amber-600 bg-amber-50 rounded-r-lg px-5 py-4 text-stone-700 mt-2 mb-14">
                ${esc('📍 Most Delhi Kanwariyas walk to Haridwar and either return on foot to local Shiva temples or use vehicle support for the return leg, especially for elderly or first-time participants.')}
              </div>`
            )}

            ${routeMap(
              '/assets/referral/RouteKanwarA.jpg',
              'Map of the Haridwar to Neelkanth Mahadev Kanwar Yatra route'
            )}

            ${regionBlock(
              'up',
              'UP Routes',
              '🛕 Routes from Uttar Pradesh',
              'UP has some of the most walked stretches of the entire Kanwar Yatra network, with most routes running out of Haridwar toward nearby district towns.',
              UP_ROUTES,
              `<div class="border-l-4 border-amber-600 bg-amber-50 rounded-r-lg px-5 py-4 text-stone-700 mt-2 mb-14">
                ${esc("📍 The Muzaffarnagar Shiv temple parikrama is a key ritual stop for well over a million Kanwariyas each year — don't rush this stretch, and expect the heaviest crowds of your UP leg here.")}
              </div>`
            )}

            ${regionBlock(
              'haryana',
              'Haryana Routes',
              '🛕 Routes from Haryana',
              "Haryana's Kanwariyas largely funnel through the same Haridwar corridor as Delhi pilgrims, with several towns organizing group walks (Baand Kanwar).",
              HARYANA_ROUTES,
              `<div class="border-l-4 border-amber-600 bg-amber-50 rounded-r-lg px-5 py-4 text-stone-700 mt-2 mb-14">
                ${esc('📍 The Haridwar → Ambala/Chandigarh return leg is the longest average round-trip distance of the four regions — first-time Haryana Kanwariyas should plan rest days accordingly.')}
              </div>`
            )}

            ${routeMap(
              '/assets/referral/RouteKanwarB.jpg',
              'Map of the Delhi NCR to Haridwar Kanwar Yatra corridor'
            )}

            ${regionBlock(
              'bihar',
              'Bihar Routes',
              '🛕 Routes from Bihar',
              'Bihar’s signature route — the "Kanwariya Path" — is entirely different from the North Indian corridor, centered on Sultanganj, where the Ganga famously flows northward (Uttarvahini), considered especially sacred.',
              BIHAR_ROUTES,
              `<div class="border-l-4 border-amber-600 bg-amber-50 rounded-r-lg px-5 py-4 text-stone-700 mt-2 mb-4">
                ${esc("📍 This route is part of the month-long Shravani Mela and is walked almost entirely barefoot by pilgrims — it's considered one of the oldest and most spiritually significant Kanwar routes in India.")}
              </div>

              <div class="border-l-4 border-rose-500 bg-rose-50 rounded-r-lg px-5 py-4 text-stone-700 mb-14">
                ${esc("⚠️ Unlike the Delhi, UP, and Haryana routes above, the Sultanganj → Deoghar path is walked year-round by tradition, not only during Shravan — so don't assume it follows the same 2026 date window used elsewhere on this page.")}
              </div>`
            )}

            ${routeMap(
              '/assets/referral/RouteKanwarC.jpg',
              'Map of the Sultanganj to Baidyanath Dham Kanwar Yatra route'
            )}
            <div class="block md:hidden">
            ${exploreByTopic()}</div>

            <div class="lg:hidden">
              <div class="text-xs uppercase tracking-widest font-semibold text-amber-700 mb-2 mt-8">
                Accommodations
              </div>
              <h2 class="font-serif text-3xl font-bold text-stone-900 mb-4">
                Stays &amp; Dharamshalas for Kanwar Yatra 2026
              </h2>
              <p class="text-stone-700 leading-relaxed mb-6">
                ${esc('Compare and book verified accommodations near major Kanwar Yatra points like Haridwar (starting point) and Deoghar / Baidyanath Dham (destination).')}
              </p>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-14">
                <div class="border border-stone-200 rounded-2xl p-6 bg-white hover:shadow-lg hover:border-amber-300 transition flex flex-col justify-between">
                  <div>
                    <span class="inline-block bg-amber-50 text-amber-700 border border-amber-200 text-xs font-bold px-2.5 py-1 rounded-md mb-3">
                      Starting Point Stays
                    </span>
                    <h4 class="font-serif text-xl font-bold text-stone-900 mb-2">Stays in Haridwar</h4>
                    <p class="text-stone-600 text-sm mb-6">
                      Find clean hotels, ashrams, and community dharamshalas near Har Ki Pauri and bathing ghats in Haridwar.
                    </p>
                  </div>
                  <a href="/kanwar-yatra-2026/stays/haridwar" class="text-amber-700 font-semibold text-sm hover:text-amber-800 flex items-center gap-1 mt-auto font-sans">
                    Explore Haridwar Stays ${sized(icon.arrowRight(), 14)}
                  </a>
                </div>

                <div class="border border-stone-200 rounded-2xl p-6 bg-white hover:shadow-lg hover:border-amber-300 transition flex flex-col justify-between">
                  <div>
                    <span class="inline-block bg-orange-50 text-[#D77E1E] border border-orange-100 text-xs font-bold px-2.5 py-1 rounded-md mb-3">
                      Destination Point Stays
                    </span>
                    <h4 class="font-serif text-xl font-bold text-stone-900 mb-2">Stays in Deoghar</h4>
                    <p class="text-stone-600 text-sm mb-6">
                      Book convenient stays adjacent to Baba Baidyanath Dham temple for smooth jalabhishek and rest.
                    </p>
                  </div>
                  <a href="/kanwar-yatra-2026/stays/deoghar" class="text-amber-700 font-semibold text-sm hover:text-amber-800 flex items-center gap-1 mt-auto font-sans">
                    Explore Deoghar Stays ${sized(icon.arrowRight(), 14)}
                  </a>
                </div>
              </div>
            </div>

            <div class="text-xs uppercase tracking-widest font-semibold text-amber-700 mb-2">
              Before You Go
            </div>
            <h2 class="font-serif text-3xl font-bold text-stone-900 mb-8">
              ⚠️ Safety &amp; Crowd Tips
            </h2>

            <ul class="space-y-4 mb-14">
              ${SAFETY_TIPS.map(
                (tip) =>
                  `<li class="flex gap-3 items-start"><span class="flex-shrink-0 w-2 h-2 rounded-full bg-amber-600 mt-2"></span><p class="text-stone-700 leading-relaxed">${esc(tip)}</p></li>`
              ).join('')}
            </ul>
          </div>

          <aside class="hidden lg:block">
            <div class="sticky top-24 z-20 space-y-4">
              <div class="text-xs uppercase tracking-widest font-semibold text-red-900 mb-1 px-1">
                Quick Links
              </div>
              ${QUICK_LINKS.map(
                (link) =>
                  `<a href="${attr(link.to)}" class="${attr(
                    `group block rounded-2xl border border-stone-200/80 bg-white p-5 hover:shadow-lg ${link.borderHover} hover:-translate-y-1 transition-all duration-300 relative overflow-hidden`
                  )}"><div class="${attr(
                    `h-11 w-11 rounded-xl ${link.bgLight} flex items-center justify-center mb-4 transition-all duration-300 group-hover:scale-110 shadow-sm`
                  )}">${link.iconSvg}</div><div class="font-serif font-bold text-stone-900 text-sm mb-1.5 group-hover:text-orange-600 transition-colors">${esc(
                    link.label
                  )}</div><p class="text-stone-500 text-xs leading-relaxed mb-3">${esc(
                    link.desc
                  )}</p><span class="text-orange-600 text-xs font-bold inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform">Explore ${sized(
                    icon.arrowRight(),
                    12
                  )}</span></a>`
              ).join('')}

              <button class="w-full rounded-2xl bg-gradient-to-br from-amber-600 to-orange-600 text-white font-semibold text-sm px-4 py-4 shadow-lg shadow-orange-500/30 hover:shadow-orange-500/50 transition">
                Book Yatra Support →
              </button>
            </div>
          </aside>

        </div>

    </main>

    ${renderFooter()}
  </div>`;

  return {
    head: {
      title: 'Kanwar Yatra Routes from Delhi, UP & Haryana',
      description:
        'Plan your Kanwar Yatra 2026 route from Delhi, UP, Haryana, or Bihar — distances, durations, difficulty levels, key stops, and safety tips for every major path.',
      canonical,
      keywords:
        'kanwar yatra routes, delhi to haridwar kanwar yatra, sultanganj to deoghar route, neelkanth mahadev route, kanwar yatra route map',
    },
    body,
  };
};
