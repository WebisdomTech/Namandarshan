// SSR for /kanwar-yatra-2026/stays/:slug
//   src/pages/Yatra/Kanwar Yatra/KanwarYatraStayDetails.tsx
//
// The gallery starts on image 0, the FAQ accordion is collapsed, and the
// ?form= booking modal renders nothing while closed, so the first paint is
// fully derivable from the record. An unknown slug falls through to the SPA,
// which owns the "Accommodation Not Found" screen.

import { fetchApi, unwrap } from '../data.js';
import { attr, esc, sanitizeRichTextSsr, stripHtmlToText } from '../html.js';
import { icon, sized } from '../icons.js';
import { renderFooter, renderHeader } from '../shell.js';
import { accordionItem } from './shared.js';
import type { RenderResult } from '../types.js';

interface RoomType {
  typeName?: string;
  capacity?: string;
  priceRange?: string;
  bestSuitableFor?: string;
}

interface Attraction {
  name?: string;
  distance?: string;
  time?: string;
}

interface Faq {
  question?: string;
  answer?: string;
}

interface Review {
  name?: string;
  rating?: number;
  text?: string;
}

interface StayDetails {
  name: string;
  type: string;
  slug: string;
  temple: string;
  state: string;
  price: number;
  verified?: boolean;
  walkingTime?: string;
  distance?: string;
  subtitle?: string;
  food?: string;
  ac?: string;
  occupancy?: string;
  accessibility?: string;
  images?: string[];
  altTexts?: string[];
  seoTitle?: string;
  seoKeywords?: string;
  h1?: string;
  metaDescription?: string;
  address?: string;
  about?: string;
  whyChoose?: string;
  checkInTime?: string;
  checkOutTime?: string;
  earlyCheckIn?: string;
  lateCheckOut?: string;
  amenities?: string;
  whyBookNaman?: string;
  benefitsNaman?: string;
  rules?: string;
  roomTypes?: RoomType[];
  attractions?: Attraction[];
  faqs?: Faq[];
  reviews?: Review[];
  structuredData?: unknown;
}

/** <Button> classes, resolved through cva + tailwind-merge as React does. */
const BTN_SIDEBAR =
  'inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm ring-offset-background duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 hover:shadow-lg h-10 px-4 w-full bg-white text-orange-700 hover:bg-orange-50 hover:text-orange-900 font-extrabold py-5 rounded-xl shadow-lg transition-all hover:scale-[1.02]';
const BTN_MOBILE =
  'inline-flex items-center justify-center gap-2 whitespace-nowrap ring-offset-background duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 hover:shadow-lg h-10 bg-orange-600 hover:bg-orange-700 text-white font-extrabold py-3.5 px-6 rounded-xl shadow-md transition-transform active:scale-[0.98] text-sm';

/** One white content card with an icon heading and an HTML body from the CMS. */
const richCard = (iconSvg: string, heading: string, html: string, extra = ''): string =>
  `<div class="bg-white p-6 md:p-8 rounded-2xl border border-stone-200 shadow-sm space-y-4">
                <h3 class="font-display text-xl font-bold text-stone-900 flex items-center gap-2">
                  ${iconSvg}
                  ${esc(heading)}
                </h3>
                <div class="text-stone-600 leading-relaxed text-sm prose prose-stone max-w-none">${sanitizeRichTextSsr(html)}</div>${extra}
              </div>`;

const specCell = (
  label: string,
  iconSvg: string,
  value: string,
  borderClass: string
): string =>
  `<div class="${attr(`space-y-1 text-center sm:text-left${borderClass}`)}">
                  <div class="text-[10px] uppercase font-bold text-stone-400">${esc(label)}</div>
                  <div class="flex items-center justify-center sm:justify-start gap-1.5 text-stone-850 font-bold text-sm">
                    ${iconSvg}
                    <span>${esc(value)}</span>
                  </div>
                </div>`;

