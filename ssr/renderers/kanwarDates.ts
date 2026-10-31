// SSR for /kanwar-yatra-2026/dates
//   src/pages/Yatra/Kanwar Yatra/KanwarYatraDates.tsx
//
// Fully hardcoded; the only client state is the ?form= booking modal, a Radix
// dialog that renders nothing while closed.

import { attr, esc } from '../html.js';
import { icon, sized } from '../icons.js';
import { renderFooter, renderHeader } from '../shell.js';
import { accommodationsSidebar } from './kanwarShared.js';
import type { RenderResult } from '../types.js';

const KEY_DATES: Array<[string, string, string]> = [
  ['🗓️', 'Yatra Starts', '30 Jul 2026'],
  ['🔱', 'Sawan Shivratri', '11 Aug 2026'],
  ['🏁', 'Yatra Ends', '28 Aug 2026'],
];

const CALENDAR_COMPARISON: Array<[string, string, string, string]> = [
  [
    'Purnimanta (North India)',
    'Delhi, UP, Haryana, Uttarakhand, Bihar, Jharkhand, Rajasthan, MP, Punjab, HP, Chhattisgarh',
    '30 July 2026',
    '28 August 2026',
  ],
  [
    'Amanta (West & South India)',
    'Maharashtra, Gujarat, Goa, Karnataka, Andhra Pradesh, Telangana, Tamil Nadu',
    '13 August 2026',
    '11 September 2026',
  ],
  [
    'Solar Reckoning',
    'Nepal, parts of Uttarakhand & Himachal Pradesh',
    '16 July 2026',
    'mid-August 2026',
  ],
];

const TIMELINE: Array<{
  date: string;
  weekday: string;
  title: string;
  text?: string;
  highlight?: boolean;
}> = [
  {
    date: '30 Jul',
    weekday: 'Thursday',
    title: 'Sawan Begins — Yatra Starts',
    text: 'Kanwariyas begin departing for Haridwar, Gaumukh, Gangotri, and Sultanganj.',
  },
  { date: '3 Aug', weekday: 'Monday', title: '1st Sawan Somwar' },
  { date: '10 Aug', weekday: 'Monday', title: '2nd Sawan Somwar' },
  {
    date: '11 Aug',
    weekday: 'Tuesday',
    title: 'Sawan Shivratri',
    text: 'The primary day for Jalabhishek — the busiest and most significant day of the yatra.',
    highlight: true,
  },
  { date: '12 Aug', weekday: 'Wednesday', title: 'Hariyali Amavasya' },
  { date: '17 Aug', weekday: 'Monday', title: '3rd Sawan Somwar', text: 'Also Nag Panchami.' },
  { date: '24 Aug', weekday: 'Monday', title: '4th & Final Sawan Somwar' },
  {
    date: '28 Aug',
    weekday: 'Friday',
    title: 'Shravan Purnima — Sawan Ends',
    text: 'Also Raksha Bandhan.',
  },
];

const MUHURATS: Array<[string, string]> = [
  ['Nishita Kaal Puja', '11 Aug, 04:54 AM – 12 Aug, 01:52 AM'],
  ['Ratri First Prahar', '11 Aug, 07:04 PM – 09:45 PM'],
  ['Ratri Second Prahar', '09:45 PM – 12:26 AM (12 Aug)'],
  ['Ratri Third Prahar', '12:26 AM – 03:07 AM (12 Aug)'],
  ['Ratri Fourth Prahar', '03:07 AM – 05:49 AM (12 Aug)'],
];

const QUICK_LINKS: Array<{ iconSvg: string; label: string; desc: string; to: string }> = [
  {
    iconSvg: sized(icon.route(), 20),
    label: 'Route Guides',
    desc: 'Maps, rest camps, road closures.',
    to: '/kanwar-yatra-2026/routes',
  },
  {
    iconSvg: sized(icon.droplets(), 20),
    label: 'Samagri Checklist',
    desc: 'Full puja item list & where to buy.',
    to: '/kanwar-yatra-2026/samagri',
  },
  {
    iconSvg: sized(icon.droplets(), 20),
    label: 'At-Home Jalabhishek',
    desc: "Can't travel? Do it from home.",
    to: '/kanwar-yatra-2026/at-home-jalabhishek',
  },
  {
    iconSvg: sized(icon.landmark(), 20),
    label: 'Temple Guide',
    desc: 'Darshan timings & dress code.',
    to: '/temples',
  },
  {
    iconSvg: sized(icon.calendar(), 20),
    label: 'Full Yatra Guide',
    desc: 'Dates, routes, rules — everything.',
    to: '/kanwar-yatra',
  },
];

