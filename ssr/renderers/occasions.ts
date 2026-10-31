// SSR for /occasions and /occasions/:slug
//   src/pages/Occasions/index.tsx
//   src/pages/Occasions/OccasionDetail.tsx
//
// API: GET /api/occasions?status=Published, GET /api/occasions/:slug and
// GET /api/occasions/:slug/offerings — the same three requests the components make.
// The detail page renders the default "All Sacred Products" tab; the category
// filter buttons switch tabs client-side after hydration.

import { attr, esc } from '../html';
import { icon } from '../icons';
import { renderFooter, renderHeader } from '../shell';
import { renderShareGuide } from '../components/shareGuide';
import { fetchApi, fetchApiDetailed, unwrap, asArray } from '../data';
import type { RenderResult } from '../types';

const LISTING_TITLE = 'Occasions & Festivals — Devotional Samagri & Puja Kits | Naman Darshan';
const LISTING_DESCRIPTION =
  'Celebrate Indian festivals and sacred rituals with authentic temple-sourced puja kits, divine idols, and devotional essentials curated for each occasion.';
const LISTING_KEYWORDS = 'occasions, festivals, diwali puja kit, navratri samagri, ganesh chaturthi, janmashtami, griha pravesh';

const page = (pathname: string, search: string, main: string): string =>
  `<div class="min-h-screen flex flex-col bg-[#FDFBF7]">${renderHeader(pathname, search)}<main class="flex-grow pt-40 md:pt-48 lg:pt-52 pb-16">${main}</main>${renderFooter()}</div>`;

const crumb = (items: Array<{ label: string; href?: string }>): string =>
  `<div class="flex items-center gap-2 text-sm text-stone-500 flex-wrap">${items
    .map((item, i) =>
      (i ? icon.chevronRight('w-4 h-4 text-stone-400 shrink-0') : '') +
      (item.href
        ? `<a href="${attr(item.href)}" class="hover:text-orange-600 transition-colors">${esc(item.label)}</a>`
        : `<span class="text-stone-900 font-semibold">${esc(item.label)}</span>`)
    )
    .join('')}</div>`;

export const renderOccasionsListing = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | null> => {
  const occasions = asArray<any>(unwrap(await fetchApi('/api/occasions?status=Published')));
  // The component falls back to a built-in list when the API is unreachable; the
  // prerender does not publish that fallback as if it were live data.
  if (!occasions.length) return null;

  const cards = occasions
    .map(
      (item) => `<div class="group bg-white rounded-2xl border border-stone-200/90 shadow-sm hover:shadow-xl hover:border-orange-300 transition-all duration-300 flex flex-col justify-between overflow-hidden"><div><div class="relative h-44 w-full bg-[#FFF9F2] flex items-center justify-center overflow-hidden border-b border-stone-100">${
        item.image
          ? `<img src="${attr(item.image)}" alt="${attr(item.title)}" loading="lazy" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />`
          : `<div class="text-6xl group-hover:scale-110 transition-transform duration-300 drop-shadow-sm select-none">${esc(item.icon || '🪔')}</div>`
      }${
        item.isFeatured
          ? '<div class="absolute top-3 right-3"><div class="inline-flex items-center rounded-full border border-transparent bg-[#F59E0B] hover:bg-[#D97706] text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 shadow-md">Featured</div></div>'
          : ''
      }</div><div class="p-5 space-y-2"><h3 class="text-lg font-display font-bold text-stone-900 group-hover:text-primary transition-colors">${esc(item.title)}</h3><p class="text-xs text-stone-600 line-clamp-2 leading-relaxed">${esc(item.description)}</p></div></div><div class="p-5 pt-0"><a href="/occasions/${attr(item.slug)}" class="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:text-orange-700 transition-colors group/link"><span>Explore Collection</span>${icon.arrowRight('w-3.5 h-3.5 transition-transform group-hover/link:translate-x-1')}</a></div></div>`
    )
    .join('');

  const main = `<div class="container mx-auto px-4 max-w-7xl space-y-8">
          <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">${crumb([{ label: 'Home', href: '/' }, { label: 'Occasions' }])}${renderShareGuide()}</div>
          <div class="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#FF5722] via-[#F97316] to-[#EA580C] text-white p-8 md:p-12 shadow-lg">
            <div class="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl pointer-events-none -translate-y-1/2 translate-x-1/3"></div>
            <div class="relative z-10 max-w-3xl space-y-4">
              <div class="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/20 backdrop-blur-md text-white text-[11px] md:text-xs font-bold tracking-wider uppercase">${icon.sparkles('w-3.5 h-3.5')}<span>Festivals &amp; Sacred Celebrations</span></div>
              <h1 class="text-3xl md:text-5xl font-display font-extrabold tracking-tight text-white">Occasions &amp; Festivals</h1>
              <p class="text-white/90 text-sm md:text-base leading-relaxed max-w-2xl font-normal">Celebrate every sacred moment with authentic, temple-sourced puja kits, divine idols, sacred samagri, and devotional essentials curated specifically for each festival and spiritual milestone.</p>
            </div>
          </div>
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
            <div>
              <h2 class="text-2xl md:text-3xl font-display font-bold text-stone-900">Explore by Festival &amp; Ritual</h2>
              <p class="text-xs md:text-sm text-stone-500 mt-0.5">Handpicked devotional samagri and essentials aligned with Vedic traditions.</p>
            </div>
            <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-orange-300 bg-orange-50 text-orange-800 text-xs font-bold self-start sm:self-auto shrink-0 shadow-xs">${icon.package('w-3.5 h-3.5 text-primary')}<span>${occasions.length} Occasions</span></div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">${cards}</div>
        </div>`;

  return {
    head: { title: LISTING_TITLE, description: LISTING_DESCRIPTION, keywords: LISTING_KEYWORDS, canonical },
    body: page(pathname, search, main),
    debug: { occasions: occasions.length },
  };
};

