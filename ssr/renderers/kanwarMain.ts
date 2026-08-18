// SSR for /kanwar-yatra
//   src/pages/Yatra/Kanwar Yatra/KanwarYatra.tsx
//
// Two pieces of client state, neither of which renders anything on first paint:
// the ?form= booking modal (a Radix dialog, closed) and `showFullAdvisory`
// (false, so the advisory popup is absent from the initial tree).

import { attr, esc } from '../html';
import { icon, sized } from '../icons';
import { renderFooter, renderHeader } from '../shell';
import { exploreByTopic } from './kanwarShared';
import type { RenderResult } from '../types';

const WHITE = ' style="color: rgb(255, 255, 255);"';

const HERO_STEPS = [
  'Collect Ganga Jal at the ghat',
  'Carry the Kavad without a halt',
  'Reach the Shiva temple',
  'Offer Jal & Bel Patra',
];

const HERO_BULLETS = [
  'Official Advisory &amp; Route Safety',
  'Verified Shravan 2026 Dates',
  'Route Maps &amp; Rest Camps',
  'At-Home Jalabhishek Guide',
];

const SUITABILITY: Array<[string, string, string, string]> = [
  [
    'Healthy adults (18–50) wanting the full walking experience',
    'Well suited',
    'text-emerald-700',
    'Build up walking stamina beforehand; attempt Dak Kanwar only with prior experience.',
  ],
  [
    'First-time or occasional walkers',
    'Suited, with planning',
    'text-emerald-700',
    'Choose a shorter route (e.g., Sultanganj–Deoghar, 105 km) and walk with an organized group.',
  ],
  [
    'Older adults or chronic conditions',
    'Vehicle kanwar recommended',
    'text-amber-700',
    'Fully valid devotionally; kavad must still not touch the ground. Consult a doctor first.',
  ],
  [
    'Pregnant women',
    'Consult a doctor first',
    'text-amber-700',
    'Participation norms vary by tradition; medical clearance advised.',
  ],
  [
    'Children',
    'With adult supervision only',
    'text-amber-700',
    'Best suited to shorter local routes or symbolic participation.',
  ],
  [
    'Unable to travel at all',
    'At-home or local-temple jalabhishek',
    'text-emerald-700',
    'Equally valid devotionally.',
  ],
];

const DATE_ROWS: Array<[string, string]> = [
  ['Yatra Begins', '30 July 2026'],
  ['Shravan Shivratri', '11 August 2026'],
  ['Shravan Ends', '29 August 2026'],
  ['Calendar followed', 'Purnimanta (North)'],
];

const ROUTE_ROWS: Array<[string, string]> = [
  ['Haridwar → Delhi', '220 km'],
  ['Haridwar → Meerut', '110 km'],
  ['Sultanganj → Deoghar', '105 km'],
  ['Haridwar → Neelkanth', '15 km'],
];

const RULES = [
  'Carry a valid ID at all times during the yatra.',
  'Kanwar height restrictions apply on most official routes.',
  'Sharp objects and weapons are strictly prohibited.',
  'Loudspeakers are permitted only within set decibel limits.',
];

