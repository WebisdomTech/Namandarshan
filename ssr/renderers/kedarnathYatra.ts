// SSR for /kedarnath-yatra — src/pages/Yatra/KedarnathYatra.tsx
//
// Everything on the page is hardcoded. Two pieces of client state gate content
// and are false on first paint, so they contribute nothing to the server markup:
//   showFullAdvisory — the advisory modal
//   ?form=yatra-booking — the <BookingModal>, a Radix dialog that renders nothing
//                         while closed
// The advisory JSON-LD passed to <SEO schemas={[...]}> is emitted verbatim.

import { attr, esc } from '../html';
import { icon } from '../icons';
import { renderFooter, renderHeader } from '../shell';
import { renderShareGuide } from '../components/shareGuide';
import { buttonClass } from '../ui';
import type { RenderResult } from '../types';

const PACKAGES = [
  {
    title: 'Kedarnath Short Trip',
    duration: '2 Nights / 3 Days',
    highlights: [
      'Quick Darshan package for time-constrained pilgrims.',
      'Includes helicopter or trek assistance options.',
    ],
  },
  {
    title: 'Kedarnath Standard',
    duration: '4 Nights / 5 Days',
    highlights: [
      'Relaxed itinerary with acclimatization stops.',
      'Visit to Triyuginarayan and Guptkashi.',
    ],
  },
  {
    title: 'Kedarnath Extended',
    duration: '8 Nights / 9 Days',
    highlights: [
      'Comprehensive tour including surrounding spiritual sites.',
      'Ample time for meditation and rituals.',
    ],
  },
  {
    title: 'Kedarnath Complete',
    duration: '10 Nights / 11 Days',
    highlights: [
      'Full spiritual immersion with visits to Panch Kedar sites.',
      'Detailed guided tours and premium stay options.',
    ],
  },
];

const ADVISORY_SCHEMA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      '@id': 'https://namandarshan.com/kedarnath-yatra#webpage',
      url: 'https://namandarshan.com/kedarnath-yatra',
      name: 'Kedarnath Yatra — Advisory',
      description:
        'Comprehensive travel advisory and route planning for Kedarnath Yatra by Naman Darshan, covering permits, trek/pony/helicopter routes, weather readiness, altitude acclimatization, and crowd windows.',
      publisher: {
        '@type': 'Organization',
        name: 'Naman Darshan',
        url: 'https://namandarshan.com',
      },
      mainEntity: {
        '@type': 'Service',
        name: 'Kedarnath Yatra Assistance and Advisory',
        provider: { '@type': 'Organization', name: 'Naman Darshan' },
        description:
          'Planning and on-ground guidance including permit verification, route maps, altitude acclimatization tips, weather packing checklists, and crowd control cues.',
      },
    },
    {
      '@type': 'HowTo',
      '@id': 'https://namandarshan.com/kedarnath-yatra#howto',
      name: 'How to Prepare and Travel for Kedarnath Yatra',
      description: 'Essential guidance and steps for planning a safe Kedarnath Yatra pilgrimage.',
      step: [
        {
          '@type': 'HowToStep',
          name: 'Entry, Permits, and Registration',
          text: 'Complete mandatory Char Dham/Kedarnath registration and keep your e-acknowledgement and a valid ID handy. Verify slot and permit status before travel.',
        },
        {
          '@type': 'HowToStep',
          name: 'Select Route Options',
          text: 'Choose between trekking (Gaurikund to Kedarnath), pre-booked pony or palki through authorized operators, or weather-dependent helicopter slots with a ground backup plan.',
        },
        {
          '@type': 'HowToStep',
          name: 'Prepare for Weather, Altitude, and Health',
          text: 'Pack layered clothing and rain gear. Allow one night for acclimatization (in Rudraprayag, Guptkashi, or Sonprayag belt), maintain a slow ascent, and hydrate.',
        },
        {
          '@type': 'HowToStep',
          name: 'Pack Essential Baggage',
          text: 'Pack light with a rain shell, warm layer, cap, gloves, 1–2 L water, ORS, dry snacks, ID copies, power bank, and cash.',
        },
      ],
    },
  ],
};