interface OfferingCard {
  title: string;
  image: string;
  link: string;
  category: string;
  badge: string;
  location?: string;
  description: string;
  details: string;
  serviceTag: string;
  rating: number;
  reviewsCount: number;
  action: string;
}

const reviews = (r: any, fallback: number): number => (Array.isArray(r?.reviews) && r.reviews.length) || fallback;

/** Same field mapping as fetchOccasionData() in OccasionDetail.tsx, in the "all" tab order. */
const offeringCards = (d: any): OfferingCard[] => [
  ...asArray<any>(d.prasadams).map((pr) => ({
    title: pr.title || pr.name, link: `/prasadam/${pr.slug}`, rating: 4.8, reviewsCount: reviews(pr, 8),
    image: pr.image || 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=600&q=80',
    category: 'Prasadam', badge: 'Authentic Prasad', location: pr.templeName || pr.location || 'Temple Blessed',
    description: pr.description || 'Sacred temple bhog offered directly to deities, hygienically packaged and home delivered.',
    details: Array.isArray(pr.inclusions) && pr.inclusions.length
      ? `Includes: ${pr.inclusions.map((i: any) => i.item || i).slice(0, 2).join(', ')}`
      : 'Pure Temple Bhog • Sacred Raksha Sutra',
    serviceTag: 'Sanctified & Pure Delivery', action: 'View Prasad Details',
  })),
  ...asArray<any>(d.pujas).map((p) => ({
    title: p.title || p.name, link: `/puja/${p.slug}`, rating: 4.9, reviewsCount: reviews(p, 12),
    image: p.image || 'https://images.unsplash.com/photo-1601056758416-24e0f111005f?auto=format&fit=crop&w=600&q=80',
    category: 'Puja Seva', badge: 'Vedic Ritual', location: p.templeName || p.location || 'Sacred Shrine',
    description: p.description || p.about || 'Authentic Vedic puja conducted with consecrated samagri by certified pandits.',
    details: p.duration ? `${p.duration} • Certified Vedic Pandits` : 'Vedic Pandits • Authentic Rituals',
    serviceTag: p.isOnline ? 'Online & In-Person Seva' : 'Temple Sanctified Puja', action: 'View Puja Details',
  })),
  ...asArray<any>(d.chadhavas).map((ch) => ({
    title: ch.name || ch.title, link: `/chadhava/${ch.slug}`, rating: 4.9, reviewsCount: reviews(ch, 6),
    image: ch.image || 'https://images.unsplash.com/photo-1567157577867-05ccb1388e66?auto=format&fit=crop&w=600&q=80',
    category: 'Chadhava Seva', badge: 'Sacred Offering', location: ch.templeName || 'Sacred Shrine',
    description: ch.description || ch.longDescription || 'Divine chadhava offered directly at the sanctum sanctorum in your name.',
    details: Array.isArray(ch.features) && ch.features.length ? ch.features.slice(0, 2).join(' • ') : 'Sankalp in Your Name • Video Recording Included',
    serviceTag: 'Personalized Sankalp Included', action: 'View Offering Details',
  })),
  ...asArray<any>(d.temples).map((t) => ({
    title: t.name || t.title, link: `/temples/${t.slug || t.id}`, rating: 4.9, reviewsCount: reviews(t, 28),
    image: t.image || 'https://images.unsplash.com/photo-1567157577867-05ccb1388e66?auto=format&fit=crop&w=600&q=80',
    category: t.location || 'Pilgrimage Shrine', badge: 'Holy Shrine', location: t.location,
    description: t.description || t.history || 'Revered ancient temple of profound spiritual power, architecture, and Vedic heritage.',
    details: t.deity ? `Primary Deity: ${t.deity}` : t.location ? `Located in ${t.location}` : 'Historic Vedic Pilgrimage',
    serviceTag: 'Historic Vedic Shrine', action: 'Explore Temple',
  })),
  ...asArray<any>(d.darshans).map((dr) => ({
    title: dr.name || dr.title, link: `/darshan/${dr.slug}`, rating: 4.9, reviewsCount: reviews(dr, 15),
    image: dr.image || 'https://images.unsplash.com/photo-1514222709107-a180c68d72b4?auto=format&fit=crop&w=600&q=80',
    category: 'VIP Darshan', badge: 'VIP Assistance', location: dr.templeName || dr.location || 'Sacred Shrine',
    description: dr.description || 'Assisted VIP temple entry with certified temple guides for a peaceful spiritual experience.',
    details: dr.timing ? `Timings: ${dr.timing} • Pandit Assistance` : 'Priority Line Entry • Dedicated Temple Guide',
    serviceTag: 'Assisted Temple Darshan', action: 'View Darshan Details',
  })),
  ...asArray<any>(d.kanwarStays).map((y) => ({
    title: y.name || y.title, link: y.slug?.startsWith('/') ? y.slug : `/kanwar-yatra/${y.slug}`, rating: 4.8, reviewsCount: reviews(y, 10),
    image: (Array.isArray(y.images) && y.images[0]) || y.image || 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?q=80&w=2070&auto=format&fit=crop',
    category: y.location || 'Yatra Route', badge: 'Pilgrimage Yatra', location: y.location,
    description: y.description || 'Organized devotional yatra package with verified amenities, safety, and sacred route guidance.',
    details: y.duration ? `Duration: ${y.duration} • Verified Route` : 'Guided Route • Devotee Care & Assistance',
    serviceTag: 'Guided Spiritual Yatra', action: 'View Yatra Details',
  })),
  ...asArray<any>(d.accommodations).map((st) => ({
    title: st.name || st.title, link: `/accommodation/${st.slug}`, rating: 4.7, reviewsCount: reviews(st, 10),
    image: (Array.isArray(st.images) && st.images[0]) || st.image || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=600&q=80',
    category: st.type || 'Accommodation', badge: 'Verified Stay', location: st.location || 'Pilgrimage Stay',
    description: st.description || 'Peaceful, verified devotee accommodation located close to holy temple premises.',
    details: st.type ? `${st.type} • Close to Sanctum` : 'Verified Cleanliness • Near Temple Shrines',
    serviceTag: 'Verified Devotee Stay', action: 'View Stay Details',
  })),
];