const RELATED_LINKS: Array<[string, string]> = [
  ['/kanwar-yatra', '← Back to Kanwar Yatra 2026 — Full Guide'],
  ['/kanwar-yatra-2026/routes', 'Kanwar Yatra Routes from Delhi / UP / Haryana'],
  ['/kanwar-yatra-2026/at-home-jalabhishek', "Can't travel this year? Do Jalabhishek at Home"],
];

/** The sidebar recolours each card by matching a substring of its label. */
const quickLinkColours = (label: string): { bgLight: string; borderHover: string } => {
  if (label.includes('Route'))
    return {
      bgLight:
        'bg-emerald-50 text-emerald-600 group-hover:bg-emerald-100/80 group-hover:text-emerald-700',
      borderHover: 'hover:border-emerald-300',
    };
  if (label.includes('Samagri'))
    return {
      bgLight: 'bg-sky-50 text-sky-600 group-hover:bg-sky-100/80 group-hover:text-sky-700',
      borderHover: 'hover:border-sky-300',
    };
  if (label.includes('Jalabhishek'))
    return {
      bgLight: 'bg-amber-50 text-amber-600 group-hover:bg-amber-100/80 group-hover:text-amber-700',
      borderHover: 'hover:border-amber-300',
    };
  if (label.includes('Temple'))
    return {
      bgLight:
        'bg-purple-50 text-purple-600 group-hover:bg-purple-100/80 group-hover:text-purple-700',
      borderHover: 'hover:border-purple-300',
    };
  if (label.includes('Guide'))
    return {
      bgLight: 'bg-red-50 text-red-600 group-hover:bg-red-100/80 group-hover:text-red-700',
      borderHover: 'hover:border-red-300',
    };
  return {
    bgLight: 'bg-orange-50 text-orange-600 group-hover:bg-orange-100',
    borderHover: 'hover:border-orange-300',
  };
};