const FAQS: Array<[string, string]> = [
  [
    'When does Kanwar Yatra 2026 start',
    'The yatra begins on 30 July 2026, with Shravan Shivratri falling on 11 August.',
  ],
  [
    'Can anyone join the yatra?',
    "Yes. Anyone can join the Kanwar Yatra, provided they are physically fit and follow the pilgrimage's rules and traditions.Is it safe to do the Kanwar Yatra alone?Yes, but traveling with a group is recommended. If you go alone, follow official routes, stay alert, and follow local safety guidelines.",
  ],
  [
    'Who can participate in Kanwar Yatra 2026?',
    'Any Hindu devotee who observes the required vrats and is physically fit for the walk can join. There is no formal registration for most routes, though some state governments run camp enrollment for support services. Women may participate; norms around menstruation vary by tradition — confirm with your group or destination temple.',
  ],
  [
    'What is a Dak Kanwar?',
    'A Dak Kanwar is a devotee who walks the entire route — from the Ganga ghat to the Shiva temple — in one continuous stretch without stopping, often covering 100+ km in 24–30 hours. Dak kanwariyas are given right of way; major roads along their routes are closed to vehicles.',
  ],
  [
    'How much does Kanwar Yatra 2026 cost?',
    'Many camps along major routes provide free food and basic shelter, run by local trusts and organisations. Personal costs include transport to the ghat, the kavad and samagri (roughly Rs. 200–2,000), and any meals purchased along the route.',
  ],
  [
    'Can I do Kanwar Yatra by vehicle?',
    'Yes. A vehicle kanwar is valid — especially for those unable to walk due to age or health. The kavad is kept in the vehicle and must still not touch the ground. Some traditions require a symbolic walk at the start and end.',
  ],
  [
    'What medical support is available on major routes?',
    'State governments deploy medical camps, ambulances, and police every few kilometres on major routes such as Haridwar–Meerut and Sultanganj–Deoghar. Carry basic first aid and hydrate consistently.',
  ],
  [
    'What if I cannot make the yatra this year?',
    'You can perform jalabhishek at your nearest Shiva temple or at home during Shravan. Procure Ganga jal, set up or visit a Shiva lingam, and offer the jal with bel patra and dhatura flowers.',
  ],
];

const QUICK_LINKS: Array<{ iconSvg: string; label: string; desc: string; to: string }> = [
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
    iconSvg: sized(icon.hotel(), 18),
    label: 'Stays & Dharamshalas',
    desc: 'Verified hotels, ashrams & dharamshalas.',
    to: '/kanwar-yatra-2026/stays',
  },
  {
    iconSvg: sized(icon.droplets(), 18),
    label: 'At-Home Jalabhishek',
    desc: "Can't travel? Do it from home.",
    to: '/kanwar-yatra-2026/at-home-jalabhishek',
  },
  {
    iconSvg: sized(icon.landmark(), 18),
    label: 'Temple Guide',
    desc: 'Darshan timings & dress code.',
    to: '/temples',
  },
];

/** The sidebar picks a gradient by matching a substring of the card label. */
const quickLinkGradient = (label: string): string => {
  if (label.includes('Dates')) return 'from-amber-500 via-orange-500 to-red-500';
  if (label.includes('Route')) return 'from-red-600 via-orange-600 to-amber-500';
  if (label.includes('Stays')) return 'from-orange-500 via-amber-500 to-yellow-600';
  if (label.includes('Jalabhishek')) return 'from-yellow-500 via-amber-500 to-orange-500';
  if (label.includes('Temple')) return 'from-orange-600 via-red-500 to-rose-600';
  return 'from-orange-500 via-amber-500 to-yellow-600';
};

/** <Button> resolves to this exact class string after cva + tailwind-merge. */
const ADVISORY_BUTTON_CLASS =
  'whitespace-nowrap ring-offset-background duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 bg-primary hover:bg-primary/90 hover:shadow-lg h-10 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white font-semibold text-xs md:text-sm px-5 py-2.5 rounded-xl shadow-md transition-all flex items-center justify-center gap-2';

