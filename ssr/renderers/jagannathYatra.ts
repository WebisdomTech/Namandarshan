// SSR for /jagannath-yatra — src/pages/Yatra/JagannathYatra.tsx
//
// Same shape as the Kedarnath advisory page: a hardcoded body plus an advisory
// modal gated on `showFullAdvisory`, which is false on first paint and therefore
// absent from the server markup. The <BookingModal> is a closed Radix dialog.

import { attr, esc } from '../html';
import { icon } from '../icons';
import { renderFooter, renderHeader } from '../shell';
import { renderShareGuide } from '../components/shareGuide';
import { buttonClass } from '../ui';
import type { RenderResult } from '../types';

const PACKAGES = [
  {
    title: 'Puri Divine Darshan',
    duration: '2 Nights / 3 Days',
    highlights: [
      'Day 1: Arrival, Jagannath Darshan, and Puri Beach.',
      'Day 2: Konark Sun Temple and Chandrabhaga Beach.',
      'Day 3: Gundicha Temple and local shopping.',
    ],
  },
  {
    title: 'Odisha Coastal Heritage',
    duration: '4 Nights / 5 Days',
    highlights: [
      'Detailed Jagannath Darshan and Mahaprasad experience.',
      'Excursion to Chilika Lake (Dolphin spotting).',
      'Visit Konark Sun Temple and Raghurajpur art village.',
      'Final prayers at Sakshigopal Temple.',
    ],
  },
];

const ADVISORY_SCHEMA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      '@id': 'https://namandarshan.com/jagannath-yatra#webpage',
      url: 'https://namandarshan.com/jagannath-yatra',
      name: 'Jagannath Puri Darshan — Quick, Respectful, and Supported by Naman Darshan',
      description:
        'Advisory and planning guide for Jagannath Puri Darshan and Rath Yatra viewing, including timing, safety tips, Mahaprasad guidance, and microplans.',
      publisher: {
        '@type': 'Organization',
        name: 'Naman Darshan',
        url: 'https://namandarshan.com',
        sameAs: ['https://www.facebook.com/share/r/19DTG3r947/?mibextid=wwXIfr'],
      },
      mainEntity: {
        '@type': 'Service',
        name: 'Jagannath Puri Darshan & Rath Yatra Assistance',
        provider: { '@type': 'Organization', name: 'Naman Darshan' },
        description:
          'Planning, real-time crowd prompts, and on-ground assistance for a respectful Jagannath Puri Darshan experience.',
      },
    },
    {
      '@type': 'FAQPage',
      '@id': 'https://namandarshan.com/jagannath-yatra#faq',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'Best Time Today?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Generally, early morning just after opening or the afternoon lull. We confirm timings on the day of visit.',
          },
        },
        {
          '@type': 'Question',
          name: 'VIP / Skip-the-Queue Access?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'No guaranteed skip-the-queue anywhere. We provide planning and on-ground assistance only; temple rules apply.',
          },
        },
        {
          '@type': 'Question',
          name: 'Where to Stand for Rath Yatra?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Recommended barriered segments on Bada Danda; a safe-zone map and regroup point will be shared.',
          },
        },
      ],
    },
  ],
};

const dotItem = (strong: string, rest: string): string =>
  `<li class="flex gap-2">
                                    <div class="w-2 h-2 mt-2 rounded-full bg-orange-500 flex-shrink-0"></div>
                                    <span><strong>${esc(strong)}</strong> ${esc(rest)}</span>
                                </li>`;

const mysteryBlock = (heading: string, text: string): string =>
  `<div class="space-y-2">
                                <h3 class="font-serif text-lg font-bold text-amber-950">
                                    ${esc(heading)}
                                </h3>
                                <p class="text-stone-700 leading-relaxed">
                                    ${esc(text)}
                                </p>
                            </div>`;

