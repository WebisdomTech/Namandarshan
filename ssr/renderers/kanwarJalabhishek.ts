// SSR for /kanwar-yatra-2026/at-home-jalabhishek
//   src/pages/Yatra/Kanwar Yatra/AtHomeJalabhishek.tsx
//
// Fully hardcoded; the only client state is the ?form= booking modal, a Radix
// dialog that renders nothing while closed.

import { esc } from '../html.js';
import { icon, sized } from '../icons.js';
import { renderFooter, renderHeader } from '../shell.js';
import { exploreByTopic, quickLinksSidebar, type KanwarQuickLink } from './kanwarShared.js';
import type { RenderResult } from '../types.js';

const CHECKLIST_ITEMS = [
  'Gangajal (holy water)',
  'Bilva patra (3 leaves minimum)',
  'Raw milk & honey',
  'A Shiva idol or Shivling',
];

const STEPS = [
  { title: 'Purify your space', text: 'Clean the puja area and light a diya before you begin.' },
  {
    title: 'Offer Gangajal',
    text: 'Pour slowly over the Shivling while chanting "Om Namah Shivaya."',
  },
  { title: 'Offer milk, then honey', text: 'Pour each separately, pausing between offerings.' },
  { title: 'Place bilva leaves', text: 'Offer with the smooth side facing the deity.' },
];

const TIMINGS = [
  { day: 'Shravan Monday', time: 'Brahma Muhurat, 4:30–6 AM' },
  { day: 'Shivratri', time: 'Nishita Kaal, 12–1 AM' },
];

const QUICK_LINKS: KanwarQuickLink[] = [
  {
    iconSvg: sized(icon.calendar(), 18),
    label: 'Dates & Calendar',
    desc: 'Shravan 2026 dates, Shivratri, muhurtas.',
    to: '/kanwar-yatra-2026/dates',
  },
  {
    iconSvg: sized(icon.route(), 18),
    label: 'Route Guides',
    desc: 'Maps, rest camps, road closures.',
    to: '/kanwar-yatra-2026/routes',
  },
  {
    iconSvg: sized(icon.droplets(), 18),
    label: 'Samagri Checklist',
    desc: 'Full puja item list & where to buy.',
    to: '/kanwar-yatra-2026/samagri',
  },
  {
    iconSvg: sized(icon.landmark(), 18),
    label: 'Temple Guide',
    desc: 'Darshan timings & dress code.',
    to: '/temples',
  },
];

const FAQS: Array<[string, string]> = [
  [
    'Can it be done at night?',
    'Yes. Many devotees walk at night to avoid the daytime heat, but always use well-lit, official Kanwar routes and follow local advisories. Is it safe to do the Kanwar Yatra alone? Yes, but traveling with a group is generally safer. If traveling alone, stay on official routes, remain alert, and follow local safety guidelines.',
  ],
  [
    'Can women perform Jalabhishek?',
    'Yes — Jalabhishek can be performed by anyone, regardless of gender, with sincere devotion.',
  ],
];

/** The page uses a hand-written tick, not a lucide icon. */
const TICK_SVG =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M5 13l4 4L19 7"></path></svg>';