export const renderKanwarStayDetail = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | null> => {
  const slug = pathname.split('/').pop();
  if (!slug) return null;

  const payload = await fetchApi<any>(`/api/kanwar-stays/slug/${encodeURIComponent(slug)}`);
  const stay = unwrap<StayDetails>(payload) as StayDetails | null;
  if (!stay || !stay.name) return null;

  const images = stay.images && stay.images.length > 0 ? stay.images : [''];
  const altTexts = stay.altTexts || [];

  const heroImage = images[0]
    ? `<img src="${attr(images[0])}" alt="${attr(altTexts[0] || stay.name)}" class="w-full h-full object-cover transition-all duration-300" />`
    : `<div class="w-full h-full flex items-center justify-center text-stone-400">${icon.building2('w-20 h-20')}</div>`;

  const thumbnails =
    images.length > 1
      ? `<div class="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                    ${images
                      .map(
                        (img, idx) =>
                          `<button class="${attr(
                            `w-20 h-20 rounded-xl overflow-hidden shrink-0 border-2 transition ${
                              idx === 0
                                ? 'border-orange-500 shadow-sm'
                                : 'border-transparent hover:border-stone-300'
                            }`
                          )}"><img src="${attr(img)}" alt="${attr(`Thumb ${idx + 1}`)}" class="w-full h-full object-cover" /></button>`
                      )
                      .join('')}
                  </div>`
      : '';

  const roomTable =
    stay.roomTypes && stay.roomTypes.length > 0
      ? `<div class="bg-white p-6 md:p-8 rounded-2xl border border-stone-200 shadow-sm space-y-4">
                <h3 class="font-display text-xl font-bold text-stone-900 flex items-center gap-2">
                  ${icon.building2('w-5 h-5 text-orange-600')}
                  Available Room Configurations
                </h3>
                <div class="overflow-x-auto rounded-xl border border-stone-200">
                  <table class="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr class="bg-orange-100 text-stone-950">
                        <th class="px-4 py-3 font-bold">Room Category</th>
                        <th class="px-4 py-3 font-bold">Capacity</th>
                        <th class="px-4 py-3 font-bold">Price Range</th>
                        <th class="px-4 py-3 font-bold">Suitable For</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${stay.roomTypes
                        .map(
                          (room) =>
                            `<tr class="odd:bg-white even:bg-stone-50 border-t border-stone-200"><td class="px-4 py-3 font-semibold text-stone-900">${esc(room.typeName || '')}</td><td class="px-4 py-3 text-stone-600">${esc(room.capacity || '')}</td><td class="px-4 py-3 font-medium text-orange-700">${esc(room.priceRange || '')}</td><td class="px-4 py-3 text-stone-600 text-xs">${esc(room.bestSuitableFor || '')}</td></tr>`
                        )
                        .join('')}
                    </tbody>
                  </table>
                </div>
              </div>`
      : '';

  const attractionTable =
    stay.attractions && stay.attractions.length > 0
      ? `<div class="bg-white p-6 md:p-8 rounded-2xl border border-stone-200 shadow-sm space-y-4">
                <h3 class="font-display text-xl font-bold text-stone-900 flex items-center gap-2">
                  ${icon.mapPin('w-5 h-5 text-orange-600')}
                  Sightseeing &amp; Route Attractions
                </h3>
                <div class="overflow-x-auto rounded-xl border border-stone-200">
                  <table class="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr class="bg-stone-100 text-stone-950">
                        <th class="px-4 py-3 font-bold">Attraction</th>
                        <th class="px-4 py-3 font-bold">Distance</th>
                        <th class="px-4 py-3 font-bold">Approx. Time</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${stay.attractions
                        .map(
                          (a) =>
                            `<tr class="odd:bg-white even:bg-stone-50 border-t border-stone-200"><td class="px-4 py-3 font-semibold text-stone-900">${esc(a.name || '')}</td><td class="px-4 py-3 text-stone-600">${esc(a.distance || '')}</td><td class="px-4 py-3 text-stone-600">${esc(a.time || '')}</td></tr>`
                        )
                        .join('')}
                    </tbody>
                  </table>
                </div>
              </div>`
      : '';

  const faqBlock =
    stay.faqs && stay.faqs.length > 0
      ? `<div class="bg-white p-6 md:p-8 rounded-2xl border border-stone-200 shadow-sm space-y-4">
                <h3 class="font-display text-xl font-bold text-stone-900 mb-6">Frequently Asked Questions</h3>
                <div class="w-full space-y-4">
                  ${stay.faqs
                    .map((faq) =>
                      accordionItem(faq.question || '', faq.answer || '', {
                        itemClass: 'bg-stone-50 border border-stone-150 px-6 rounded-xl',
                        triggerClass:
                          'text-left font-semibold text-stone-900 hover:text-orange-600 py-4 text-sm',
                        contentClass: 'text-stone-600 leading-relaxed pb-4 text-xs',
                        isRichAnswer: true,
                      })
                    )
                    .join('')}
                </div>
              </div>`
      : '';

  const reviewBlock =
    stay.reviews && stay.reviews.length > 0
      ? `<div class="bg-white p-6 md:p-8 rounded-2xl border border-stone-200 shadow-sm space-y-6">
                <h3 class="font-display text-xl font-bold text-stone-900">Pilgrim Reviews</h3>
                <div class="space-y-4">
                  ${stay.reviews
                    .map(
                      (rev) =>
                        `<div class="p-4 rounded-xl bg-stone-50 border border-stone-100 space-y-2"><div class="flex justify-between items-center"><div class="font-bold text-stone-850 text-sm">${esc(rev.name || '')}</div><div class="flex gap-0.5 text-amber-500">${Array.from(
                          { length: rev.rating || 0 },
                          () => sized(icon.star('fill-current'), 14)
                        ).join('')}</div></div><p class="text-stone-600 text-xs leading-relaxed italic">${esc(`"${rev.text || ''}"`)}</p></div>`
                    )
                    .join('')}
                </div>
              </div>`
      : '';

  const addressCard = stay.address
    ? `<div class="bg-gradient-to-br from-amber-50 to-[#fffdf4] p-6 rounded-2xl border border-amber-200/80 shadow-sm space-y-3 relative overflow-hidden">
                <div class="absolute -right-12 -top-12 w-24 h-24 bg-amber-200/20 rounded-full blur-xl pointer-events-none"></div>

                <div class="flex items-center gap-2 border-b border-amber-100 pb-2">
                  ${sized(icon.mapPin('text-orange-600 shrink-0'), 18)}
                  <h4 class="font-serif font-bold text-stone-900 text-sm">Property Location</h4>
                </div>
                <p class="text-stone-700 text-xs sm:text-sm leading-relaxed font-sans font-medium">
                  ${esc(stay.address)}
                </p>
              </div>`
    : '';

  const checkInNotes =
    stay.earlyCheckIn || stay.lateCheckOut
      ? `<div class="border-t border-stone-100 pt-3 space-y-2 text-xs text-stone-500 leading-relaxed">
                  ${stay.earlyCheckIn ? `<p><strong>Early Check-in:</strong> ${esc(stay.earlyCheckIn)}</p>` : ''}
                  ${stay.lateCheckOut ? `<p><strong>Late Check-out:</strong> ${esc(stay.lateCheckOut)}</p>` : ''}
                </div>`
      : '';

  const body = `<div class="min-h-screen flex flex-col bg-stone-50">
    ${renderHeader(pathname, search)}

    <main class="flex-grow pb-24" style="padding-top: var(--header-height);">
        <div class="bg-[#fffdf4] py-3 border-b border-stone-200 shadow-sm w-full mb-8">
          <div class="container mx-auto px-4 max-w-7xl">
            <div class="flex items-center gap-2 text-xs sm:text-sm text-stone-500 flex-wrap">
              <a href="/" class="hover:text-orange-600 transition-colors">Home</a>
              ${icon.chevronRight('w-4 h-4')}
              <a href="/kanwar-yatra" class="hover:text-orange-600 transition-colors">Kanwar Yatra</a>
              ${icon.chevronRight('w-4 h-4')}
              <a href="/kanwar-yatra-2026/stays" class="hover:text-orange-600 transition-colors">Stays</a>
              ${icon.chevronRight('w-4 h-4')}
              <span class="text-stone-900 font-medium truncate">${esc(stay.name)}</span>
            </div>
          </div>
        </div>

        <div class="container mx-auto px-4 max-w-7xl">
          <div class="flex flex-col lg:flex-row gap-8 items-start">

            <div class="w-full lg:w-[65%] space-y-8">
              <div class="space-y-4">
                <div class="flex flex-wrap gap-2 items-center">
                  <span class="inline-flex items-center px-2.5 py-1 bg-orange-600 text-white rounded-full text-[10px] font-bold uppercase tracking-wider shadow-sm">
                    ${esc(stay.type)}
                  </span>
                  ${
                    stay.verified
                      ? `<span class="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-600 text-white rounded-full text-[10px] font-bold uppercase tracking-wider shadow-sm">${sized(icon.shieldCheck(), 11)} Naman Verified Property</span>`
                      : ''
                  }
                </div>

                <h1 class="font-serif text-3xl sm:text-4xl font-bold text-stone-900 leading-tight">
                  ${esc(stay.h1 || stay.name)}
                </h1>

                ${
                  stay.subtitle
                    ? `<p class="text-lg text-stone-600 leading-relaxed font-serif italic">${esc(`"${stay.subtitle}"`)}</p>`
                    : ''
                }

                <div class="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-stone-600 pt-2">
                  <div class="flex items-center gap-1.5">
                    ${sized(icon.mapPin('text-orange-500 shrink-0'), 16)}<span class="font-medium">${esc(stay.temple)}, ${esc(stay.state)} Route</span>
                  </div>
                  ${
                    stay.walkingTime
                      ? `<div class="flex items-center gap-1.5">${sized(icon.clock('text-orange-500 shrink-0'), 16)}<span>${esc(stay.walkingTime)} walk to ghat</span></div>`
                      : ''
                  }
                  ${
                    stay.distance
                      ? `<div class="flex items-center gap-1.5">${sized(icon.mapPin('text-orange-500 shrink-0'), 16)}<span>${esc(stay.distance)} from holy site</span></div>`
                      : ''
                  }
                </div>
              </div>

              <div class="space-y-3">
                <div class="relative aspect-video rounded-3xl overflow-hidden shadow-md border border-stone-200 bg-stone-100">
                  ${heroImage}
                </div>
                ${thumbnails}
              </div>

              <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 p-5 bg-white border border-stone-200 rounded-2xl shadow-sm">
                ${specCell('Food Option', sized(icon.utensils('text-orange-500'), 16), stay.food || 'Pure Veg', '')}
                ${specCell('Air Conditioning', sized(icon.wind('text-orange-500'), 16), stay.ac || 'No AC', ' border-l border-stone-100 sm:pl-4')}
                ${specCell('Occupancy', sized(icon.users('text-orange-500'), 16), stay.occupancy || 'All Yatris', ' border-l border-stone-100 pl-0 sm:pl-4')}
                ${specCell('Accessibility', sized(icon.accessibility('text-orange-500'), 16), stay.accessibility || 'Standard', ' border-l border-stone-100 pl-0 sm:pl-4')}
              </div>

              ${stay.about ? richCard(icon.sparkles('w-5 h-5 text-orange-600'), 'About the Property', stay.about) : ''}

              ${stay.whyChoose ? richCard(icon.circleCheck('w-5 h-5 text-orange-600'), 'Why Pilgrims Choose This Stay', stay.whyChoose) : ''}

              ${roomTable}

              ${stay.amenities ? richCard(icon.sparkles('w-5 h-5 text-orange-600'), 'Amenities & Services', stay.amenities) : ''}

              ${attractionTable}

              ${
                stay.whyBookNaman
                  ? richCard(
                      icon.shieldCheck('w-5 h-5 text-orange-600'),
                      'Why Book Through Naman Darshan?',
                      stay.whyBookNaman,
                      stay.benefitsNaman
                        ? `
                <div class="text-stone-600 leading-relaxed text-xs border-t border-stone-100 pt-4 prose prose-stone max-w-none">${sanitizeRichTextSsr(stay.benefitsNaman)}</div>`
                        : ''
                    )
                  : ''
              }

              ${stay.rules ? richCard(icon.calendar('w-5 h-5 text-orange-600'), 'Guidelines & Guest Rules', stay.rules) : ''}

              ${faqBlock}

              ${reviewBlock}
            </div>

            <div class="w-full lg:w-[35%] space-y-6 lg:sticky lg:top-[120px] z-30">

              ${addressCard}

              <div class="bg-gradient-to-br from-orange-600 to-amber-700 text-white p-6 rounded-2xl shadow-md border border-orange-500/20 space-y-5 relative overflow-hidden">
                <div class="absolute -right-8 -bottom-8 w-24 h-24 bg-white/10 rounded-full blur-xl pointer-events-none"></div>
                <div class="absolute -left-8 -top-8 w-24 h-24 bg-amber-500/20 rounded-full blur-xl pointer-events-none"></div>

                <div class="relative space-y-4">
                  <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-sm text-xs font-black uppercase tracking-wider">
                    ${icon.sparkles('w-3.5 h-3.5 text-yellow-300 fill-yellow-300')}
                    Special Yatra Support
                  </div>

                  <div class="bg-white/10 backdrop-blur-md border border-white/10 p-4 rounded-xl flex justify-between items-center">
                    <div>
                      <span class="text-stone-200 text-[10px] uppercase font-bold tracking-wider">Standard Rates</span>
                      <div class="text-white text-xs">Starting from</div>
                    </div>
                    <div class="text-right">
                      <span class="text-3xl font-extrabold font-display tracking-tight text-yellow-300">₹${esc(String(stay.price))}</span>
                      <span class="text-[10px] text-stone-200 block">/ night</span>
                    </div>
                  </div>

                  <div class="space-y-2.5 pt-2 border-t border-white/10">
                    <div class="flex items-center gap-2.5 text-xs font-semibold">
                      <div class="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center shrink-0">✓</div>
                      <span>Clean, Pilgrim-friendly Rooms</span>
                    </div>
                    <div class="flex items-center gap-2.5 text-xs font-semibold">
                      <div class="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center shrink-0">✓</div>
                      <span>Luggage &amp; Saffron Kanwar Storage</span>
                    </div>
                    <div class="flex items-center gap-2.5 text-xs font-semibold">
                      <div class="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center shrink-0">✓</div>
                      <span>Pure Vegetarian Rest Halts</span>
                    </div>
                  </div>

                  <button class="${attr(BTN_SIDEBAR)}">
                    Check Availability
                  </button>
                </div>
              </div>

              <div class="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm space-y-4">
                <div class="flex items-center gap-2 border-b border-stone-100 pb-2">
                  ${sized(icon.clock('text-orange-500 shrink-0'), 18)}
                  <h4 class="font-serif font-bold text-stone-900 text-sm">Check-in / Check-out</h4>
                </div>

                <div class="grid grid-cols-2 gap-4">
                  <div class="bg-stone-50 p-3 rounded-xl border border-stone-100 text-center">
                    <div class="text-[10px] text-stone-400 uppercase font-bold tracking-wider">Standard Check-In</div>
                    <div class="text-stone-850 font-bold text-sm mt-1">${esc(stay.checkInTime || '12:00 PM')}</div>
                  </div>
                  <div class="bg-stone-50 p-3 rounded-xl border border-stone-100 text-center">
                    <div class="text-[10px] text-stone-400 uppercase font-bold tracking-wider">Standard Check-Out</div>
                    <div class="text-stone-850 font-bold text-sm mt-1">${esc(stay.checkOutTime || '11:00 AM')}</div>
                  </div>
                </div>

                ${checkInNotes}
              </div>
            </div>

          </div>
        </div>
    </main>

    <div class="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-stone-250/80 p-4 z-40 flex items-center justify-between gap-4 shadow-[0_-4px_16px_rgba(0,0,0,0.1)] lg:hidden safe-area-bottom">
      <div class="flex flex-col">
        <span class="text-[10px] text-stone-500 uppercase font-bold tracking-wider">Starting From</span>
        <div class="flex items-baseline gap-1">
          <span class="text-xl font-extrabold text-stone-900">₹${esc(String(stay.price))}</span>
          <span class="text-xs text-stone-500">/ night</span>
        </div>
      </div>
      <button class="${attr(BTN_MOBILE)}">
        Book Now
      </button>
    </div>

    ${renderFooter()}
  </div>`;

  const keywords = [
    ...(stay.seoKeywords ? stay.seoKeywords.split(',').map((k) => k.trim()) : []),
    stay.name,
    stay.temple,
    stay.type,
    'kanwar yatra stay',
  ].join(', ');

  return {
    head: {
      title: stay.seoTitle || `${stay.name} | Kanwar Yatra Stays`,
      description:
        stay.metaDescription ||
        stay.subtitle ||
        (stay.about ? stripHtmlToText(stay.about).slice(0, 160) : '') ||
        `Book ${stay.name} - verified ${stay.type} in ${stay.temple} for Kanwar Yatra pilgrims.`,
      canonical,
      keywords,
      // No existing pageType models a lodging listing; `prasadamDetail` is the
      // closest fit already in the registry (Product + FAQ, no Service claim).
      page: {
        pageType: 'prasadamDetail',
        title: stay.h1 || stay.name,
        image: images[0] || undefined,
        product: {
          enabled: true,
          name: stay.name,
          description: stay.subtitle || (stay.about ? stripHtmlToText(stay.about) : undefined),
        },
        faqsVisible: Boolean(stay.faqs && stay.faqs.length),
        faqs: stay.faqs?.map((f) => ({ question: f.question || '', answer: f.answer || '' })),
      },
    },
    body,
  };
};