const renderCard = (item: OfferingCard): string => `<div class="group bg-white rounded-2xl border border-stone-200/90 shadow-2xs hover:shadow-xl hover:border-orange-200 transition-all duration-300 flex flex-col justify-between overflow-hidden relative">
  <a href="${attr(item.link)}" class="relative aspect-[4/3] w-full bg-stone-100 overflow-hidden cursor-pointer block"><img src="${attr(item.image)}" alt="${attr(item.title)}" loading="lazy" decoding="async" class="w-full h-full object-cover group-hover:scale-108 transition-transform duration-600 ease-out" /><div class="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20"></div><div class="absolute top-2.5 left-2.5 flex flex-col gap-1 z-10">${item.category ? `<div class="inline-flex items-center bg-stone-900/85 backdrop-blur-md text-white text-[10px] font-bold px-2 py-0.5 shadow-xs rounded-full border-0 tracking-wide">${esc(item.category)}</div>` : ''}${item.badge ? `<div class="inline-flex items-center bg-gradient-to-r from-[#EA580C] to-amber-600 text-white text-[10px] font-extrabold uppercase px-2 py-0.5 shadow-xs rounded-full border-0">${esc(item.badge)}</div>` : ''}</div>${item.location ? `<div class="absolute bottom-2.5 left-2.5 z-10 flex items-center gap-1 text-[11px] font-medium text-white/95 drop-shadow-md">${icon.mapPin('w-3.5 h-3.5 text-amber-300 shrink-0')}<span class="truncate max-w-[220px]">${esc(item.location)}</span></div>` : ''}</a>
  <div class="p-4 space-y-3 flex-grow flex flex-col justify-between"><div class="space-y-2"><div class="flex items-center justify-between text-xs text-stone-500"><div class="flex items-center gap-1 font-semibold text-amber-700">${icon.star('w-3.5 h-3.5 fill-amber-400 text-amber-400')}<span>${item.rating}</span><span class="text-stone-400 font-normal">(${item.reviewsCount})</span></div><span class="text-[10px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">Verified Seva</span></div><h3 class="text-sm font-bold text-stone-900 line-clamp-2 leading-snug group-hover:text-[#EA580C] transition-colors"><a href="${attr(item.link)}" title="${attr(item.title)}">${esc(item.title)}</a></h3>${item.description ? `<p class="text-xs text-stone-600 line-clamp-2 leading-relaxed">${esc(item.description)}</p>` : ''}${item.details ? `<div class="flex items-center gap-1.5 text-[11px] font-medium text-amber-800 bg-amber-50/80 px-2.5 py-1 rounded-lg border border-amber-200/60">${icon.sparkles('w-3 h-3 text-amber-600 shrink-0')}<span class="truncate">${esc(item.details)}</span></div>` : ''}</div>
  <div class="space-y-2.5 pt-2 border-t border-stone-100"><div class="flex items-center justify-between text-xs"><span class="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700">${icon.circleCheck('w-3.5 h-3.5 text-emerald-600 shrink-0')}<span class="truncate">${esc(item.serviceTag)}</span></span><span class="text-[10px] font-semibold text-stone-400 uppercase tracking-wider shrink-0">${esc(item.category || 'Sacred Seva')}</span></div><a href="${attr(item.link)}" class="w-full bg-[#1E293B] hover:bg-[#EA580C] text-white font-bold text-xs rounded-xl py-2 h-9 shadow-xs flex items-center justify-center gap-1.5 transition-all"><span>${esc(item.action)}</span>${icon.arrowRight('w-3.5 h-3.5')}</a></div></div>
</div>`;

