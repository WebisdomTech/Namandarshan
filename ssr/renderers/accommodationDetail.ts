// SSR for the accommodation detail pages
//   src/pages/Accommodation/AccommodationDetails.tsx
//     /yatra/{dharamshalas,hotels,ashrams}/:temple_name/:dharamshala_name
//     /yatra/{dharamshalas,hotels,ashrams}/detail/:dharamshala_name
//
// Both URL shapes resolve the same way in the page: only the *last* segment is
// used to fetch the record (GET /api/accommodations/slug/:name), while the
// second-to-last segment is echoed into the breadcrumb. The "detail" form simply
// puts the literal string "detail" in that position, which is what CSR shows too.
//
// First-paint state reproduced here: the booking modal and the fullscreen image
// viewer are both closed, and every HighlightExpandableText is collapsed.

import { attr, esc, sanitizeRichTextSsr, stripHtmlToText } from '../html.js';
import { icon } from '../icons.js';
import { renderFooter, renderHeader } from '../shell.js';
import { fetchApi } from '../data.js';
import type { RenderResult } from '../types.js';
import { ACCOMMODATIONS_TIMEOUT_MS, type AccommodationType } from './accommodationLanding.js';

const LISTING_BASE: Record<AccommodationType, string> = {
  Hotel: '/yatra/hotels',
  Ashram: '/yatra/ashrams',
  Dharamshala: '/yatra/dharamshalas',
};

const DEFAULT_GALLERY = [
  'https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=2070&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1582719508461-905c673771fd?q=80&w=2025&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1540555700478-4be289fbecef?q=80&w=2070&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?q=80&w=2070&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?q=80&w=2070&auto=format&fit=crop',
];

const DEFAULT_BENEFITS = [
  'Thoroughly checked and verified hotel options',
  'Completely transparent pricing with zero hidden fees',
  'Direct assistance via WhatsApp and phone calls',
  'Special support tailored for families and senior citizens',
  'Reliable, local guidance for your stay layout',
  'A simplified, stress-free booking process close to the temples',
];

/** HighlightExpandableText in its collapsed (first-paint) state. */
const highlightText = (text: string | undefined, maxChars = 35): string => {
  if (!text) return '<span>N/A</span>';
  if (text.length <= maxChars) {
    return `<span class="font-extrabold text-stone-850 text-xs md:text-sm">${esc(text)}</span>`;
  }
  return `<div><span class="font-extrabold text-stone-850 text-xs md:text-sm leading-snug">${esc(
    `${text.slice(0, maxChars).trim()}...`
  )}</span><button type="button" class="text-[#D77E1E] hover:text-[#b86715] font-bold text-[11px] hover:underline ml-1 inline-block focus:outline-none cursor-pointer">See more</button></div>`;
};

const highlightCell = (
  iconSvg: string,
  label: string,
  text: string | undefined,
  pad: boolean
): string =>
  `<div class="flex items-start gap-3${pad ? ' pl-4' : ''}"><div class="bg-stone-50 p-2 rounded-xl border border-stone-200 text-stone-500 shrink-0 mt-0.5">${iconSvg}</div><div class="min-w-0"><p class="text-[10px] text-stone-400 font-bold uppercase tracking-wider">${esc(label)}</p>${highlightText(text)}</div></div>`;

const richBlock = (headingInner: string, html: string): string =>
  `<div class="bg-white rounded-2xl border border-stone-200 shadow-sm p-6 md:p-8 space-y-4"><h3 class="font-extrabold text-stone-900 text-lg border-b border-stone-100 pb-3 flex items-center gap-2">${headingInner}</h3><div class="rich-text-content text-stone-600 text-sm md:text-base leading-relaxed">${sanitizeRichTextSsr(html)}</div></div>`;

const stars = (n: number, cls: string): string =>
  Array.from({ length: n }, () => icon.star(cls)).join('');