export const renderKanwarJalabhishek = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | null> => {
  const body = `<div class="min-h-screen flex flex-col bg-stone-50">
    ${renderHeader(pathname, search)}

    <main class="flex-grow">
        <section class="relative overflow-hidden bg-stone-950 pt-36 pb-20 md:pt-44 md:pb-28">
          <div class="absolute inset-0 z-0">
            <img src="/KanwarYatraDates_Images.png" alt="Devotee performing Jalabhishek ritual at home on a Shivling" class="hidden md:block w-full h-full " />

    <img src="/assets/BgKanwarYatraRoutesSmall.jpg" alt="Kanwar Yatra packing essentials" class="block md:hidden w-full h-full object-cover" />
            <div class="absolute inset-0 bg-stone-950/70"></div>
          </div>

          <div class="relative max-w-6xl mx-auto px-4 sm:px-6 grid lg:grid-cols-[1.2fr_0.8fr] gap-12 items-center">
            <div>
              <div class="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-4 py-1.5 text-xs font-semibold text-amber-300 mb-6">
                <span class="text-amber-400">★</span>
                ${esc("For devotees who can't travel this Shravan")}
              </div>

              <h1 class="font-serif text-4xl md:text-5xl lg:text-6xl font-bold leading-tight text-white mb-6">
                How to Do${' '}
                <span class="bg-gradient-to-r from-amber-400 via-orange-400 to-red-400 bg-clip-text text-transparent">
                  Jalabhishek at Home
                </span>
              </h1>

              <p class="text-lg text-stone-300 leading-relaxed mb-8 max-w-xl">
                ${esc("Can't walk the Kanwar Yatra this year? You can still offer Jalabhishek to Lord Shiva — with full devotion, right from home.")}
              </p>

              <div class="flex flex-wrap items-center gap-4 mb-8">
                <button class="relative inline-flex items-center justify-center gap-2 text-white font-semibold px-7 py-3.5 rounded-full whitespace-nowrap bg-gradient-to-r from-amber-600 via-orange-500 to-red-600 shadow-lg shadow-orange-500/40 animate-pulse hover:animate-none transition">
                  Book Jalabhishek Support
                  ${sized(icon.arrowRight(), 18)}
                </button>
                <a href="/kanwar-yatra-2026/routes" class="inline-flex items-center justify-center text-amber-700 bg-white font-semibold px-7 py-3.5 rounded-full border border-stone-600 hover:bg-stone-800 transition whitespace-nowrap">
                  Your Kanwar Yatra Routes
                </a>
              </div>

              <div class="flex flex-wrap gap-x-6 gap-y-2 text-sm text-amber-100">
                <span class="flex items-center gap-2">
                  <span class="h-1.5 w-1.5 rounded-full bg-amber-500"></span>
                  Equally Valid Devotionally
                </span>
                <span class="flex items-center gap-2">
                  <span class="h-1.5 w-1.5 rounded-full bg-amber-500"></span>
                  Step-by-Step Ritual Guide
                </span>
                <span class="flex items-center gap-2">
                  <span class="h-1.5 w-1.5 rounded-full bg-amber-500"></span>
                  Auspicious Timings Included
                </span>
              </div>
            </div>

            <div class="relative bg-white rounded-3xl shadow-2xl p-6 sm:p-7">
              <div class="flex items-center gap-3 mb-5">
                <div class="h-11 w-11 rounded-xl bg-gradient-to-br from-amber-600 to-orange-500 flex items-center justify-center text-white text-lg">
                  🔥
                </div>
                <div>
                  <div class="font-serif font-bold text-stone-900 leading-tight">
                    Jalabhishek Ritual
                  </div>
                  <div class="text-sm text-stone-500">${esc('Lord Shiva · Shravan Maas')}</div>
                </div>
              </div>

              <div class="space-y-2.5 mb-5">
                ${STEPS.map(
                  (step, i) =>
                    `<div class="flex items-center gap-3 rounded-xl bg-amber-50 px-4 py-3 text-sm font-medium text-stone-800"><span class="flex-shrink-0 h-6 w-6 rounded-full bg-white text-amber-700 text-xs font-bold flex items-center justify-center border border-amber-200">${i + 1}</span>${esc(step.title)}</div>`
                ).join('')}
              </div>

              <button class="w-full flex items-center justify-between gap-2 rounded-xl bg-stone-900 text-white font-semibold px-5 py-3.5 hover:bg-stone-800 transition">
                Book Your Yatra Support
                ${sized(icon.arrowRight(), 18)}
              </button>
            </div>
          </div>
        </section>

        <div class="max-w-6xl mx-auto px-4 sm:px-6 py-14 grid lg:grid-cols-[80%_20%] gap-10 items-start">
          <div class="min-w-0">
            <h2 class="font-serif text-2xl font-bold text-red-900 mb-4">
              Why At-Home Jalabhishek is Valid
            </h2>
            <p class="text-stone-700 leading-relaxed mb-12">
              ${esc('Shastras are clear: it is the bhakti behind the offering that Shiva receives, not the distance traveled to make it. If illness, age, distance, or circumstance keeps you from the physical yatra, a sincere at-home Jalabhishek carries the same spiritual weight.')}
            </p>

            <h2 class="font-serif text-2xl font-bold text-red-900 mb-4">
              ${esc("What You'll Need")}
            </h2>
            <div class="space-y-3 mb-12">
              ${CHECKLIST_ITEMS.map(
                (item) =>
                  `<div class="flex items-center gap-3 border border-stone-200 rounded-xl bg-white px-4 py-4"><span class="flex-shrink-0 w-6 h-6 rounded-md border-2 border-orange-500 bg-orange-50 text-orange-600 flex items-center justify-center">${TICK_SVG}</span><span class="font-semibold text-stone-900">${esc(item)}</span></div>`
              ).join('')}
            </div>

            <h2 class="font-serif text-2xl font-bold text-red-900 mb-6">
              Step-by-Step Ritual
            </h2>
            <div class="space-y-6 mb-12">
              ${STEPS.map(
                (step, i) =>
                  `<div class="flex gap-4"><span class="flex-shrink-0 w-8 h-8 rounded-full bg-red-900 text-white font-bold text-sm flex items-center justify-center">${i + 1}</span><div><div class="font-semibold text-stone-900">${esc(step.title)}</div><p class="text-stone-600 leading-relaxed">${esc(step.text)}</p></div></div>`
              ).join('')}
            </div>

            <h2 class="font-serif text-2xl font-bold text-red-900 mb-4">
              Best Time to Perform
            </h2>
            <div class="overflow-x-auto mb-8 rounded-xl border border-stone-200">
              <table class="w-full text-left border-collapse text-sm">
                <thead>
                  <tr class="bg-red-900 text-white">
                    <th class="px-4 py-3 font-semibold">Day</th>
                    <th class="px-4 py-3 font-semibold">Auspicious Time</th>
                  </tr>
                </thead>
                <tbody>
                  ${TIMINGS.map(
                    ({ day, time }) =>
                      `<tr class="odd:bg-white even:bg-stone-50 border-t border-stone-200"><td class="px-4 py-3 text-stone-800">${esc(day)}</td><td class="px-4 py-3 text-stone-600">${esc(time)}</td></tr>`
                  ).join('')}
                </tbody>
              </table>
            </div>
             <div class="block md:hidden">
            ${exploreByTopic()}</div>


            <h2 class="font-serif text-2xl font-bold text-red-900 mb-2 pt-12">
              FAQs
            </h2>
            <div class="mb-14">
              ${FAQS.map(
                ([q, a]) =>
                  `<div class="border-b border-stone-200 py-6 first:pt-0"><div class="font-semibold text-lg text-stone-900 mb-2">${esc(q)}</div><p class="text-stone-600 leading-relaxed">${esc(a)}</p></div>`
              ).join('')}
            </div>
          </div>

          <aside class="hidden lg:block">
            ${quickLinksSidebar(QUICK_LINKS)}
          </aside>
        </div>
    </main>

    ${renderFooter()}
  </div>`;

  return {
    head: {
      title: 'How to Do Jalabhishek at Home | Kanwar Yatra 2026',
      description:
        "Can't walk the Kanwar Yatra this year? Step-by-step guide to performing Jalabhishek at home — what you'll need, ritual steps, and the most auspicious times.",
      canonical,
      keywords:
        'jalabhishek at home, shivling puja at home, kanwar yatra 2026, gangajal puja vidhi',
    },
    body,
  };
};