const packageCard = (pkg: (typeof PACKAGES)[number]): string =>
  `<div class="bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all hover:-translate-y-1 flex flex-col border border-stone-200">
                                    <div class="bg-orange-600 p-4 md:p-5 text-white text-center">
                                        <h3 class="font-serif font-bold text-lg md:text-xl leading-snug">${esc(pkg.title)}</h3>
                                    </div>
                                    <div class="p-5 md:p-6 flex-grow flex flex-col">
                                        <div class="flex items-center gap-2 text-stone-700 mb-5 bg-stone-50 p-2.5 rounded-xl justify-center text-xs md:text-sm font-semibold border border-stone-200/50">
                                            ${icon.clock('w-4 h-4 text-orange-600 flex-shrink-0')}
                                            <span>${esc(pkg.duration)}</span>
                                        </div>

                                        <ul class="space-y-3 mb-6 flex-grow">
                                            ${pkg.highlights
                                              .map(
                                                (highlight) => `<li class="flex gap-2.5 text-xs md:text-sm text-stone-700 leading-snug">
                                                    ${icon.circleCheck('w-4 h-4 text-green-600 flex-shrink-0 mt-0.5')}
                                                    <span>${esc(highlight)}</span>
                                                </li>`
                                              )
                                              .join('')}
                                        </ul>

                                        <a href="tel:+918796973199" class="inline-flex items-center justify-center gap-2 text-orange-600 font-bold hover:text-orange-700 transition-colors mb-4 text-xs md:text-sm">
                                            ${icon.phone('w-4 h-4')}
                                            +9187969 73199
                                        </a>

                                        <button class="${attr(
                                          buttonClass({
                                            className:
                                              'w-full bg-stone-900 hover:bg-stone-800 text-white font-bold py-3 text-xs md:text-sm rounded-xl shadow-sm',
                                          })
                                        )}">Inquire Now</button>
                                    </div>
                                </div>`;

