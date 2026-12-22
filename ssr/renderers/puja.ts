// SSR for the Puja listing.
//
// Source of truth:
//   listing  src/pages/Puja/index.tsx + src/pages/Puja/components/PujaCard.tsx
//   API      GET /api/pujas
//
// Notes on fidelity:
//  - The hero is an embla carousel; embla keeps every slide in the DOM, so all four
//    slides (each with its own H1) are rendered, matching the hydrated DOM.
//  - The deity filter modal and the "Active Filters" chips only exist once a filter
//    is applied, so neither appears in the initial render.
//  - PujaCard's CTA is a <button> that navigates imperatively, not a link — kept as a
//    button so the server and client link sets agree.

import { attr, esc, mapJoin } from '../html.js';
import { icon } from '../icons.js';
import { button, cn } from '../ui.js';
import { renderFooter, renderHeader } from '../shell.js';
import { asArray, fetchApi } from '../data.js';
import type { RenderResult } from '../types.js';

interface Puja {
  id: string | number;
  slug?: string;
  title: string;
  image: string;
  description: string;
  imageFit?: 'contain' | 'cover';
  location?: string;
  category?: string;
  problemAddressed?: string;
  festival?: string;
  temple?: string;
  isOnline?: boolean;
  isTemple?: boolean;
  isHome?: boolean;
}

const HERO_SLIDES = [
  {
    image: '/assets/shiv Rudrabhishek_Adobe illustrator (1).webp',
    mobileImage: '/assets/1.webp',
    subtitle: 'MAHADEV ARADHANA',
    title: 'Shiv Rudrabhishek',
  },
  {
    image: '/assets/BAJRANG BALI_Adobe illustrator (1).webp',
    mobileImage: '/assets/2.webp',
    subtitle: 'BAJRANG BALI KRIPA',
    title: 'Shri Sunderkand Path',
  },
  {
    image: '/assets/Maha Shakti Tridevi Puja_ Adobe illustrator (1).webp',
    mobileImage: '/assets/file_00000000530c71fd8af971b9a3f87ddb.webp',
    subtitle: 'SHAKTI INVOCATION',
    title: 'Maha Shakti Tridevi Puja',
  },
  {
    image: '/assets/Maha Laxmi Mata Puja_ Adobe illustrator uhd (2).webp',
    mobileImage: '/assets/3.webp',
    subtitle: 'SHRI-ABUNDANCE',
    title: 'Maha laxhmi Mata Puja',
  },
];

const FAQS = [
  [
    'How do I book a Puja?',
    'Choose the puja, click Details & Sankalp, fill the Sankalp form with names, gotra, date preference and submit. Our Seva team will confirm and guide payment.',
  ],
  [
    'What happens after I submit the Sankalp form?',
    'You receive an acknowledgement. The Seva team calls or messages to confirm details, finalize the date/time, and provide payment instructions.',
  ],
  [
    'Will I receive a real video of the puja?',
    'Yes. We provide a recorded video of the puja that includes the Sankalp and chanting of the names and gotra. Live-stream options are available for select pujas.',
  ],
  [
    'What is included in the Shraddha Box?',
    'The Shraddha Box contains prasad, blessed items used in the puja, and a small guide on how to complete any home rituals. Contents vary by puja and are listed on the puja details page.',
  ],
  [
    'How are Gotra names handled in chanting?',
    'Priests chant the gotra and names exactly as provided. For clarity, include phonetic spelling if the name is uncommon. We confirm pronunciations during the Seva team call.',
  ],
  [
    'How do ticket bookings work for special events?',
    'For special events, digital tickets are issued after payment. Tickets include event time, entry instructions, and your booking ID. Present the ticket on arrival or use it for guided entry.',
  ],
];