export const renderAccommodationDetail =
  (type: AccommodationType) =>
  async (pathname: string, search: string, canonical: string): Promise<RenderResult | null> => {
    const prefix = LISTING_BASE[type];
    if (!pathname.startsWith(`${prefix}/`)) return null;
    const parts = pathname.slice(prefix.length + 1).split('/');
    if (parts.length !== 2 || !parts[0] || !parts[1]) return null;
    const [firstSegment, staySlug] = parts;

    // React Router ranks the literal "detail" segment above :temple_name, so on
    // /yatra/<cat>/detail/<stay> the page's temple_name param is undefined. The
    // breadcrumb then renders href="/yatra/<cat>/undefined" with empty text.
    // That is a defect in the CSR page, but the server has to reproduce it or
    // the two disagree; it is called out in the migration notes rather than
    // silently "corrected" here.
    const isDetailShape = firstSegment === 'detail';
    const templeName = isDetailShape ? undefined : firstSegment;

    const payload = await fetchApi<any>(
      `/api/accommodations/slug/${staySlug}`,
      ACCOMMODATIONS_TIMEOUT_MS
    );
    const stay = payload && payload.success && payload.data ? payload.data : null;
    if (!stay || !stay.name) return null;

    const stayImages: string[] =
      stay.images && stay.images.length > 0 ? stay.images : DEFAULT_GALLERY;
    const originalPrice = Math.round(Number(stay.price || 1000) * 1.35);
    const ratingScore = stay.rating || (stay.verified ? 4.7 : 4.1);
    const reviewsCount = stay.reviewsCount || (stay.verified ? 280 : 96);
    const ratingText = ratingScore >= 4.5 ? 'Excellent' : 'Very Good';

    const thumbGridClass =
      stayImages.length === 2
        ? 'grid-cols-1 grid-rows-1'
        : stayImages.length === 3
          ? 'grid-cols-1 grid-rows-2'
          : stayImages.length === 4
            ? 'grid-cols-2 grid-rows-2 [&>*:first-child]:col-span-2'
            : 'grid-cols-2 grid-rows-2';

    const thumbs = stayImages
      .slice(1, 5)
      .map(
        (imgUrl, idx) =>
          `<div class="h-full overflow-hidden relative group cursor-pointer"><img src="${attr(imgUrl)}" alt="${attr(`${stay.name} gallery ${idx + 1}`)}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />${
            idx === 3 && stayImages.length > 5
              ? `<div class="absolute inset-0 bg-black/60 flex items-center justify-center backdrop-blur-[1px] cursor-pointer"><span class="text-white font-extrabold text-xs md:text-sm tracking-wide uppercase flex items-center gap-1.5">${icon.sparkles('w-4 h-4 text-[#D77E1E]')} + ${stayImages.length - 5} More Photos</span></div>`
              : ''
          }</div>`
      )
      .join('');

    const gallery = `<div class="grid grid-cols-1 ${stayImages.length > 1 ? 'md:grid-cols-5' : 'md:grid-cols-1'} gap-3 h-[260px] md:h-[400px] rounded-2xl overflow-hidden mb-8 shadow-sm"><div class="${stayImages.length > 1 ? 'md:col-span-3' : 'w-full'} h-full overflow-hidden relative group cursor-pointer"><img src="${attr(stayImages[0])}" alt="${attr(stay.name)}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" /><div class="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent pointer-events-none"></div></div>${
      stayImages.length > 1
        ? `<div class="hidden md:grid md:col-span-2 gap-3 h-full ${thumbGridClass}">${thumbs}</div>`
        : ''
    }</div>`;

    const roomTable =
      stay.roomTypes && stay.roomTypes.length > 0
        ? `<div class="space-y-4"><h3 class="font-extrabold text-stone-900 text-lg flex items-center gap-2">🏠 Room Categories &amp; Standard Rates</h3><div class="bg-white border border-stone-200 overflow-hidden rounded-2xl shadow-sm"><table class="w-full border-collapse text-left text-xs md:text-sm"><thead><tr class="bg-stone-50 border-b border-stone-200 text-stone-500 font-bold uppercase tracking-wider text-[10px] md:text-xs"><th class="p-4 border-r border-stone-200">Room Tier</th><th class="p-4 border-r border-stone-200">Capacity</th><th class="p-4 border-r border-stone-200">Price Range</th><th class="p-4">Best Suited For</th></tr></thead><tbody class="divide-y divide-stone-100 font-semibold text-stone-700">${stay.roomTypes
            .map(
              (room: any) =>
                `<tr class="hover:bg-stone-50/50 transition-colors"><td class="p-4 border-r border-stone-200 font-extrabold text-stone-900 text-sm">${esc(room.typeName)}</td><td class="p-4 border-r border-stone-200 text-sm">${esc(room.capacity)}</td><td class="p-4 border-r border-stone-200 text-[#D77E1E] font-black text-sm">${esc(room.priceRange)}</td><td class="p-4"><span class="bg-stone-100 text-stone-600 px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap">${esc(room.bestSuitableFor)}</span></td></tr>`
            )
            .join('')}</tbody></table></div><p class="text-[11px] md:text-xs text-stone-500 font-medium italic mt-2 px-2">*Note: Room rates may change depending on seasonal demand, festivals, and weekend rushes.</p></div>`
        : '';

    const amenitiesBlock =
      stay.amenities || stay.facilities
        ? `<div class="bg-white rounded-2xl border border-stone-200 shadow-sm p-6 md:p-8 space-y-6">${
            stay.amenities
              ? `<div class="space-y-3"><h4 class="font-extrabold text-stone-900 text-sm md:text-base uppercase tracking-wider flex items-center gap-2">${icon.wifi('w-4 h-4 text-emerald-600')} In-Room Amenities</h4><div class="rich-text-content text-stone-600 text-sm md:text-base leading-relaxed">${sanitizeRichTextSsr(stay.amenities)}</div></div>`
              : ''
          }<div class="space-y-4 pt-5 border-t border-stone-100"><h4 class="font-extrabold text-stone-900 text-lg md:text-xl font-display flex items-center gap-2">${icon.shieldCheck('w-6 h-6 text-[#D77E1E]')} Why Book Through Naman Darshan?</h4>${
            stay.whyBookNaman
              ? `<div class="rich-text-content text-stone-600 text-sm md:text-base leading-relaxed">${sanitizeRichTextSsr(stay.whyBookNaman)}</div>`
              : `<p class="text-stone-600 text-sm md:text-base leading-relaxed">${esc("At Naman Darshan, we focus on making spiritual journeys smoother for families and pilgrims. We handpick and verify accommodations near India's most revered shrines so you can travel with absolute peace of mind.")}</p>`
          }<div class="pt-2 bg-stone-50 rounded-xl p-5 border border-stone-100"><h5 class="font-extrabold text-stone-900 mb-4 text-sm md:text-base uppercase tracking-wider">Benefits of Booking Through Naman Darshan</h5>${
            stay.benefitsNaman
              ? `<div class="rich-text-content text-stone-700 text-sm md:text-base leading-relaxed font-medium ul-list-styled">${sanitizeRichTextSsr(stay.benefitsNaman)}</div>`
              : `<ul class="space-y-3">${DEFAULT_BENEFITS.map(
                  (b) =>
                    `<li class="flex items-start gap-3 text-sm md:text-base text-stone-700 font-medium">${icon.circleCheck('w-5 h-5 text-emerald-500 shrink-0 mt-0.5')}<span>${esc(b)}</span></li>`
                ).join('')}</ul>`
          }</div></div></div>`
        : '';

    const attractionsTable =
      stay.attractions && stay.attractions.length > 0
        ? `<div class="space-y-4"><h3 class="font-extrabold text-stone-900 text-lg flex items-center gap-2">${icon.compass('w-5 h-5 text-[#D77E1E]')} Landmarks Proximity &amp; Distance</h3><div class="bg-white border border-stone-200 overflow-hidden rounded-2xl shadow-sm"><table class="w-full border-collapse text-left text-xs md:text-sm"><thead><tr class="bg-stone-50 border-b border-stone-200 text-stone-500 font-bold uppercase tracking-wider text-[10px] md:text-xs"><th class="p-4 border-r border-stone-200">Famous Spot</th><th class="p-4 border-r border-stone-200">Distance</th><th class="p-4">Travel Time / Walk</th></tr></thead><tbody class="divide-y divide-stone-100 font-semibold text-stone-700">${stay.attractions
            .map(
              (a: any) =>
                `<tr class="hover:bg-stone-50/50 transition-colors"><td class="p-4 border-r border-stone-200 font-extrabold text-stone-900 text-sm">${esc(a.name)}</td><td class="p-4 border-r border-stone-200 text-emerald-600 font-bold text-sm">${esc(a.distance)}</td><td class="p-4 font-extrabold text-stone-850 text-sm">🚶 ${esc(a.time)}</td></tr>`
            )
            .join('')}</tbody></table></div></div>`
        : '';

    const rulesBlock = stay.rules
      ? `<div class="bg-white rounded-2xl border border-stone-200 shadow-sm p-6 md:p-8 space-y-4"><h3 class="font-extrabold text-stone-900 text-lg flex items-center gap-2">📋 House Guidelines &amp; Standard Rules</h3><div class="rich-text-content text-stone-600 text-sm md:text-base leading-relaxed">${sanitizeRichTextSsr(stay.rules)}</div></div>`
      : '';

    const faqBlock =
      stay.faqs && stay.faqs.length > 0
        ? `<div class="space-y-4 pt-6 border-t border-stone-200"><h3 class="font-extrabold text-stone-900 text-lg md:text-xl font-display">Frequently Asked Questions</h3><div class="space-y-3">${stay.faqs
            .map(
              (faq: any) =>
                `<div class="p-5 bg-white border border-stone-200 rounded-2xl shadow-sm"><p class="font-extrabold text-stone-900 text-sm md:text-base">Q. ${esc(faq.question)}</p><div class="text-stone-500 text-xs md:text-sm font-semibold mt-2 pl-4 border-l-2 border-[#D77E1E] leading-relaxed">${sanitizeRichTextSsr(faq.answer)}</div></div>`
            )
            .join('')}</div></div>`
        : '';

    const reviewsBlock =
      stay.reviews && stay.reviews.length > 0
        ? `<div class="space-y-4 pt-6 border-t border-stone-200"><h3 class="font-extrabold text-stone-900 text-lg md:text-xl font-display">Guest Reviews &amp; Feedback</h3><div class="grid grid-cols-1 md:grid-cols-2 gap-4">${stay.reviews
            .map(
              (rev: any) =>
                `<div class="p-5 bg-white border border-stone-200 rounded-2xl flex flex-col gap-3 shadow-sm"><div class="flex justify-between items-center"><span class="font-extrabold text-stone-900 text-sm md:text-base">${esc(rev.name)}</span><div class="flex items-center gap-0.5 text-amber-400">${stars(rev.rating || 5, 'w-3.5 h-3.5 fill-current')}</div></div><p class="text-stone-500 text-xs md:text-sm italic font-semibold leading-relaxed">${esc(`"${rev.text}"`)}</p></div>`
            )
            .join('')}</div></div>`
        : '';

    const body = `<div class="min-h-screen flex flex-col bg-[#F5F5F9] font-sans text-stone-800">
    ${renderHeader(pathname, search)}

    <main class="flex-grow pt-48 md:pt-52 lg:pt-56 pb-32 lg:pb-24 px-4 md:px-8 lg:px-12 max-w-7xl mx-auto w-full">
        <div class="flex items-center text-xs md:text-sm text-stone-500 mb-6 font-semibold flex-wrap gap-y-1"><a href="/" class="hover:text-[#D77E1E] transition-colors">Home</a>${icon.chevronRight('w-3.5 h-3.5 mx-1.5 shrink-0')}<a href="${attr(prefix)}" class="hover:text-[#D77E1E] transition-colors">${esc(stay.type || type)}</a>${icon.chevronRight('w-3.5 h-3.5 mx-1.5 shrink-0')}<a href="${attr(`${prefix}/${templeName}`)}" class="hover:text-[#D77E1E] transition-colors capitalize">${esc(templeName ? templeName.replace(/-/g, ' ') : '')}</a>${icon.chevronRight('w-3.5 h-3.5 mx-1.5 shrink-0')}<span class="text-stone-700 capitalize font-bold">${esc(stay.name)}</span></div>

        <div class="bg-white rounded-2xl p-6 border border-stone-200 shadow-sm mb-6 relative overflow-hidden">
          <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <div class="flex items-center gap-2.5 mb-2 flex-wrap"><div class="flex text-amber-400">${stars(5, 'w-3.5 h-3.5 fill-current')}</div><span class="bg-[#D77E1E]/10 text-[#D77E1E] text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-md">${esc(stay.type || 'Hotel')}</span>${
                stay.verified
                  ? `<span class="bg-emerald-50 text-emerald-700 text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-md flex items-center gap-1 border border-emerald-200">${icon.shieldCheck('w-3.5 h-3.5')} Naman Verified</span>`
                  : ''
              }</div>

              <h1 class="text-2xl md:text-3.5xl font-extrabold font-display text-stone-900 tracking-tight leading-tight">${esc(stay.h1 || stay.name)}</h1>${
                stay.address
                  ? `<p class="text-stone-500 text-xs md:text-sm font-semibold flex items-center gap-1.5 mt-2.5">${icon.mapPin('w-4 h-4 text-rose-500 shrink-0')} ${esc(stay.address)}${
                      stay.distance
                        ? `<span class="text-[#D77E1E] border-l border-stone-200 pl-2.5">📍 Just ${esc(stay.distance)} to temple gate</span>`
                        : ''
                    }</p>`
                  : ''
              }${
                stay.subtitle
                  ? `<p class="text-stone-600 text-sm md:text-base font-semibold italic mt-3.5 pl-3 border-l-2 border-[#D77E1E]/40 max-w-2xl">${esc(`"${stay.subtitle}"`)}</p>`
                  : ''
              }
            </div>

            <div class="flex items-center gap-3 bg-stone-50 p-3 rounded-xl border border-stone-200 shrink-0 self-start md:self-center"><div class="bg-[#D77E1E] text-white font-black text-lg w-11 h-11 rounded-xl flex items-center justify-center shadow-sm font-display">${esc(ratingScore)}</div><div><p class="font-extrabold text-stone-900 text-xs md:text-sm leading-none mb-1">${esc(ratingText)}</p><p class="text-stone-400 text-[11px] md:text-xs font-semibold">(${esc(reviewsCount)} Reviews)</p></div></div>
          </div>
        </div>

        ${gallery}

        <div class="flex flex-col lg:flex-row gap-8 items-start relative">
          <div class="flex-grow w-full lg:max-w-[70%] space-y-8">

            <div class="bg-white rounded-2xl border border-stone-200 shadow-sm p-5 grid grid-cols-2 md:grid-cols-4 gap-4 divide-y-0 divide-x divide-stone-100">${highlightCell(icon.snowflake('w-4.5 h-4.5'), 'Cooling', stay.ac || 'AC Available', false)}${highlightCell(icon.utensils('w-4.5 h-4.5'), 'Dining', stay.food || 'Prasadam Served', true)}${highlightCell(icon.users('w-4.5 h-4.5'), 'Ideal For', stay.occupancy || 'Families & Groups', true)}${highlightCell(icon.accessibility('w-4.5 h-4.5'), 'Access', stay.accessibility || 'Elderly Friendly', true)}</div>
${stay.about ? `\n            ${richBlock(`${icon.info('w-5 h-5 text-[#D77E1E]')} About the Property`, stay.about)}\n` : ''}${stay.whyChoose ? `\n            ${richBlock(`${icon.star('w-4.5 h-4.5 text-[#D77E1E] fill-current')} Why Choose ${esc(stay.name)}`, stay.whyChoose)}\n` : ''}${roomTable ? `\n            ${roomTable}\n` : ''}${amenitiesBlock ? `\n            ${amenitiesBlock}\n` : ''}${attractionsTable ? `\n            ${attractionsTable}\n` : ''}${rulesBlock ? `\n            ${rulesBlock}\n` : ''}${faqBlock ? `\n            ${faqBlock}\n` : ''}${reviewsBlock ? `\n            ${reviewsBlock}\n` : ''}
          </div>

          <aside class="w-full lg:w-[28%] shrink-0 lg:sticky lg:top-40">
            <div class="bg-white border border-stone-200 rounded-2xl shadow-md p-6 space-y-6">
              <div class="flex items-center justify-between border-b border-stone-100 pb-4"><span class="bg-[#D77E1E]/10 text-[#D77E1E] text-xs font-extrabold px-3 py-1 rounded-full flex items-center gap-1">${icon.shieldCheck('w-3.5 h-3.5')} Direct Partner</span><span class="text-[10px] text-stone-400 font-bold">Updated Just Now</span></div>

              <div><div class="flex items-center gap-2 text-stone-400 text-xs font-bold line-through">₹${esc(originalPrice)}</div><div class="flex items-baseline gap-1 mt-0.5"><span class="text-[#D77E1E] text-3xl md:text-4xl font-black font-display">₹${esc(stay.price || '900')}</span><span class="text-stone-500 text-xs font-bold">/ room / night</span></div><span class="text-[10px] text-stone-400 font-semibold block mt-1">+ ₹${esc(Math.round(Number(stay.price || 900) * 0.12))} taxes &amp; service fees</span></div>

              <div class="bg-stone-50 p-4 rounded-xl border border-stone-200 text-xs font-bold text-stone-600 space-y-2"><div class="flex justify-between items-center text-xs md:text-sm"><span>Standard Check-In:</span><span class="text-stone-900">${esc(stay.checkInTime || '12:00 PM')}</span></div><div class="flex justify-between items-center text-xs md:text-sm"><span>Standard Check-Out:</span><span class="text-stone-900">${esc(stay.checkOutTime || '11:00 AM')}</span></div></div>

              <div class="hidden lg:block space-y-2"><button type="button" class="bg-[#D77E1E] text-white hover:bg-[#c2711b] py-3.5 px-6 rounded-xl font-extrabold text-sm flex items-center justify-center gap-1.5 shadow-md transition-all text-center w-full">${icon.calendar('w-4 h-4 shrink-0')} Check Availability &amp; Book 🏨</button><button class="bg-white text-stone-800 border border-stone-300 hover:bg-stone-50 py-3 px-6 rounded-xl font-extrabold text-sm flex items-center justify-center gap-1 shadow-sm transition-all text-center w-full">${icon.arrowLeft('w-4 h-4 shrink-0')} Go Back to Listings</button></div>

              <div class="lg:hidden"><button class="bg-white text-stone-800 border border-stone-300 hover:bg-stone-50 py-3 px-6 rounded-xl font-extrabold text-sm flex items-center justify-center gap-1 shadow-sm transition-all text-center w-full">${icon.arrowLeft('w-4 h-4 shrink-0')} Go Back to Listings</button></div>

              <div class="text-[10px] text-stone-400 font-bold text-center flex items-center justify-center gap-1">🛡 No Booking Charges • Best Price Guarantee</div>
            </div>
          </aside>

        </div>

    </main>
    ${renderFooter()}

    <div class="fixed bottom-0 left-0 right-0 bg-stone-900 border-t border-stone-800 p-3.5 z-50 shadow-[0_-10px_40px_rgba(0,0,0,0.3)] animate-in slide-in-from-bottom duration-500 lg:hidden"><div class="container mx-auto flex items-center justify-between gap-3"><div class="flex items-center gap-3 flex-1 min-w-0"><div class="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center shrink-0">${icon.shieldCheck('w-5 h-5 text-emerald-400')}</div><div class="text-white min-w-0"><p class="text-[10px] sm:text-xs text-stone-400 uppercase tracking-wider font-bold mb-0.5">Secure Your Room</p><p class="font-bold text-sm sm:text-base truncate">${esc(stay.name)}</p></div></div><button type="button" class="bg-[#D77E1E] hover:bg-orange-600 text-white font-bold px-5 sm:px-6 py-3 rounded-xl shadow-lg shrink-0 text-sm sm:text-base transition-transform hover:scale-105 whitespace-nowrap">Book Stay Now 🏨</button></div></div>
  </div>`;

    return {
      head: {
        title:
          stay.seoTitle ||
          `${stay.name} Stays Near ${stay.temple || (templeName ? templeName.replace(/-/g, ' ') : undefined)} | Naman Darshan`,
        description:
          stay.metaDescription ||
          (stay.about ? stripHtmlToText(stay.about).slice(0, 160) : '') ||
          `Reserve your room at ${stay.name} close to ${stay.temple} with Naman Darshan.`,
        canonical,
        keywords: Array.isArray(stay.seoKeywords)
          ? stay.seoKeywords.join(', ')
          : stay.seoKeywords || undefined,
        image: stayImages[0],
      },
      body,
      debug: { type, stay: staySlug, images: stayImages.length },
    };
  };