const packageCard = (pkg: (typeof PACKAGES)[number]): string =>
  `<div class="bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all hover:-translate-y-1 flex flex-col border border-stone-200">
                                    <div class="bg-orange-600 p-4 text-white text-center">
                                        <h3 class="font-bold text-lg">${esc(pkg.title)}</h3>
                                    </div>
                                    <div class="p-6 flex-grow flex flex-col">
                                        <div class="flex items-center gap-2 text-gray-500 mb-4 bg-stone-50 p-2 rounded-lg justify-center">
                                            ${icon.clock('w-4 h-4')}
                                            <span class="font-medium text-sm">${esc(pkg.duration)}</span>
                                        </div>

                                        <ul class="space-y-3 mb-8 flex-grow">
                                            ${pkg.highlights
                                              .map(
                                                (highlight) => `<li class="flex gap-3 text-sm text-gray-600">
                                                    <div class="flex-shrink-0 mt-0.5">${icon.circleCheck('w-4 h-4 text-green-600')}</div>
                                                    <span>${esc(highlight)}</span>
                                                </li>`
                                              )
                                              .join('')}
                                        </ul>

                                        <a href="tel:+919311973199" class="inline-flex items-center justify-center gap-2 text-orange-600 font-bold hover:text-orange-700 transition-colors mb-4">
                                            ${icon.phone('w-5 h-5')}
                                            +91 87969 73199
                                        </a>
                                        <button class="${attr(
                                          buttonClass({
                                            className:
                                              'w-full bg-stone-900 hover:bg-stone-800 text-white font-bold py-4 mt-auto',
                                          })
                                        )}">Inquire Now</button>
                                    </div>
                                </div>`;