/** The Official Advisory panel, rendered once mid-article and once at the end. */
const advisoryPanel = (extraClass: string): string =>
  `<div class="${attr(`bg-amber-50/90 border border-amber-200 rounded-2xl p-5 md:p-6 shadow-sm space-y-4${extraClass}`)}">
              <div class="flex flex-col sm:flex-row items-start gap-4">
                <div class="w-8 h-8 rounded-full bg-amber-500 text-white flex items-center justify-center font-bold text-sm flex-shrink-0 mt-0.5">
                  !
                </div>
                <div class="text-sm text-amber-950 space-y-1 leading-relaxed flex-grow">
                  <span class="font-bold text-amber-900 text-base block">Official Advisory</span>
                  <p>
                    <strong>Note:</strong> ${esc('This information is advisory and aligned with official sources. Final entry, timings, and policies are set by local administration and temple authorities. We never promise queue-jumping or guaranteed entry.')}
                  </p>
                </div>
              </div>

              <div class="pt-3 border-t border-amber-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <span class="text-xs text-amber-900 font-medium flex items-center gap-1.5">
                  ${icon.info('w-4 h-4 text-amber-600 flex-shrink-0')}
                  ${esc('Official route guidelines, water offerings, stay protocols & safety advisories')}
                </span>
                <button class="${attr(ADVISORY_BUTTON_CLASS)}">
                  <span>View Full Official Advisory Content</span>
                  ${icon.externalLink('w-4 h-4')}
                </button>
              </div>
            </div>`;

const ADVISORY_SCHEMA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      '@id': 'https://namandarshan.com/kanwar-yatra',
      url: 'https://namandarshan.com/kanwar-yatra',
      name: 'Kanwar Yatra — Safe Darshan and Route Planning with Naman Darshan',
      description:
        'Advisory and route planning guide for Kanwar Yatra, including live route notes, time bands, safety protocols, family care, and assistance.',
      publisher: {
        '@type': 'Organization',
        name: 'Naman Darshan',
        url: 'https://namandarshan.com',
      },
      mainEntity: {
        '@type': 'Service',
        name: 'Kanwar Yatra Safe Darshan & Route Planning Assistance',
        provider: {
          '@type': 'Organization',
          name: 'Naman Darshan',
        },
        description:
          'Route planning, real-time flow alerts, safe exits, and on-ground guidance for Kanwar Yatra pilgrims.',
      },
    },
    {
      '@type': 'FAQPage',
      '@id': 'https://namandarshan.com/kanwar-yatra',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'Can you guarantee fast darshan?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'No. We provide respectful planning and on-ground assistance. Temple and administration rules prevail.',
          },
        },
        {
          '@type': 'Question',
          name: 'Best time today?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'We confirm day-of shoulder windows and route you accordingly.',
          },
        },
        {
          '@type': 'Question',
          name: 'Where to stand?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'We share a safe-zone map and a fixed regroup point.',
          },
        },
      ],
    },
  ],
};