export const renderKanwarDates = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | null> => {
  const body = `<div class="min-h-screen flex flex-col bg-orange-50">
    ${renderHeader(pathname, search)}

    <main class="flex-grow">
        <div class="relative mt-48 overflow-hidden bg-red-950">
          <div class="absolute inset-0 flex items-center justify-center bg-[radial-gradient(circle_at_30%_20%,#7f1d1d_0%,#450a0a_60%,#2a0505_100%)]">
            <div class="flex flex-col items-center gap-2 text-red-300/40">
              <span class="text-4xl">🕉️</span>
              <span class="text-[11px] uppercase tracking-[0.2em] font-semibold">
                ${esc('Hero image placeholder — replace with a photo')}
              </span>
            </div>
          </div>

          <div class="absolute inset-0 bg-gradient-to-r from-red-950/95 via-red-950/70 to-red-950/30"></div>
          <div class="absolute inset-0 bg-gradient-to-t from-red-950 via-transparent to-transparent"></div>

          <svg class="absolute inset-0 w-full h-full opacity-25 pointer-events-none" preserveAspectRatio="none" viewBox="0 0 1000 400">
            <path d="M -20 320 Q 250 200 480 260 T 1020 120" fill="none" stroke="#fdba74" stroke-width="2" stroke-dasharray="2 14" stroke-linecap="round"></path>
          </svg>

          <div class="relative max-w-5xl mx-auto px-6 sm:px-10 pt-16 pb-28 md:pt-24 md:pb-32">
            <div class="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] font-semibold text-orange-300 mb-5">
              <span class="w-6 h-px bg-orange-400"></span>
              Sawan 2026
            </div>
            <h1 class="font-serif text-4xl sm:text-5xl md:text-6xl font-bold leading-[1.05] text-white max-w-2xl">
              When does the Kanwar Yatra begin in 2026?
            </h1>
            <p class="text-orange-100/90 leading-relaxed max-w-lg mt-5 text-base sm:text-lg">
              ${esc('Full date calendar, the four Sawan Somwar, and the exact Shivratri muhurat — everything you need before you plan your journey.')}
            </p>

            <div class="flex flex-wrap items-center gap-4 mt-8">
              <button class="relative inline-flex items-center justify-center gap-2 text-white font-semibold px-7 py-3.5 rounded-full whitespace-nowrap bg-gradient-to-r from-amber-600 via-orange-500 to-red-600 shadow-lg shadow-orange-500/40 hover:shadow-orange-500/60 transition">
                Book Your Yatra
                ${sized(icon.arrowRight(), 18)}
              </button>
              <a href="/kanwar-yatra-2026/routes" class="inline-flex items-center justify-center gap-2 text-white font-semibold px-7 py-3.5 rounded-full border border-white/30 bg-white/10 backdrop-blur-sm hover:bg-white/20 transition whitespace-nowrap">
                ${sized(icon.route(), 18)}
                Route Guides
              </a>
            </div>
          </div>

          <svg class="absolute bottom-0 left-0 w-full h-10 md:h-16" preserveAspectRatio="none" viewBox="0 0 1000 60">
            <polygon points="0,60 1000,60 1000,0" fill="#fff7ed"></polygon>
          </svg>
        </div>

        <div class="relative -mt-14 md:-mt-16 z-10 max-w-3xl mx-auto px-4 sm:px-6">
          <div class="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-stone-200 rounded-xl border border-stone-200 bg-white shadow-lg overflow-hidden">
            ${KEY_DATES.map(
              ([emoji, label, value]) =>
                `<div class="px-5 py-5 text-center"><div class="text-xl mb-1">${emoji}</div><div class="text-xs uppercase tracking-wide text-stone-500 font-medium mb-1">${esc(label)}</div><div class="font-bold text-red-900">${esc(value)}</div></div>`
            ).join('')}
          </div>
        </div>

        <div class="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 lg:grid-cols-[280px_1fr_240px] gap-8 items-start">
          <aside class="hidden lg:block space-y-6">
${accommodationsSidebar()}
          </aside>

          <div class="min-w-0">
            <p class="text-sm text-stone-500 mb-12">
              ${esc('Dates shown follow the Purnimanta calendar used across North India (Delhi, UP, Haryana, Uttarakhand, Bihar, Punjab, Rajasthan, MP, HP).')}
            </p>

            <h2 class="font-serif text-2xl font-bold text-red-900 mb-4">
              Calendar Comparison
            </h2>
            <p class="text-stone-700 leading-relaxed mb-6">
              ${esc('Kanwar Yatra dates shift depending on which lunar calendar your region follows. Use the table below to find your dates.')}
            </p>

            <div class="overflow-x-auto mb-3 rounded-xl border border-stone-200">
              <table class="w-full text-left border-collapse text-sm">
                <thead>
                  <tr class="bg-red-900 text-white">
                    <th class="px-4 py-3 font-semibold">Calendar System</th>
                    <th class="px-4 py-3 font-semibold">Region(s)</th>
                    <th class="px-4 py-3 font-semibold">Starts</th>
                    <th class="px-4 py-3 font-semibold">Ends</th>
                  </tr>
                </thead>
                <tbody>
                  ${CALENDAR_COMPARISON.map(
                    ([system, regions, starts, ends]) =>
                      `<tr class="odd:bg-white even:bg-stone-50 border-t border-stone-200"><td class="px-4 py-3 font-semibold text-stone-900">${esc(system)}</td><td class="px-4 py-3 text-stone-600">${esc(regions)}</td><td class="px-4 py-3 text-stone-600">${esc(starts)}</td><td class="px-4 py-3 text-stone-600">${esc(ends)}</td></tr>`
                  ).join('')}
                </tbody>
              </table>
            </div>
            <p class="text-sm text-stone-500 italic mb-12">
              ${esc("Not sure which one applies to you? The Kanwar Yatra pilgrimage itself is concentrated in North Indian states — if you're planning to walk the yatra, use the Purnimanta dates above.")}
            </p>

            <h2 class="font-serif text-2xl font-bold text-red-900 mb-4">
              Why Shravan Matters
            </h2>
            <p class="text-stone-700 leading-relaxed mb-12">
              ${esc('Shravan, popularly called Sawan, is the holiest month of the year for devotees of Lord Shiva. According to Hindu belief, this is when Shiva consumed the Halahala poison during the Samudra Manthan to protect creation — and devotees honour that sacrifice by offering Gangajal at his shrines throughout the month. Every Monday (Sawan Somwar) carries special significance, but the Kanwar Yatra elevates this devotion into a physical act of pilgrimage: carrying holy water on foot, without letting it touch the ground, and offering it as Jalabhishek — most powerfully on Sawan Shivratri.')}
            </p>

            <h2 class="font-serif text-2xl font-bold text-red-900 mb-6">
              Important Days This Shravan
            </h2>
            <div class="space-y-6 mb-10">
              ${TIMELINE.map(
                (step) =>
                  `<div class="flex gap-4"><span class="${attr(
                    `flex-shrink-0 w-12 h-12 rounded-full text-white font-bold text-[11px] flex items-center justify-center text-center leading-tight ${
                      step.highlight ? 'bg-orange-500' : 'bg-red-900'
                    }`
                  )}">${esc(step.date)}</span><div><div class="text-xs uppercase tracking-wide text-orange-700 font-medium mb-1">${esc(
                    step.date
                  )} 2026 (${esc(
                    step.weekday
                  )})</div><div class="font-semibold text-stone-900">${esc(step.title)}</div>${
                    step.text
                      ? `<p class="text-stone-600 leading-relaxed mt-1">${esc(step.text)}</p>`
                      : ''
                  }</div></div>`
              ).join('')}
            </div>

            <h3 class="font-serif text-xl font-bold text-red-900 mb-4">
              Sawan Shivratri Muhurat (Auspicious Puja Window)
            </h3>
            <div class="overflow-x-auto mb-12 rounded-xl border border-stone-200">
              <table class="w-full text-left border-collapse text-sm">
                <thead>
                  <tr class="bg-orange-100">
                    <th class="px-4 py-3 font-semibold text-stone-900">Muhurat</th>
                    <th class="px-4 py-3 font-semibold text-stone-900">Timing</th>
                  </tr>
                </thead>
                <tbody>
                  ${MUHURATS.map(
                    ([label, value]) =>
                      `<tr class="odd:bg-white even:bg-stone-50 border-t border-stone-200"><td class="px-4 py-3 font-medium text-stone-800">${esc(label)}</td><td class="px-4 py-3 text-stone-600">${esc(value)}</td></tr>`
                  ).join('')}
                </tbody>
              </table>
            </div>

            <div class="flex gap-3 border border-orange-200 rounded-xl bg-gradient-to-r from-orange-100 to-orange-50 px-5 py-5 mb-12">
              <span class="text-xl">⚠️</span>
              <p class="text-stone-700 leading-relaxed">
                <strong class="text-red-900">Dates may shift by a day</strong>${' '}
                ${esc('depending on your local Panchang and how tithi timings fall in your city. Some temples observe Jalabhishek across the full Shivratri night rather than a single fixed hour. Always confirm exact timing with your local temple or a regional Panchang before finalising travel plans.')}
              </p>
            </div>

            <h2 class="font-serif text-2xl font-bold text-red-900 mb-4">
              Related
            </h2>
            <div class="space-y-3 mb-36">
              ${RELATED_LINKS.map(
                ([to, label]) =>
                  `<a href="${attr(to)}" class="flex items-center justify-between border border-stone-200 rounded-xl bg-white px-5 py-4 font-semibold text-stone-900 hover:shadow-md hover:border-orange-300 transition"><span>${esc(label)}</span><span class="text-orange-500 font-bold">→</span></a>`
              ).join('')}
            </div>
          </div>

          <aside class="hidden lg:block mb-36">
            <div class="sticky top-24 z-20 space-y-4">
              <div class="text-xs uppercase tracking-widest font-extrabold text-red-900 mb-2 px-1">
                Quick Links
              </div>
              ${QUICK_LINKS.map((link) => {
                const { bgLight, borderHover } = quickLinkColours(link.label);
                return `<a href="${attr(link.to)}" class="${attr(
                  `group block rounded-2xl border border-stone-200/80 bg-white p-5 hover:shadow-lg ${borderHover} hover:-translate-y-1 transition-all duration-300 relative overflow-hidden`
                )}"><div class="${attr(
                  `h-11 w-11 rounded-xl ${bgLight} flex items-center justify-center mb-4 transition-all duration-300 group-hover:scale-110 shadow-sm`
                )}">${link.iconSvg}</div><div class="font-serif font-bold text-stone-900 text-sm mb-1.5 group-hover:text-orange-600 transition-colors">${esc(
                  link.label
                )}</div><p class="text-stone-500 text-xs leading-relaxed mb-3">${esc(
                  link.desc
                )}</p><span class="text-orange-600 text-xs font-bold inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform">Explore ${sized(
                  icon.arrowRight(),
                  12
                )}</span></a>`;
              }).join('')}

              <button class="w-full rounded-2xl bg-gradient-to-br from-amber-600 to-red-700 text-white font-semibold text-sm px-4 py-4 shadow-lg shadow-red-500/30 hover:shadow-red-500/50 transition">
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
      title: 'Kanwar Yatra 2026 Dates',
      description:
        'Kanwar Yatra 2026 starts 30 July, with Sawan Shivratri on 11 August and the yatra ending 28 August. Full date calendar, Somwar dates & muhurat timings.',
      canonical,
      keywords:
        'kanwar yatra 2026 dates, sawan shivratri 2026 date, when does kanwar yatra start 2026, shravan 2026 calendar, kanwar yatra somwar dates',
    },
    body,
  };
};