export const renderJagannathYatra = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | null> => {
  const body = `<div class="min-h-screen flex flex-col bg-stone-50">
    ${renderHeader(pathname, search)}
    <main class="flex-grow pt-40 md:pt-48 lg:pt-52">
                <div class="relative h-[420px] md:h-[520px] w-full overflow-hidden">
                    <img src="/assets/jagannath_4k.png" alt="Jagannath Puri Darshan Advisory" class="w-full h-full object-cover" />
                    <div class="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-900/60 to-black/40 flex flex-col items-center justify-center text-center text-white p-4">
                        <span class="inline-flex items-center gap-2 rounded-full border border-amber-500/40 bg-amber-500/20 px-4 py-1.5 text-xs md:text-sm font-semibold text-amber-300 mb-4 backdrop-blur-sm">
                            ${icon.sparkles('w-4 h-4 text-amber-400')} Ground Assistance &amp; Live Crowd Advisory
                        </span>
                        <h1 class="font-display text-2xl sm:text-3xl md:text-5xl lg:text-6xl font-bold mb-3 md:mb-4 max-w-4xl leading-tight drop-shadow-lg text-stone-100 px-2">
                            ${esc('Jagannath Puri Darshan Advisory – Essential Yatra Guidelines')}
                        </h1>
                        <p class="text-sm sm:text-base md:text-xl font-light max-w-2xl text-stone-200 drop-shadow-md mb-5 md:mb-6 px-3">
                            Personalized crowd routing, Rath Yatra safety zones, official Mahaprasad guidance, and dedicated on-ground coordination.
                        </p>
                        <div class="flex flex-wrap justify-center gap-3 px-3 w-full max-w-2xl mx-auto">
                            <button class="${attr(
                              buttonClass({
                                className:
                                  'bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-bold px-6 sm:px-8 py-3.5 rounded-full shadow-lg text-xs sm:text-sm md:text-base sm:whitespace-nowrap whitespace-normal h-auto text-center max-w-full',
                              })
                            )}">${esc('Plan Your Jagannath Yatra Darshan — Book Now')}</button>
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
                            <span class="text-orange-600 font-medium">Jagannath Yatra Advisory</span>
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



                    <div class="bg-white rounded-3xl p-8 md:p-10 shadow-sm border border-orange-100">
                        <h2 class="font-display text-2xl md:text-3xl font-bold text-orange-900 mb-6">Overview &amp; Heritage of Puri Dham</h2>
                        <p class="text-gray-700 leading-relaxed text-base md:text-lg mb-6">
                            ${esc(
                              'Jagannath Puri is one of India’s four sacred Char Dham pilgrimage sites. Located on the golden coast of the Bay of Bengal in Odisha, it is the holy seat of Lord Jagannath (the Lord of the Universe), worshipped alongside his brother Balabhadra and sister Subhadra.'
                            )}
                        </p>
                        <p class="text-gray-700 leading-relaxed text-base md:text-lg mb-6">
                            Unlike other temples where deities are made of stone or metal, the idols here are crafted from sacred Neem wood (Daru Devta). The city is world-renowned for its spiritual energy, the massive Rath Yatra, and the mystery of the Mahaprasad.
                        </p>

                        <div class="bg-orange-50/80 p-6 rounded-2xl border border-orange-100">
                            <h3 class="font-bold text-xl text-orange-800 mb-3">Spiritual Significance</h3>
                            <ul class="grid md:grid-cols-2 gap-4 text-gray-700 text-sm">
                                ${dotItem('Nilachala Dham:', 'The temple represents the heart of spiritual consciousness.')}
                                ${dotItem('The Living Lord:', 'The Lord eats 56 varieties of food (Chappan Bhog) daily.')}
                                ${dotItem('Mahaprasad:', 'Cooked in earthen pots; said to be supervised by Goddess Lakshmi.')}
                            </ul>
                        </div>
                    </div>

                    <div class="bg-amber-50/90 border border-amber-200 rounded-2xl p-5 md:p-6 shadow-sm space-y-4">
                        <div class="flex flex-col sm:flex-row items-start gap-4">
                            ${icon.shieldAlert('w-7 h-7 text-amber-700 flex-shrink-0 mt-1')}
                            <div class="text-sm text-amber-950 space-y-1 leading-relaxed flex-grow">
                                <span class="font-bold text-amber-900 text-base block">Official Advisory</span>
                                <p>
                                    <strong>Note:</strong> This information is advisory and aligned with official sources. Final entry, timings, and policies are subject to local administration and temple rules. We do not promise queue-jumping or guaranteed entry.
                                </p>
                            </div>
                        </div>

                        <div class="pt-3 border-t border-amber-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <span class="text-xs text-amber-900 font-medium flex items-center gap-1.5">
                                ${icon.info('w-4 h-4 text-amber-600 flex-shrink-0')}
                                Official Yatra guidelines, entry slots, dress code &amp; safety rules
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
                                History &amp; Mysteries
                            </h2>
                        </div>
                        <div class="bg-amber-50/70 p-6 md:p-8 rounded-2xl border border-amber-200/60 space-y-6 text-stone-800 leading-relaxed text-sm md:text-base">
                            ${mysteryBlock(
                              'The Legend of Nilamadhav',
                              'Before the grand temple existed, Lord Jagannath was worshipped in secret as Nilamadhav by a tribal chief. King Indradyumna later discovered the deity and was instructed by a divine voice to carve new idols from a sacred log found floating in the sea.'
                            )}

                            ${mysteryBlock(
                              'Nabakalebara: The Ritual of Rebirth',
                              'Every 12 to 19 years, the old idols are buried, and new ones are carved from specific Neem trees. During a secret midnight ceremony, a mysterious “Life Force” (Brahma Padartha) is transferred from the old idol to the new one by a blindfolded priest.'
                            )}

                            ${mysteryBlock(
                              'The Living Kitchen',
                              'The temple kitchen uses a unique cooking method where seven earthen pots are stacked over a single fire, and the top-most pot cooks first—a divine defiance of physics.'
                            )}
                        </div>
                    </div>

                    <div class="text-center space-y-4 py-4 max-w-2xl mx-auto">
                        <h3 class="font-serif text-2xl md:text-3xl font-bold text-amber-950">
                            Experience divine ease with Guided Darshan Assistance
                        </h3>
                        <p class="text-stone-600 text-sm md:text-base leading-relaxed">
                            ${esc(
                              'A knowledgeable Pandit Ji will accompany you, guide you through the temple, and share insights about the temple’s history and significance, prioritizing tranquility and reverence.'
                            )}
                        </p>
                        <div class="pt-2">
                            <button class="${attr(
                              buttonClass({
                                className:
                                  'bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-orange-700 text-white font-bold px-8 py-3.5 rounded-full text-base shadow-md',
                              })
                            )}">Start Your Yatra</button>
                        </div>
                    </div>

                    <div class="bg-stone-100 py-12 rounded-3xl p-6 md:p-10">
                        <div class="text-center mb-8">
                            <h2 class="font-display text-3xl md:text-4xl font-bold text-gray-900 mb-3">Available Yatra Packages</h2>
                            <div class="h-1 w-20 bg-orange-500 mx-auto rounded-full"></div>
                        </div>

                        <div class="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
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

                    <div class="text-center text-xs text-stone-500 pt-4 pb-6">
                        <p>
                            Note: This information is advisory and aligned with official sources. Final entry, timings, and policies are subject to local administration and temple rules. We do not promise queue-jumping or guaranteed entry.
                        </p>
                    </div>

                </div>

    </main>
    ${renderFooter()}
  </div>`;

  return {
    head: {
      title: 'Jagannath Puri Darshan: Safe, Respectful Planning',
      description:
        'Advisory and planning guide for Jagannath Puri Darshan and Rath Yatra viewing, including timing, safety tips, Mahaprasad guidance, and microplans.',
      canonical,
      keywords:
        'Jagannath Puri Darshan, Jagannath Puri Rath Yatra 2026, Jagannath Temple Guided Darshan Assistance, Puri Darshan advisory, Mahaprasad Jagannath Puri, Jagannath Yatra crowd guide',
      structuredData: `<script type="application/ld+json">${JSON.stringify(ADVISORY_SCHEMA)}</script>`,
    },
    body,
  };
};