export const renderKanwarYatra = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | null> => {
  const body = `<div class="min-h-screen flex flex-col bg-stone-50">
    ${renderHeader(pathname, search)}

    <main class="flex-grow">
        <section class="relative overflow-hidden bg-stone-950 pt-32 pb-20 md:pt-40 md:pb-28">
  <div class="absolute inset-0 z-0">
    <img src="/assets/The_Main_Kanwar.jpeg" alt="Kanwariyas carrying kavad on the Haridwar route during Kanwar Yatra" class="hidden md:block w-full h-full object-cover" />
    <img src="/assets/BgKanwarYatraRoutesSmall.jpg" alt="Kanwar Yatra packing essentials" class="block md:hidden w-full h-full object-cover" />
    <div class="absolute inset-0 bg-gradient-to-r from-black/70 via-black/45 to-transparent z-10"></div>
  </div>

  <div class="relative z-20 max-w-6xl mx-auto px-4 sm:px-6 grid lg:grid-cols-[1.2fr_0.8fr] gap-12 items-center">
    <div>
      <div class="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-4 py-1.5 text-xs font-semibold text-amber-300 mb-6">
        <span class="text-amber-400">★</span>
        Trusted by lakhs of kanwariyas every Shravan
      </div>

      <h1 class="font-serif text-4xl md:text-5xl lg:text-6xl font-bold leading-tight text-white mb-6 drop-shadow-[0_4px_12px_rgba(0,0,0,0.85)]">
        ${esc('Kanwar Yatra —')}${' '}
        <span class="bg-gradient-to-r from-amber-300 via-orange-400 to-rose-400 bg-clip-text text-transparent font-extrabold">
          Safe Darshan &amp; Route Planning
        </span>${' '}
        with Naman Darshan
      </h1>

      <p class="text-lg text-orange-50/90 leading-relaxed mb-8 max-w-xl drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]">
        ${esc('Everything a kanwariya needs to plan the journey — dates, routes, live alerts, personalized microplans, and on-ground safety assistance.')}
      </p>

      <div class="flex flex-col sm:flex-row sm:items-center gap-3 mb-8 w-full max-w-md sm:max-w-none">
        <button class="relative inline-flex items-center justify-center gap-2 font-semibold text-sm px-5 py-3 sm:px-6 sm:py-3.5 rounded-full whitespace-nowrap bg-gradient-to-r from-amber-600 via-orange-500 to-red-600 shadow-lg shadow-orange-500/40 animate-pulse hover:animate-none transition w-full sm:w-auto"${WHITE}>
          <span class="text-white"${WHITE}>Join Kanwar Yatra</span>
          ${sized(icon.arrowRight('', WHITE), 16)}
        </button>
        <a href="/kanwar-yatra-2026/at-home-jalabhishek" class="inline-flex items-center justify-center text-amber-900 bg-white font-semibold text-sm px-5 py-3 sm:px-6 sm:py-3.5 rounded-full border border-stone-300 hover:bg-stone-50 transition whitespace-nowrap w-full sm:w-auto text-center">
          Jalabhishek from Home
        </a>
        <a href="/kanwar-yatra-2026/stays" class="inline-flex items-center justify-center font-semibold text-sm px-5 py-3 sm:px-6 sm:py-3.5 rounded-full shadow-lg transition whitespace-nowrap w-full sm:w-auto text-center bg-[#D77E1E] hover:bg-[#b86a16]"${WHITE}>
          <span class="text-white"${WHITE}>Book Stays &amp; Hotels</span>
        </a>
      </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 text-sm text-amber-100 font-semibold drop-shadow-[0_1.5px_3px_rgba(0,0,0,0.9)] max-w-xl">
                ${HERO_BULLETS.map(
                  (label) =>
                    `<span class="flex items-center gap-2">
                  <span class="h-1.5 w-1.5 rounded-full bg-amber-500 flex-shrink-0"></span>
                  ${label}
                </span>`
                ).join('\n                ')}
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
                ${HERO_STEPS.map(
                  (step, i) =>
                    `<div class="flex items-center gap-3 rounded-xl bg-amber-50 px-4 py-3 text-sm font-medium text-stone-800"><span class="flex-shrink-0 h-6 w-6 rounded-full bg-white text-amber-700 text-xs font-bold flex items-center justify-center border border-amber-200">${i + 1}</span>${esc(step)}</div>`
                ).join('')}
              </div>

              <button class="w-full flex items-center justify-between gap-2 rounded-xl bg-stone-900 text-white font-semibold px-5 py-3.5 hover:bg-stone-800 transition">
                Book Your Yatra Support
                ${sized(icon.arrowRight(), 18)}
              </button>
            </div>
          </div>
        </section>

        <div class="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 lg:grid-cols-[280px_1fr_240px] gap-8 items-start">
          <aside class="hidden lg:block sticky top-40 md:top-48 lg:top-52 self-start z-20">
            <div class="space-y-3 pr-1">
              <div class="text-xs uppercase tracking-widest font-extrabold text-[#D77E1E] mb-2 px-1">
                Accommodations
              </div>

              <a href="/kanwar-yatra-2026/stays" class="group block rounded-2xl bg-gradient-to-br from-amber-600 via-orange-500 to-red-600 p-4 text-white shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative overflow-hidden border border-white/10">
                <div class="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full blur-2xl -mr-6 -mt-6 group-hover:bg-white/20 transition-colors"></div>
                <div class="h-9 w-9 rounded-xl bg-white/20 text-white flex items-center justify-center mb-3 group-hover:scale-110 transition-transform shadow-sm">
                  ${sized(icon.hotel(), 18)}
                </div><div class="font-serif font-black text-white text-base mb-1 flex items-center gap-1.5">Kanwar Yatra Stays<span class="inline-flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span></div><p class="text-white/90 text-[11px] leading-snug mb-2 font-sans">Verified hotels, ashrams &amp; dharamshalas for pilgrims.</p><span class="text-white font-bold text-xs inline-flex items-center gap-1 font-sans group-hover:translate-x-1 transition-transform">Explore Stays ${sized(icon.arrowRight(), 13)}</span>
              </a>

              <div class="space-y-3 pt-1">
                <div class="group rounded-2xl bg-gradient-to-br from-orange-500 via-red-500 to-rose-600 p-4 text-white shadow-md hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between relative overflow-hidden border border-white/10">
                  <div class="absolute top-0 right-0 w-20 h-20 bg-white/5 rounded-full blur-xl pointer-events-none"></div>
                  <div>
                    <span class="inline-block bg-white/20 backdrop-blur-sm text-white text-[9px] font-extrabold px-2 py-0.5 rounded-full mb-2 uppercase tracking-wider">
                      Starting Point
                    </span>
                    <h4 class="font-serif text-sm font-bold text-white mb-1 group-hover:text-amber-200 transition-colors">Stays in Haridwar</h4>
                    <p class="text-white/95 text-[10px] leading-snug mb-3 line-clamp-2">
                      Find clean hotels, ashrams, and community dharamshalas near Har Ki Pauri and bathing ghats in Haridwar.
                    </p>
                  </div>
                  <a href="/kanwar-yatra-2026/stays/haridwar" class="text-white font-bold text-xs hover:text-amber-200 flex items-center gap-1 mt-auto font-sans group-hover:translate-x-1 transition-transform">
                    Explore Haridwar Stays ${sized(icon.arrowRight(), 13)}
                  </a>
                </div>

                <div class="group rounded-2xl bg-gradient-to-br from-red-600 via-orange-600 to-amber-500 p-4 text-white shadow-md hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between relative overflow-hidden border border-white/10">
                  <div class="absolute top-0 right-0 w-20 h-20 bg-white/5 rounded-full blur-xl pointer-events-none"></div>
                  <div>
                    <span class="inline-block bg-white/20 backdrop-blur-sm text-white text-[9px] font-extrabold px-2 py-0.5 rounded-full mb-2 uppercase tracking-wider">
                      Destination Point
                    </span>
                    <h4 class="font-serif text-sm font-bold text-white mb-1 group-hover:text-amber-200 transition-colors">Stays in Deoghar</h4>
                    <p class="text-white/95 text-[10px] leading-snug mb-3 line-clamp-2">
                      Book convenient stays adjacent to Baba Baidyanath Dham temple for smooth jalabhishek and rest.
                    </p>
                  </div>
                  <a href="/kanwar-yatra-2026/stays/deoghar" class="text-white font-bold text-xs hover:text-amber-200 flex items-center gap-1 mt-auto font-sans group-hover:translate-x-1 transition-transform">
                    Explore Deoghar Stays ${sized(icon.arrowRight(), 13)}
                  </a>
                </div>
              </div>
            </div>
          </aside>

          <div class="min-w-0 space-y-10">
            <div class="text-xs uppercase tracking-widest font-semibold text-amber-700 mb-2 pt-4">
              What is Kanwar Yatra
            </div>
            <h2 class="font-serif text-3xl font-bold text-stone-900 mb-4">
              What is Kanwar Yatra? History &amp; Significance
            </h2>
            <p class="text-stone-700 leading-relaxed mb-4">
              ${esc("Kanwar Yatra is one of Hinduism's largest annual pilgrimages, observed every month of Shravan (July–August) in the Hindu calendar. Devotees — popularly called kanwariyas — walk from their hometowns to the nearest Ganga ghat, collect sacred water in clay or brass pots hung from a decorated bamboo pole (the kanwar), and carry it back on foot to perform jalabhishek: the ritual anointing of a Shiva lingam. The tradition is rooted in the legend of Samudra Manthan, the cosmic churning of the ocean, when the god Shiva drank the deadly Halahala poison to protect all creation. Offering Ganga jal — the holiest of waters — to the Shiva lingam is an act of devotion, gratitude, and atonement.")}
            </p>

            <p class="text-stone-700 leading-relaxed mb-6">
              ${esc('The yatra draws the greatest crowds during Sawan Shivratri, when the offering of Ganga jal is considered most auspicious. Participants wear saffron or white, chant "Bol Bam" throughout the journey, and often cover more than 100 kilometers on bare feet. Among the most revered forms of the yatra is the Dak Kanwar, where a devotee walks the entire route — from ghat to temple — without stopping, sometimes completing over 100 km in a single stretch of 24–36 hours. The kavad must not touch the ground from the moment the water is collected until it is offered.')}
            </p>

            ${advisoryPanel(' my-8')}

            <div class="text-xs uppercase tracking-widest font-semibold text-amber-700 mb-2">
              Before You Begin
            </div>
            <h2 class="font-serif text-3xl font-bold text-stone-900 mb-4">
              Who Should Undertake Kanwar Yatra?
            </h2>
            <p class="text-stone-700 leading-relaxed mb-6">
              ${esc('Kanwar Yatra is open to any Hindu devotee, but it is a physically demanding pilgrimage and not equally suited to everyone. Use this as a general guide — not a substitute for medical advice or guidance from your group leader or sampraday.')}
            </p>

            <div class="overflow-x-auto mb-14 rounded-xl border border-stone-200">
              <table class="w-full text-left border-collapse text-sm">
                <thead>
                  <tr class="bg-stone-900 text-white">
                    <th class="px-4 py-3 font-semibold">Profile</th>
                    <th class="px-4 py-3 font-semibold">Suitability</th>
                    <th class="px-4 py-3 font-semibold">Notes</th>
                  </tr>
                </thead>
                <tbody>
                  ${SUITABILITY.map(
                    ([profile, verdict, colour, note]) =>
                      `<tr class="odd:bg-white even:bg-stone-50 border-t border-stone-200"><td class="px-4 py-3 align-top">${esc(profile)}</td><td class="${attr(`px-4 py-3 align-top font-semibold ${colour}`)}">${esc(verdict)}</td><td class="px-4 py-3 align-top text-stone-600">${esc(note)}</td></tr>`
                  ).join('')}
                </tbody>
              </table>
            </div>

            <div class="text-xs uppercase tracking-widest font-semibold text-amber-700 mb-2">
              2026 Dates at a Glance
            </div>
            <h2 class="font-serif text-3xl font-bold text-stone-900 mb-4">
              ${esc('Kanwar Yatra 2026 Dates — Shravan Maas Calendar')}
            </h2>
            <p class="text-stone-700 leading-relaxed mb-6">
              ${esc('Kanwar Yatra 2026 spans the full month of Shravan in Vikram Samvat 2083. The most auspicious day for jalabhishek is Sawan Shivratri. All dates below are given in both the Gregorian and Vikram Samvat calendar systems.')}
            </p>

            <div class="overflow-x-auto mb-14 rounded-xl border border-stone-200">
              <table class="w-full text-left border-collapse text-sm">
                <tbody>
                  ${DATE_ROWS.map(
                    ([field, value]) =>
                      `<tr class="odd:bg-white even:bg-stone-50 border-t border-stone-200"><td class="px-4 py-3 font-medium text-stone-800">${esc(field)}</td><td class="px-4 py-3 text-stone-600">${esc(value)}</td></tr>`
                  ).join('')}
                </tbody>
              </table>
            </div>

            <div class="border-l-4 border-amber-600 bg-amber-50 rounded-r-lg px-5 py-4 text-stone-700 mb-14">
              <strong class="text-stone-900">Important:</strong> ${esc('Dates may vary by regional panchang and temple tradition. Always confirm the exact dates with your local priest or the destination temple before beginning your yatra.')}
            </div>

            <div class="text-xs uppercase tracking-widest font-semibold text-amber-700 mb-2">
              Major Routes Overview
            </div>
            <h2 class="font-serif text-3xl font-bold text-stone-900 mb-4">
              ${esc('Major Kanwar Yatra Routes 2026 — Overview')}
            </h2>
            <p class="text-stone-700 leading-relaxed mb-6">
              ${esc('Kanwar Yatra routes fan out from Ganga ghats across northern India. The table below lists the most traveled routes. Each route has a dedicated full guide with maps, rest camps, medical posts, and road closure schedules.')}
            </p>

            <div class="mb-14">
              <img src="/KANWARYATRA2.png" alt="Kanwariyas carrying kavad on the Haridwar route during Kanwar Yatra" width="700" class="w-full h-auto rounded-2xl shadow-xl object-cover border border-stone-200" />
            </div>

            <div class="overflow-x-auto mb-6 rounded-xl border border-stone-200">
              <table class="w-full text-left border-collapse text-sm">
                <thead>
                  <tr class="bg-stone-900 text-white">
                    <th class="px-4 py-3 font-semibold">Route</th>
                    <th class="px-4 py-3 font-semibold">Distance</th>
                    <th class="px-4 py-3 font-semibold">Guide</th>
                  </tr>
                </thead>
                <tbody>
                  ${ROUTE_ROWS.map(
                    ([route, distance]) =>
                      `<tr class="odd:bg-white even:bg-stone-50 border-t border-stone-200"><td class="px-4 py-3 font-semibold text-stone-900">${esc(route)}</td><td class="px-4 py-3 text-stone-600">${esc(distance)}</td><td class="px-4 py-3 text-stone-600">
                      <a href="#" class="text-orange-600 hover:underline font-medium">
                        View guide →
                      </a>
                    </td></tr>`
                  ).join('')}
                </tbody>
              </table>
            </div>

            <div class="text-xs uppercase tracking-widest font-semibold text-amber-700 mb-2">
              Before You Go
            </div>
            <h2 class="font-serif text-3xl font-bold text-stone-900 mb-4">
              Rules &amp; What to Carry
            </h2>

            <ul class="space-y-4 mb-6">
              ${RULES.map(
                (item) =>
                  `<li class="flex gap-3 items-start"><span class="flex-shrink-0 w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mt-0.5"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M5 13l4 4L19 7"></path></svg></span><p class="text-stone-700 leading-relaxed">${esc(item)}</p></li>`
              ).join('')}
            </ul>

            <div class="border-l-4 border-amber-600 bg-amber-50 rounded-r-lg px-5 py-4 text-stone-700 mb-14 italic">
              ${esc('Rules above are based on prior years — always confirm locally before you travel, as 2026 notifications may differ.')}
            </div>

            <div class="border-l-4 border-amber-600 bg-amber-50 rounded-r-lg px-5 py-4 text-stone-700 mb-14">
              <strong class="text-stone-900">Confirm locally:</strong> ${esc('Rules and specific requirements vary by regional tradition and individual sampraday. Verify with your group leader or the destination temple before departure.')}
              <br />
              <strong class="text-stone-900">Full samagri list, item descriptions, and where to buy:</strong>${' '}
              <a href="/kanwar-yatra-2026/samagri" class="text-amber-700 font-semibold underline decoration-amber-300 underline-offset-2 hover:text-amber-800">
                Samagri
              </a>
            </div>

            ${exploreByTopic('grid grid-cols-1 md:grid-cols-2 gap-5 mb-14')}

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

            <div class="text-xs uppercase tracking-widest font-semibold text-amber-700 mb-2">
              Frequently Asked Questions
            </div>
            <h2 class="font-serif text-3xl font-bold text-stone-900 mb-4">
              ${esc('Kanwar Yatra 2026 — Frequently Asked Questions')}
            </h2>
            <p class="text-stone-700 leading-relaxed mb-2">
              ${esc('These are the most-searched questions about Kanwar Yatra 2026, answered plainly.')}
            </p>

            <div class="mb-14">
              ${FAQS.map(
                ([q, a]) =>
                  `<div class="border-b border-stone-200 py-6 first:pt-0"><div class="font-semibold text-lg text-stone-900 mb-2">${esc(q)}</div><p class="text-stone-600 leading-relaxed">${esc(a)}</p></div>`
              ).join('')}
            </div>
          </div>

          <aside class="hidden lg:block sticky top-40 md:top-48 lg:top-52 self-start z-20">
            <div class="space-y-3 pr-1">
              <div class="text-xs uppercase tracking-widest font-extrabold text-[#D77E1E] mb-2 px-1">
                Quick Links
              </div>
              ${QUICK_LINKS.map(
                (link) =>
                  `<a href="${attr(link.to)}" class="${attr(
                    `group block rounded-2xl bg-gradient-to-br ${quickLinkGradient(link.label)} p-4 text-white shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative overflow-hidden border border-white/10`
                  )}"><div class="absolute -top-10 -left-10 w-24 h-24 bg-white/10 rounded-full blur-xl pointer-events-none"></div><div class="absolute -bottom-10 -right-10 w-32 h-32 bg-black/10 rounded-full blur-lg pointer-events-none"></div><div class="h-9 w-9 rounded-xl bg-white/20 text-white flex items-center justify-center mb-3 transition-all duration-300 group-hover:scale-110 shadow-sm">${link.iconSvg}</div><div class="font-serif font-bold text-white text-xs mb-1 group-hover:text-amber-200 transition-colors">${esc(
                    link.label
                  )}</div><p class="text-white/85 text-[10px] leading-snug mb-2.5 line-clamp-2">${esc(
                    link.desc
                  )}</p><span class="text-white font-bold text-[11px] inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform">Explore ${sized(
                    icon.arrowRight(),
                    11
                  )}</span></a>`
              ).join('')}

              <button class="w-full rounded-2xl bg-gradient-to-br from-amber-600 to-[#D77E1E] text-white font-semibold text-sm px-4 py-4 shadow-lg shadow-orange-500/30 hover:shadow-orange-500/50 transition">
                Book Yatra Support →
              </button>
            </div>
          </aside>
        </div>

        <div class="max-w-4xl mx-auto px-4 mt-12">
          ${advisoryPanel('')}
        </div>

        <div class="bg-gradient-to-br from-amber-600 to-rose-800 py-16 px-4 mt-12">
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
              Do Jalabhishek from Home →
            </a>
          </div>
        </div>
    </main>

    ${renderFooter()}
  </div>`;

  return {
    head: {
      title: 'Kanwar Yatra Darshan & Safe Route Planning',
      description:
        'Advisory and route planning guide for Kanwar Yatra, including live route notes, time bands, safety protocols, family care, and assistance.',
      canonical,
      keywords:
        'kanwar yatra 2026, kanwar yatra date 2026, kanwar yatra safe route planning, kanwar yatra darshan assistance, sawan shivratri 2026, kanwar yatra routes, jalabhishek at home',
      structuredData: `<script type="application/ld+json">${JSON.stringify(ADVISORY_SCHEMA)}</script>`,
    },
    body,
  };
};