export const renderOccasionDetail = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | { status: 404 } | null> => {
  const match = pathname.match(/^\/occasions\/([^/]+)$/);
  if (!match) return null;
  const slug = match[1];

  const raw = await fetchApiDetailed<any>(`/api/occasions/${slug}`);
  // The component invents a page for unknown slugs; a missing record is a real 404 here.
  if (raw.status === 404) return { status: 404 };
  const occasion = unwrap<any>(raw.data);
  if (!occasion || !occasion.title) return null;

  // { success, data: { pujas, prasadams, ... } } — unwrap() keeps the envelope for this shape.
  const offeringsPayload = await fetchApi<any>(`/api/occasions/${slug}/offerings`);
  const offerings = offeringsPayload?.success ? offeringsPayload.data : null;
  if (!offerings) return null;
  const items = offeringCards(offerings);

  const title = occasion.title;
  const heroImage = occasion.image || 'https://images.unsplash.com/photo-1514222709107-a180c68d72b4?auto=format&fit=crop&w=1400&q=80';
  const headline = occasion.heroHeadline || `${title} Puja Essentials & Sacred Festival Collection`;
  const subtitle = occasion.heroSubtitle || occasion.description || `Celebrate ${title} with authentic puja samagri, temple bhog, and blessed devotional sevas.`;
  const counts: Array<[string, unknown, number]> = [
    ['All Sacred Products', icon.sparkles('w-4 h-4'), items.length],
    [`Prasadam for ${title}`, icon.gift('w-4 h-4'), asArray(offerings.prasadams).length],
    [`Puja for ${title}`, icon.flame('w-4 h-4'), asArray(offerings.pujas).length],
    [`Temple for ${title}`, icon.landmark('w-4 h-4'), asArray(offerings.temples).length],
    [`Darshan for ${title}`, icon.eye('w-4 h-4'), asArray(offerings.darshans).length],
    [`Yatras for ${title}`, icon.compass('w-4 h-4'), asArray(offerings.kanwarStays).length],
    [`Chadhava for ${title}`, icon.package('w-4 h-4'), asArray(offerings.chadhavas).length],
  ];
  const filters = counts
    .map(([label, ic, count], i) => `<button type="button" class="${i === 0
      ? 'shrink-0 inline-flex items-center gap-2 px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 bg-gradient-to-r from-[#EA580C] to-amber-600 text-white font-bold shadow-md shadow-orange-500/25 border border-orange-500'
      : 'shrink-0 inline-flex items-center gap-2 px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 bg-white text-stone-700 hover:text-[#EA580C] hover:bg-orange-50/70 border border-stone-200/90 hover:border-orange-300'}"><span class="${i === 0 ? 'text-amber-100' : 'text-orange-500'}">${ic}</span><span class="whitespace-nowrap">${esc(label)}</span><span class="text-[11px] font-bold px-2 py-0.5 rounded-full ${i === 0 ? 'bg-white/20 text-white' : 'bg-stone-100 text-stone-600'}">${count}</span></button>`)
    .join('');

  const faqs = asArray<any>(occasion.faqs).filter((f) => f && f.question);
  const editorial = occasion.aboutContext || occasion.significanceVirtues || faqs.length
    ? `<div class="bg-white rounded-3xl border border-stone-200 p-6 md:p-10 space-y-8 shadow-xs">${
        occasion.aboutContext ? `<div class="space-y-3"><div class="flex items-center gap-2 text-[#EA580C]">${icon.bookOpen('w-5 h-5')}<h3 class="text-lg md:text-xl font-display font-bold text-stone-900">About ${esc(title)} &amp; Vedic Tradition</h3></div><p class="text-xs md:text-sm text-stone-600 leading-relaxed whitespace-pre-line">${esc(occasion.aboutContext)}</p></div>` : ''
      }${
        occasion.significanceVirtues ? `<div class="space-y-3 pt-4 border-t border-stone-100"><div class="flex items-center gap-2 text-amber-600">${icon.circleCheck('w-5 h-5')}<h3 class="text-lg md:text-xl font-display font-bold text-stone-900">Spiritual Significance &amp; Virtues</h3></div><p class="text-xs md:text-sm text-stone-600 leading-relaxed whitespace-pre-line">${esc(occasion.significanceVirtues)}</p></div>` : ''
      }${
        faqs.length ? `<div class="space-y-4 pt-4 border-t border-stone-100"><div class="flex items-center gap-2 text-stone-800">${icon.circleHelp('w-5 h-5 text-[#EA580C]')}<h3 class="text-lg md:text-xl font-display font-bold text-stone-900">Frequently Asked Questions</h3></div><div class="space-y-3">${faqs.map((faq) => `<div class="bg-stone-50 rounded-2xl p-4 border border-stone-200/80 space-y-1.5"><h4 class="text-xs md:text-sm font-bold text-stone-900">${esc(faq.question)}</h4><p class="text-xs text-stone-600 leading-relaxed">${esc(faq.answer)}</p></div>`).join('')}</div></div>` : ''
      }</div>`
    : '';

  const main = `<div class="container mx-auto px-4 max-w-7xl space-y-6 md:space-y-8">
          <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">${crumb([{ label: 'Home', href: '/' }, { label: 'Occasions', href: '/occasions' }, { label: title }])}${renderShareGuide()}</div>
          <div class="relative overflow-hidden rounded-3xl min-h-[280px] md:min-h-[360px] flex items-center p-8 md:p-14 shadow-xl border border-stone-200">
            <div class="absolute inset-0 bg-cover bg-center transition-transform duration-700" style="background-image: url(${attr(heroImage)})"></div>
            <div class="absolute inset-0 bg-gradient-to-r from-black/85 via-black/60 to-black/30"></div>
            <div class="relative z-10 max-w-3xl space-y-4 text-white">
              <div class="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/20 backdrop-blur-md text-amber-300 text-[11px] md:text-xs font-bold tracking-wider uppercase border border-white/10">${icon.sparkles('w-3.5 h-3.5 text-amber-400')}<span>SACRED CELEBRATION</span></div>
              <h1 class="text-3xl md:text-5xl font-display font-extrabold tracking-tight text-white leading-tight drop-shadow-sm">${esc(headline)}</h1>
              <p class="text-stone-200 text-sm md:text-base leading-relaxed max-w-2xl font-normal drop-shadow-xs">${esc(subtitle)}</p>
            </div>
          </div>
          <div class="bg-white/95 backdrop-blur-md rounded-2xl p-2.5 sm:p-3 border border-stone-200/90 shadow-sm sticky top-20 md:top-24 z-20 transition-all"><div class="flex items-center gap-2 overflow-x-auto scrollbar-none py-0.5 px-0.5">${filters}</div></div>
          <section id="occasion-offerings-container" class="bg-white/95 rounded-3xl p-5 sm:p-7 md:p-8 border border-stone-200/90 shadow-xs hover:shadow-md transition-all duration-300 relative overflow-hidden space-y-6">
            <div class="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-orange-500 via-amber-400 to-orange-400"></div>
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-200/80 pb-4"><div class="flex items-start sm:items-center gap-3.5"><div class="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#EA580C] to-amber-500 text-white flex items-center justify-center shadow-sm shadow-orange-500/20 shrink-0">${icon.sparkles('w-5 h-5')}</div><div><div class="flex items-center gap-2"><span class="text-[10px] font-extrabold uppercase tracking-wider text-orange-600 bg-orange-50 border border-orange-200 px-2 py-0.5 rounded-full">SACRED FESTIVAL COLLECTION</span><span class="text-xs font-semibold bg-stone-100 text-stone-700 border border-stone-200 px-2 py-0.5 rounded-full flex items-center gap-1"><span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>${items.length} ${items.length === 1 ? 'Option' : 'Options'}</span></div><h2 class="text-xl sm:text-2xl font-display font-extrabold text-stone-900 tracking-tight mt-0.5">All Sacred Products for ${esc(title)}</h2><p class="text-xs sm:text-sm text-stone-500 mt-0.5 max-w-2xl">Explore authentic pujas, prasad, and sacred offerings tagged for ${esc(title)}.</p></div></div></div>
            ${items.length
              ? `<div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 pt-1">${items.map(renderCard).join('')}</div>`
              : `<div class="text-center py-12 px-6 bg-stone-50/70 rounded-2xl border border-stone-200/80 space-y-3"><div class="w-12 h-12 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center mx-auto border border-orange-100">${icon.package('w-6 h-6')}</div><h3 class="text-base font-bold text-stone-900">No All Sacred Products for ${esc(title)} Added For ${esc(title)} Yet</h3><p class="text-xs sm:text-sm text-stone-500 max-w-md mx-auto">Items tagged with this occasion in the Admin Console will appear here automatically.</p></div>`}
          </section>
          ${editorial}
        </div>`;

  return {
    head: {
      title: occasion.metaTitle || `${title} Puja Essentials, Prasad & Sacred Offerings | NamanDarshan`,
      description: occasion.metaDescription || occasion.description || `Shop authentic ${title} puja kits, sacred samagri, temples, and spiritual essentials curated with Vedic rituals.`,
      keywords: [title, `${title} puja kit`, `${title} samagri`, `${title} temple`, `${title} yatra`, 'indian festivals', 'namandarshan'].join(', '),
      image: occasion.image,
      robots: occasion.robotsDirective || undefined,
      canonical,
    },
    body: page(pathname, search, main),
    debug: { offerings: items.length },
  };
};