const BOOKING_STEPS: Array<[string, string]> = [
  [
    '1. Choose a Puja — ',
    'Click Details &amp; Sankalp on the puja card and fill the Sankalp form (devotee name, gotra, names to be chanted, date preference, and any special requests).',
  ],
  [
    '2. Submit Request — ',
    'Submit the form to create a provisional booking request. You will receive an automated acknowledgement email or SMS with a reference number.',
  ],
  [
    '3. Seva Team Contact — ',
    'Our Seva team contacts you to confirm Sankalp details, clarify gotra and name pronunciations, confirm the puja date/time, and explain payment options. They also confirm whether you want a real-time video, recorded video, or both.',
  ],
  [
    '4. Order Booking — ',
    'After confirmation and payment, your booking is finalized. You receive a booking confirmation with a unique order ID and expected puja schedule.',
  ],
  [
    '5. Real Video and Gotra Names — ',
    'On completion, we provide a high-quality recorded video of the puja. The recording includes the priest chanting the Sankalp and the gotra/names you provided. For live-streamed pujas, a link or private viewing window is shared at the scheduled time.',
  ],
  [
    '6. Ticket Bookings — ',
    'For special temple events or limited darshan slots, we issue digital tickets linked to your booking ID. Tickets are delivered via email and can be shown on arrival or used for guided entry where applicable.',
  ],
  [
    '7. Shraddha Box Delivery — ',
    'If you opt for a Shraddha Box, it is prepared with prasad and ritual items blessed during the puja and dispatched to the address you provided. Tracking details are shared after dispatch.',
  ],
  [
    '8. Follow-up — ',
    'After the puja, our Seva team confirms delivery of the video and Shraddha Box, and records any feedback or additional requests for future services.',
  ],
];

const TAG_ROW = (svg: string, text: string, cls: string): string =>
  `<span class="${cls}">${svg}${esc(text)}</span>`;

const infoRow = (svgMarkup: string, content: string): string =>
  `<div class="flex items-center text-gray-500 text-xs font-medium">${svgMarkup}${content}</div>`;

const CATEGORY_SVG =
  '<svg class="w-4 h-4 mr-2 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" /></svg>';
const PROBLEM_SVG =
  '<svg class="w-4 h-4 mr-2 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>';
const FESTIVAL_SVG =
  '<svg class="w-4 h-4 mr-2 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" /></svg>';
const TEMPLE_SVG =
  '<svg class="w-4 h-4 mr-2 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9" /></svg>';
const CTA_ARROW_SVG =
  '<svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>';

/** src/pages/Puja/components/PujaCard.tsx */
export const renderPujaCard = (puja: Puja, index = 0): string => {
  const location = puja.location ?? 'Kashi, Uttar Pradesh';
  const category = puja.category ?? 'Popular Pujas';
  const imageFit = puja.imageFit ?? 'cover';
  const loadingAttr = index < 3 ? 'loading="eager"' : 'loading="lazy"';

  return `<div class="bg-white rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 border border-slate-200 hover:border-orange-200 flex flex-col h-full group">
            <div class="relative h-48 w-full overflow-hidden bg-gray-50">
                <img src="${attr(puja.image)}" alt="${attr(puja.title)}" width="400" height="192" ${loadingAttr} decoding="async" class="w-full h-full object-${attr(imageFit)} transition-transform duration-700 group-hover:scale-105" />
                <div class="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
                    ${
                      puja.isOnline
                        ? TAG_ROW(
                            `<span class="w-1.5 h-1.5 bg-green-400 rounded-full animate-ping"></span>${icon.video('w-3 h-3')}`,
                            'Live Online Puja',
                            'bg-emerald-600/90 backdrop-blur-xs text-white font-extrabold text-[10px] tracking-wide uppercase px-2.5 py-1 rounded-full flex items-center gap-1.5 shadow-md'
                          )
                        : ''
                    }
                    ${
                      puja.isTemple
                        ? TAG_ROW(
                            icon.landmark('w-3 h-3'),
                            'Temple Visit Puja',
                            'bg-amber-600/90 backdrop-blur-xs text-white font-extrabold text-[10px] tracking-wide uppercase px-2.5 py-1 rounded-full flex items-center gap-1.5 shadow-md'
                          )
                        : ''
                    }
                    ${
                      puja.isHome
                        ? TAG_ROW(
                            icon.house('w-3 h-3'),
                            'At-Home Service',
                            'bg-blue-600/90 backdrop-blur-xs text-white font-extrabold text-[10px] tracking-wide uppercase px-2.5 py-1 rounded-full flex items-center gap-1.5 shadow-md'
                          )
                        : ''
                    }
                </div>
            </div>
            <div class="p-5 flex flex-col flex-grow">
                <h3 class="font-display text-xl font-bold text-gray-900 mb-2 leading-tight line-clamp-2">
                    ${esc(puja.title)}
                </h3>
                <p class="text-gray-500 text-sm mb-5 line-clamp-2 leading-relaxed flex-grow">
                    ${esc(puja.description)}
                </p>
                <div class="space-y-2 mb-6">
                    ${infoRow(icon.mapPin('w-4 h-4 mr-2 text-gray-400'), `<span class="truncate">${esc(location)}</span>`)}
                    ${category ? infoRow(CATEGORY_SVG, `<span class="truncate">Category: ${esc(category)}</span>`) : ''}
                    ${
                      category === 'Problem Based Pujas' && puja.problemAddressed
                        ? infoRow(PROBLEM_SVG, `<span class="truncate text-red-600 font-semibold">${esc(puja.problemAddressed)}</span>`)
                        : ''
                    }
                    ${
                      category === 'Festival Pujas' && puja.festival
                        ? infoRow(FESTIVAL_SVG, `<span class="truncate text-indigo-600 font-semibold">${esc(puja.festival)}</span>`)
                        : ''
                    }
                    ${
                      category === 'Temple Wise Pujas' && puja.temple
                        ? infoRow(TEMPLE_SVG, `<span class="truncate text-amber-600 font-semibold">${esc(puja.temple)}</span>`)
                        : ''
                    }
                </div>
                ${button(`VIEW DETAILS \n                    ${CTA_ARROW_SVG}`, {
                  className:
                    'w-full bg-[#D77E1E] hover:bg-orange-600 text-white font-bold text-sm py-6 rounded-lg uppercase tracking-wide flex items-center justify-center gap-2 transition-colors',
                })}
            </div>
        </div>`;
};