export const renderKedarnathYatra = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | null> => {
  const body = `<div class="min-h-screen flex flex-col bg-stone-50">
    ${renderHeader(pathname, search)}
    <main class="flex-grow pt-40 md:pt-48 lg:pt-52">
                <div class="relative h-[420px] md:h-[520px] w-full overflow-hidden">
                    <img src="/images/kedarnath-yatra-banner.jpg" alt="Kedarnath Yatra Advisory" class="w-full h-full object-cover" />
                    <div class="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-900/65 to-black/40 flex flex-col items-center justify-center text-center text-white p-4">
                        <span class="inline-flex items-center gap-2 rounded-full border border-sky-400/40 bg-sky-500/20 px-4 py-1.5 text-xs md:text-sm font-semibold text-sky-200 mb-4 backdrop-blur-sm">
                            ${icon.sparkles('w-4 h-4 text-sky-300')} Ground Alignment &amp; Advisory Guide
                        </span>
                        <h1 class="font-display text-2xl sm:text-3xl md:text-5xl lg:text-6xl font-bold mb-3 md:mb-4 max-w-4xl leading-tight drop-shadow-lg text-stone-100 px-2">
                            ${esc('Kedarnath Yatra — Advisory')}
                        </h1>
                        <p class="text-sm sm:text-base md:text-xl font-light max-w-2xl text-stone-200 drop-shadow-md mb-5 md:mb-6 px-3">
                            Permits, route options, weather readiness, altitude health, and ground alignment for a safe pilgrimage to Baba Kedar.
                        </p>
                        <div class="flex flex-wrap justify-center gap-3 px-3 w-full max-w-2xl mx-auto">
                            <button class="${attr(
                              buttonClass({
                                className:
                                  'bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-bold px-6 sm:px-8 py-3.5 rounded-full shadow-lg text-xs sm:text-sm md:text-base sm:whitespace-nowrap whitespace-normal h-auto text-center max-w-full',
                              })
                            )}">${esc('Plan Kedarnath Yatra with Assistance — Book Now')}</button>
                        </div>
                    </div>
                </div>

                <div class="container mx-auto px-4 pt-6 max-w-5xl">
                    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                        <div class="flex items-center gap-2 text-sm text-slate-600">
                            <a href="/" class="hover:text-orange-600 flex items-center gap-1">
                                ${icon.home('w-4 h-4')} Home
                            </a>
                            ${icon.chevronRight('w-4 h-4')}
                            <span class="text-orange-600 font-medium">Kedarnath Yatra Advisory</span>
                        </div>
                        <div class="flex flex-wrap items-center gap-3">
                            <span class="text-xs text-stone-500 font-medium bg-stone-200/70 px-3 py-1 rounded-full whitespace-nowrap">
                                Last updated: July 2026
                            </span>
                            ${renderShareGuide()}
                        </div>
                    </div>
                </div>

                <div class="container mx-auto px-4 py-6 max-w-5xl space-y-10">

                    <div class="bg-white rounded-3xl p-8 md:p-10 shadow-sm border border-stone-200 space-y-6">
                        <h2 class="font-serif text-3xl font-bold text-amber-950">
                            Overview
                        </h2>
                        <p class="text-stone-700 leading-relaxed text-base">
                            The Kedarnath Yatra is one of the most sacred pilgrimages in Hinduism, dedicated to Lord Shiva and located amidst the majestic Garhwal Himalayas of Uttarakhand. Situated near the Mandakini River and surrounded by snow-clad peaks, Kedarnath Dham is one of the twelve Jyotirlingas of Lord Shiva and holds immense spiritual significance for devotees.
                        </p>
                        <p class="text-stone-700 leading-relaxed text-base">
                            Every year, lakhs of pilgrims undertake this challenging yet deeply rewarding journey to seek the blessings of Lord Kedarnath. The yatra is believed to grant forgiveness of sins, inner peace, and spiritual liberation.
                        </p>

                        <div class="bg-amber-50/70 p-6 md:p-8 rounded-2xl border border-amber-200/60 space-y-4">
                            <h3 class="font-serif text-xl font-bold text-amber-950">
                                Holy Significance
                            </h3>
                            <p class="text-stone-700 text-sm leading-relaxed">
                                Kedarnath Dham represents the highest form of spiritual detachment and surrender. It is believed that a pilgrimage to Kedarnath liberates devotees from the cycle of birth and death.
                            </p>
                            <ul class="space-y-2.5 text-stone-800 text-sm pt-1">
                                <li class="flex items-start gap-2.5">
                                    <span class="w-2 h-2 mt-2 rounded-full bg-orange-600 flex-shrink-0"></span>
                                    <span><strong>Kedarnath:</strong> ${esc('Lord Shiva – forgiveness of sins and spiritual liberation')}</span>
                                </li>
                                <li class="flex items-start gap-2.5">
                                    <span class="w-2 h-2 mt-2 rounded-full bg-orange-600 flex-shrink-0"></span>
                                    <span><strong>Jyotirlinga:</strong> One of the twelve sacred manifestations of Lord Shiva</span>
                                </li>
                                <li class="flex items-start gap-2.5">
                                    <span class="w-2 h-2 mt-2 rounded-full bg-orange-600 flex-shrink-0"></span>
                                    <span><strong>Panch Kedar:</strong> Kedarnath is the most prominent shrine among the five Kedars</span>
                                </li>
                            </ul>
                        </div>
                    </div>

                    <div class="bg-amber-50/90 border border-amber-200 rounded-2xl p-5 md:p-6 shadow-sm space-y-4">
                        <div class="flex flex-col sm:flex-row items-start gap-4">
                            ${icon.shieldAlert('w-7 h-7 text-amber-700 flex-shrink-0 mt-1')}
                            <div class="text-sm text-amber-950 space-y-1 leading-relaxed flex-grow">
                                <span class="font-bold text-amber-900 text-base block">Official Advisory</span>
                                <p>
                                    <strong>Note:</strong> No queue jump guarantees. No assured helicopter operations. All entries, flights, and timings are strictly per temple board, local administration, and flight operators. Information aligns with on-ground practices and seasonal norms.
                                </p>
                            </div>
                        </div>

                        <div class="pt-3 border-t border-amber-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <span class="text-xs text-amber-900 font-medium flex items-center gap-1.5">
                                ${icon.info('w-4 h-4 text-amber-600 flex-shrink-0')}
                                Official permit rules, trek &amp; helicopter guidance, altitude health &amp; safety
                            </span>
                            <button class="${attr(
                              buttonClass({
                                className:
                                  'bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white font-semibold text-xs md:text-sm px-5 py-2.5 rounded-xl shadow-md transition-all flex items-center justify-center gap-2',
                              })
                            )}"><span>View Full Official Advisory Content</span>${icon.externalLink('w-4 h-4')}</button>
                        </div>
                    </div>

                    <div class="space-y-6">
                        <div class="text-center">
                            <h2 class="font-serif text-3xl font-bold text-amber-950">
                                History &amp; Legend
                            </h2>
                        </div>
                        <div class="bg-amber-50/70 p-6 md:p-8 rounded-2xl border border-amber-200/60 space-y-4 text-stone-700 leading-relaxed text-sm md:text-base">
                            <p>
                                According to ancient Hindu scriptures, the Kedarnath temple was originally built by the Pandavas after the Mahabharata war to seek forgiveness from Lord Shiva for their sins. Lord Shiva, however, avoided them and took the form of a bull. When discovered, he dived into the earth, leaving his hump at Kedarnath.
                            </p>
                            <p>
                                The present temple structure is believed to have been revived and restored by Adi Shankaracharya in the 8th century. The temple has withstood centuries of harsh weather and natural calamities, standing as a powerful symbol of faith and divine protection.
                            </p>
                        </div>
                    </div>

                    <div class="text-center space-y-4 py-4 max-w-2xl mx-auto">
                        <h3 class="font-serif text-2xl md:text-3xl font-bold text-amber-950">
                            Experience divine ease with Guided Darshan Assistance
                        </h3>
                        <p class="text-stone-600 text-sm md:text-base leading-relaxed">
                            ${esc(
                              "A knowledgeable Pandit Ji will accompany you, guide you through the temple, and share insights about the temple's history and significance, prioritizing tranquility and reverence."
                            )}
                        </p>
                        <div class="pt-2">
                            <button class="${attr(
                              buttonClass({
                                className:
                                  'bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white font-bold px-8 py-3.5 rounded-full text-base shadow-md',
                              })
                            )}">Start Your Yatra</button>
                        </div>
                    </div>

                    <div class="bg-stone-100 py-12 rounded-3xl p-4 sm:p-6 md:p-8 -mx-4 sm:-mx-8 lg:-mx-16">
                        <div class="text-center mb-8">
                            <h2 class="font-display text-3xl md:text-4xl font-bold text-gray-900 mb-3">Available Packages</h2>
                            <div class="h-1 w-20 bg-orange-500 mx-auto rounded-full"></div>
                        </div>

                        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5 max-w-7xl mx-auto">
                            ${PACKAGES.map(packageCard).join('')}
                        </div>
                    </div>

                    <div class="flex justify-center pt-4 pb-2">
                        <button class="${attr(
                          buttonClass({
                            className:
                              'bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white font-bold text-sm md:text-base px-8 py-3.5 rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2',
                          })
                        )}">${icon.info('w-5 h-5 text-amber-200')}<span>View Full Official Advisory Content</span>${icon.externalLink('w-5 h-5')}</button>
                    </div>

                    <div class="text-center text-xs text-stone-500 pt-2 pb-6">
                        <p>
                            Note: Information aligns with on-ground practices and seasonal norms. Policies and timings change; follow official temple/administration announcements on the day.
                        </p>
                    </div>

                </div>

    </main>
    ${renderFooter()}
  </div>`;

  return {
    head: {
      title: 'Kedarnath Yatra Advisory: Permits, Routes, Safety',
      description:
        'Comprehensive travel advisory and route planning for Kedarnath Yatra by Naman Darshan, covering permits, trek/pony/helicopter routes, weather readiness, altitude acclimatization, and crowd windows.',
      canonical,
      keywords:
        'Kedarnath Yatra advisory, Kedarnath permit registration, Kedarnath trek route Gaurikund, Kedarnath helicopter booking backup, Kedarnath altitude health safety, Kedarnath stay coordination',
      structuredData: `<script type="application/ld+json">${JSON.stringify(ADVISORY_SCHEMA)}</script>`,
    },
    body,
  };
};