const customSelect = (label: string): string =>
  `<div class="relative w-full min-w-0">
                                    <button type="button" class="w-full h-11 px-3 bg-stone-50 border border-stone-200 rounded-xl text-stone-700 font-semibold text-xs md:text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-[#D77E1E] cursor-pointer flex items-center justify-between gap-1 transition-all hover:bg-stone-100">
                                        <span class="truncate">${esc(label)}</span>
                                        ${icon.chevronDown('h-4 w-4 text-stone-500 shrink-0 transition-transform duration-200')}
                                    </button>
                                </div>`;

const heroSlide = (slide: (typeof HERO_SLIDES)[number], index = 0): string => {
  const loadingAttr = index === 0 ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"';
  return `<div role="group" aria-roledescription="slide" class="min-w-0 shrink-0 grow-0 basis-full pl-0 basis-full relative group">
                                        <div class="w-full overflow-hidden relative">
                                            <picture>
                                                <source media="(max-width: 768px)" srcset="${attr(slide.mobileImage || slide.image)}" />
                                                <img src="${attr(slide.image)}" alt="${attr(slide.title)}" ${loadingAttr} decoding="async" class="w-full aspect-[3/4] sm:aspect-[4/5] md:aspect-auto md:h-[500px] lg:h-[600px] object-cover transition-transform duration-1000 group-hover:scale-105" />
                                            </picture>
                                            <div class="absolute inset-0 bg-gradient-to-t from-black/95 via-black/60 to-black/10 md:bg-gradient-to-r md:from-black/90 md:via-black/60 md:to-transparent flex flex-col justify-end pb-20 pt-12 md:justify-center p-5 md:p-12 lg:p-20 items-start">
                                                <span class="text-[#D77E1E] font-extrabold tracking-widest text-xs md:text-sm uppercase mb-2 md:mb-4 bg-[#FFF9F2] px-3 py-1 rounded-full border border-orange-100 shadow-sm animate-pulse">
                                                    ${esc(slide.subtitle)} • ${esc(slide.title)}
                                                </span>
                                                <${index === 0 ? 'h1' : 'h2'} class="font-display text-2xl md:text-5xl lg:text-6xl font-bold text-white mb-3 md:mb-4 leading-tight drop-shadow-md select-none max-w-2xl">
                                                    Sacred Puja Bookings at India's Holiest Temples
                                                </${index === 0 ? 'h1' : 'h2'}>
                                                <p class="text-gray-300 text-xs md:text-sm lg:text-base max-w-xl mb-6 md:mb-8 font-medium leading-relaxed">
                                                    Performed by verified pandits · Video proof guaranteed · Prasad delivered
                                                </p>
                                                <div class="inline-flex items-center gap-x-4 gap-y-1.5 flex-wrap bg-amber-900/70 backdrop-blur-sm border border-amber-500/30 px-5 py-2.5 rounded-full text-xs md:text-sm font-bold text-white shadow-lg mb-6 md:mb-8">
                                                    <span class="text-amber-400">4,200+ Pujas</span>
                                                    <span class="text-white/30 hidden sm:inline">•</span>
                                                    <span class="text-amber-400">500+ Pandits</span>
                                                    <span class="text-white/30 hidden sm:inline">•</span>
                                                    <span class="text-white">Video Proof Guaranteed</span>
                                                </div>
                                                <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full sm:w-auto">
                                                    <button class="bg-[#D77E1E] hover:bg-orange-600 text-white text-xs md:text-sm lg:text-base font-bold py-3 px-6 md:py-3.5 md:px-8 rounded-xl shadow-lg hover:shadow-orange-500/30 transition-all transform hover:-translate-y-0.5 tracking-widest uppercase text-center shrink-0">
                                                        Book a Puja Now
                                                    </button>
                                                    <a href="tel:+919311973199" class="bg-[#107050] hover:bg-[#0c5940] text-white text-xs md:text-sm lg:text-base font-bold py-3 px-6 md:py-3.5 md:px-8 rounded-xl shadow-lg hover:shadow-green-800/30 transition-all transform hover:-translate-y-0.5 tracking-widest uppercase text-center flex items-center justify-center gap-2 shrink-0">
                                                        ${icon.phone('w-4 h-4 md:w-5 md:h-5')}
                                                        Call Us
                                                    </a>
                                                </div>
                                            </div>
                                        </div>
                                    </div>`;
};

const trustBadge = (svg: string, text: string): string =>
  `<div class="flex items-center gap-1.5 md:gap-3">
                                    ${svg}
                                    <span>${esc(text)}</span>
                                </div>`;

const faqItem = (index: number, [question, answer]: string[]): string =>
  `<div data-state="closed" data-orientation="vertical" class="border-b">
                            <h3 data-orientation="vertical" data-state="closed" class="flex">
                                <button type="button" aria-expanded="false" data-state="closed" data-orientation="vertical" class="${attr(
                                  cn(
                                    'flex flex-1 items-center justify-between py-4 font-medium transition-all hover:underline [&[data-state=open]>svg]:rotate-180',
                                    'text-left font-semibold text-lg hover:text-orange-600'
                                  )
                                )}"><span>${esc(question)}</span>${icon.chevronDown('h-4 w-4 shrink-0 transition-transform duration-200')}</button>
                            </h3>
                            <div data-state="closed" hidden class="overflow-hidden text-sm transition-all data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down data-[state=closed]:h-0">
                                <div class="${attr(cn('pb-4 pt-0', 'text-gray-600 leading-relaxed bg-[#FFFBEB] p-4 rounded-md'))}">
                                    ${esc(answer)}
                                </div>
                            </div>
                        </div>`;

export const renderPujaListing = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | null> => {
  const pujas = asArray<Puja>(await fetchApi('/api/pujas'));
  if (pujas.length === 0) return null;

  const body = `<div class="min-h-screen flex flex-col bg-stone-50">
    ${renderHeader(pathname, search)}
    <main class="flex-grow pt-40 md:pt-48 lg:pt-52 pb-16">
                <div class="w-full mb-2 md:mb-8">
                    <div class="relative w-full overflow-hidden shadow-lg border-y border-gray-100 mb-2 md:mb-10 bg-gray-50">
                        <div class="relative w-full" role="region" aria-roledescription="carousel">
                            <div class="overflow-hidden h-full">
                                <div class="flex -ml-4 -ml-0">
                                    ${mapJoin(HERO_SLIDES, heroSlide)}
                                </div>
                            </div>
                        </div>
                        <div class="absolute bottom-0 left-0 right-0 bg-gradient-to-r from-orange-950/95 via-amber-950/95 to-orange-950/95 backdrop-blur-md border-t border-orange-500/20 py-2 px-3 md:py-3.5 md:px-6 z-20">
                            <div class="flex flex-wrap items-center justify-center gap-x-4 md:gap-x-12 gap-y-1 text-[10px] md:text-sm font-bold text-white/90 tracking-wide">
                                ${trustBadge(icon.shieldCheck('w-3.5 h-3.5 md:w-4 h-4 text-orange-400 shrink-0'), 'Secure Payment')}
                                <span class="text-white/30 font-light hidden md:block text-base select-none">•</span>
                                ${trustBadge(icon.video('w-3.5 h-3.5 md:w-4 h-4 text-orange-400 shrink-0'), 'Video Proof')}
                                <span class="text-white/30 font-light hidden md:block text-base select-none">•</span>
                                ${trustBadge(icon.gift('w-3.5 h-3.5 md:w-4 h-4 text-orange-400 shrink-0'), 'Prasad Delivery')}
                                <span class="text-white/30 font-light hidden md:block text-base select-none">•</span>
                                ${trustBadge(icon.users('w-3.5 h-3.5 md:w-4 h-4 text-orange-400 shrink-0'), 'Seva Team')}
                            </div>
                        </div>
                    </div>
                </div>
                <div id="puja-grid" class="container mx-auto px-4 mb-24 scroll-mt-40">
                    <div class="flex items-center justify-between mb-8">
                        <div class="h-1 flex-grow mr-6 bg-gradient-to-l from-orange-200 to-transparent rounded-full hidden md:block"></div>
                        <h2 class="font-display text-2xl md:text-3xl font-bold text-primary whitespace-nowrap flex items-center gap-2 shrink-0 justify-center w-full md:w-auto">
                            <span>🕉️</span><span>Sacred Offerings</span><span>🕉️</span></h2>
                        <div class="h-1 flex-grow ml-6 bg-gradient-to-r from-orange-200 to-transparent rounded-full hidden md:block"></div>
                    </div>
                    <div class="mb-10 w-full max-w-6xl mx-auto bg-white p-4 rounded-2xl shadow-md border border-stone-100">
                        <div class="flex flex-col lg:flex-row items-stretch gap-3 w-full min-w-0">
                            <div class="relative flex-grow lg:flex-grow-[1.5] min-w-0">
                                ${icon.search('absolute left-4 top-1/2 transform -translate-y-1/2 text-stone-400 h-4.5 w-4.5')}
                                <input type="text" placeholder="Search pujas by name, deity or benefits..." value="" class="w-full pl-11 pr-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-[#D77E1E] transition-all font-medium text-sm md:text-base h-11" />
                            </div>
                            <div class="grid grid-cols-2 lg:flex lg:flex-row lg:items-stretch lg:flex-grow gap-2.5 lg:gap-3 w-full lg:w-auto min-w-0">
                                <div class="col-span-1 w-full lg:flex-1 lg:min-w-[140px] relative min-w-0">
                                    <button type="button" class="w-full h-11 px-3 bg-stone-50 border border-stone-200 rounded-xl text-stone-700 font-semibold text-xs md:text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-[#D77E1E] cursor-pointer flex items-center justify-between gap-1 transition-all hover:bg-stone-100">
                                        <span class="truncate">Deity: All</span>
                                        ${icon.chevronDown('h-4 w-4 text-stone-500 shrink-0 transition-transform duration-200')}
                                    </button>
                                </div>
                                <div class="col-span-1 w-full lg:flex-1 lg:min-w-[140px] min-w-0">
                                    ${customSelect('Service: All')}
                                </div>
                                <div class="col-span-1 w-full lg:flex-1 lg:min-w-[140px] min-w-0">
                                    ${customSelect('Category: All')}
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        ${mapJoin(pujas, renderPujaCard)}
                    </div>
                </div>
                <div class="bg-orange-50/50 py-16 mb-16">
                    <div class="container mx-auto px-4 max-w-5xl">
                        <h2 class="font-display text-3xl font-bold text-primary mb-10">How Booking Works</h2>
                        <div class="space-y-6 text-gray-700">
                            ${mapJoin(
                              BOOKING_STEPS,
                              ([label, text]) =>
                                `<p class="leading-relaxed"><span class="font-bold text-gray-900">${label}</span> ${text}</p>`
                            )}
                            <div class="leading-relaxed mt-8">
                                <h2 class="text-3xl font-bold text-gray-900 mb-3">Seva Team Contact</h2>
                                Our Seva team will reach out from an official NAMANDARSHAN number or email. Typical contact steps: confirmation call or WhatsApp message, payment guidance, and final puja schedule confirmation. If you prefer a specific contact method, mention it in the Sankalp form.
                            </div>
                            <div class="leading-relaxed mt-8">
                                <h2 class="text-3xl font-bold text-gray-900 mb-3">Notes on Gotra and Names</h2>
                                Please provide correct spellings and, if possible, phonetic hints for names and gotra to ensure accurate chanting. If you have a family priest or specific tradition, mention it in the Sankalp form and we will accommodate where possible.
                            </div>
                        </div>
                    </div>
                </div>
                <div class="container mx-auto px-4 mb-24 max-w-4xl">
                    <h2 class="font-display text-4xl font-bold text-center text-amber-900 mb-12">
                        Frequently Asked Questions <span class="text-red-600 ml-2">?</span>
                    </h2>
                    <div data-orientation="vertical" class="w-full">
                        ${mapJoin(FAQS, (faq, i) => faqItem(i, faq))}
                    </div>
                </div>
    </main>
    ${renderFooter()}
</div>`;

  return {
    head: {
      // Mirrors the <SEO> props on src/pages/Puja/index.tsx
      title: 'Online Puja & Temple Rituals | Naman Darshan',
      description:
        'Book online pujas performed by experienced priests.',
      keywords: 'Online Puja, Vedic Rituals, E-Puja, Rudrabhishek Online, Hindu Ceremonies',
      canonical,
    },
    body,
    debug: { apiCalls: 1, records: pujas.length },
  };
};
