// SSR renderer for the Homepage ('/')
// Source of truth: src/pages/Index/index.tsx + src/pages/Index/components/*

import { attr, esc, mapJoin } from '../html.js';
import { renderHomeAppChrome, renderHomeFooter, renderHomeHeader } from '../shell.js';
import { icon } from '../icons.js';
import { buttonClass } from '../ui.js';
import { asArray, fetchApi } from '../data.js';
import { formatDarshanName, generateSlug } from '../slug.js';
import { isHiddenDarshanResult } from '../../src/utils/darshanVisibility.js';
import { getDarshanThumbnailUrl } from '../../src/utils/darshanImage.js';
import type { RenderResult } from '../types.js';
import { PRODUCTS_DATA as TRENDING_PRODUCTS } from '../../src/pages/Product/data.js';

interface PremiumTemple {
  id: number | string;
  name: string;
  location: string;
  image: string;
  slug?: string;
}

const FALLBACK_PREMIUM_TEMPLES: PremiumTemple[] = [
  {
    id: 14,
    name: 'Somnath Temple',
    location: 'Prabhas Patan, Veraval, Gujarat',
    image: 'https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/file-1775651506060-355745042.jpeg',
    slug: 'somnath-jyotirlinga-darshan-vipdarshan',
  },
  {
    id: 15,
    name: 'Dakshineswar Kali Temple',
    location: 'Kolkata, West Bengal',
    image: 'https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/file-1775651547558-449488181.jpeg',
    slug: 'dakshineswar-kali-temple-darshan-vipdarshan',
  },
  {
    id: 16,
    name: 'Shri Siddhivinayak Ganapati Temple',
    location: 'Prabhadevi, Mumbai',
    image: 'https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/file-1775651668970-681298050.jpeg',
    slug: 'shri-siddhivinayak-ganapati-temple-vipdarshan',
  },
];

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function renderPanchangDateLabel(): string {
  // Format in IST so SSR aligns closely with Indian users; client uses suppressHydrationWarning.
  const ist = new Date(Date.now() + 330 * 60 * 1000);
  return `${MONTHS[ist.getUTCMonth()]} ${ist.getUTCDate()} · ${WEEKDAYS[ist.getUTCDay()]}`;
}

export const renderHome = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | null> => {
  const apiTemples = asArray<PremiumTemple>(
    await fetchApi('/api/darshan?limit=3&fields=id,name,location,image,slug')
  )
    .filter((item) => !isHiddenDarshanResult(item))
    .slice(0, 3);
  const premiumTemples = apiTemples.length > 0 ? apiTemples : FALLBACK_PREMIUM_TEMPLES;

  const stats = [
    { iconHtml: icon.users('text-primary w-4 h-4 md:w-5 md:h-5'), suffix: '+', label: 'DARSHANS', delay: 400 },
    { iconHtml: icon.video('text-primary w-4 h-4 md:w-5 md:h-5'), suffix: '', label: 'WATCHING LIVE', delay: 500 },
    { iconHtml: icon.star('text-primary w-4 h-4 md:w-5 md:h-5'), suffix: '+', label: 'DEVOTEES', delay: 600 },
    { iconHtml: icon.mapPin('text-primary w-4 h-4 md:w-5 md:h-5'), suffix: '+', label: 'PUJA DONE', delay: 700 },
  ];

  const trendingJsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Top Trending Temple & Puja Products',
    url: 'https://www.namankart.com/product',
    numberOfItems: TRENDING_PRODUCTS.length,
    itemListElement: TRENDING_PRODUCTS.map((prod, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      item: {
        '@context': 'https://schema.org',
        '@type': 'Product',
        '@id': `${prod.url}#product`,
        name: prod.name,
        url: prod.url,
        description: prod.description,
        category: prod.category,
        image: prod.image,
        brand: {
          '@type': 'Brand',
          name: prod.brand,
        },
        offers: [
          {
            '@type': 'Offer',
            price: prod.price,
            priceCurrency: 'INR',
            availability: 'https://schema.org/InStock',
            url: prod.url,
          },
        ],
        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue: prod.ratingValue.toString(),
          reviewCount: prod.reviewCount.toString(),
          bestRating: '5',
          worstRating: '1',
        },
      },
    })),
  });

  const trendingProductsHtml = TRENDING_PRODUCTS.map(
    (p) => `<div class="shrink-0 flex-[0_0_82%] sm:flex-[0_0_calc(50%-0.625rem)] md:flex-[0_0_calc(33.333%-0.833rem)] lg:flex-[0_0_calc(25%-0.938rem)] xl:flex-[0_0_calc(20%-1rem)] group bg-white rounded-2xl border border-stone-200/80 shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col justify-between cursor-pointer"><div class="relative aspect-square overflow-hidden bg-stone-100/60 flex items-center justify-center p-4"><img src="${attr(p.image)}" alt="${attr(p.name)}" width="400" height="400" loading="lazy" decoding="async" class="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500" /><span class="absolute top-3 left-3 bg-gradient-to-r from-orange-600 to-amber-600 text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow-sm">${esc(p.discount)}</span><span class="absolute bottom-3 right-3 bg-white/90 backdrop-blur-xs text-stone-700 text-[10px] font-semibold px-2 py-0.5 rounded-md border border-stone-200 shadow-xs">${esc(p.brand)}</span></div><div class="p-4 flex-1 flex flex-col justify-between gap-3"><div><span class="text-[11px] font-semibold uppercase text-amber-700 tracking-wider">${esc(p.category)}</span><h3 class="font-semibold text-stone-900 text-sm md:text-base line-clamp-1 mt-0.5 group-hover:text-orange-700 transition-colors">${esc(p.name)}</h3><p class="text-xs text-stone-500 line-clamp-2 mt-1 leading-relaxed">${esc(p.description)}</p></div><div class="flex items-center gap-1.5 text-xs text-amber-600 font-medium"><div class="flex items-center gap-1 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200/60">${icon.star('w-3.5 h-3.5 fill-amber-500 text-amber-500')}<span>${p.ratingValue}</span></div><span class="text-stone-400 text-[11px]">(${p.reviewCount} reviews)</span></div><div class="pt-2 border-t border-stone-100 flex items-center justify-between gap-2 mt-1"><div><div class="flex items-baseline gap-1.5"><span class="font-extrabold text-stone-900 text-lg">₹${p.price.toLocaleString('en-IN')}</span><span class="text-xs text-stone-400 line-through">₹${p.originalPrice.toLocaleString('en-IN')}</span></div></div><button class="${buttonClass({ size: 'sm', className: 'bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded-xl text-xs gap-1 shadow-sm transition-all hover:shadow-md shrink-0' })}">${icon.shoppingBag('w-3.5 h-3.5')}Order Now</button></div></div></div>`
  ).join('');

  const premiumCardsHtml = mapJoin(premiumTemples, (temple) => {
    const slug = temple.slug || generateSlug(temple.name, 'darshan');
    const darshanName = formatDarshanName(temple.name);
    const imageUrl = getDarshanThumbnailUrl(slug, temple.image);
    const bookLabel =
      slug === 'dwarkadhish-darshan-vipdarshan' || slug === 'somnath-jyotirlinga-darshan-vipdarshan'
        ? 'Book Full Yatra Package'
        : 'Book Guided Darshan';
    return `<div class="h-full"><div class="bg-white rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 border border-border/50 flex flex-col h-full group"><div class="relative h-64 overflow-hidden"><img src="${attr(imageUrl)}" alt="${attr(darshanName)}" loading="lazy" decoding="async" width="400" height="256" class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" /><div class="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-60"></div><div class="absolute bottom-4 left-4 text-white"><div class="flex items-center gap-1 text-sm font-medium mb-1 opacity-90">${icon.mapPin('w-4 h-4 text-orange-400')}${esc(temple.location)}</div><h3 class="font-display text-2xl font-bold">${esc(darshanName)}</h3></div></div><div class="p-6 flex flex-col flex-grow"><div class="mb-6 flex-grow"><p class="text-gray-600 italic text-sm">Experience divine grace with our premium darshan services.</p></div><div class="space-y-3"><a href="${attr(`/darshan/${slug}`)}" class="block"><button class="${buttonClass({ size: 'lg', className: 'w-full bg-orange-600 hover:bg-orange-700 font-bold' })}">View Details</button></a><button class="${buttonClass({ className: 'w-full bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white shadow-md font-semibold text-lg py-6' })}">${bookLabel}</button></div></div></div></div>`;
  });

  const panchangWidgetHtml = `<div class="w-full relative z-40 bg-gradient-to-r from-orange-50 via-amber-50 to-orange-50 dark:from-orange-950/30 dark:via-amber-950/20 dark:to-orange-950/30 border-y border-orange-200/50 dark:border-orange-800/30"><div class="container mx-auto px-4 py-3 md:py-2.5"><div class="flex flex-col gap-2 md:flex-row md:items-center md:justify-between md:gap-6"><div class="flex items-center justify-between md:justify-start gap-3 shrink-0"><div class="flex items-center gap-2">${icon.sparkles('w-4 h-4 text-orange-500 shrink-0')}<div class="flex flex-col leading-tight"><span class="text-[11px] font-bold uppercase tracking-widest text-orange-700 dark:text-orange-400">Today's Panchang</span><span class="text-[10px] text-orange-600/70 dark:text-orange-500/60">Hindu Daily Calendar</span></div></div><div class="flex items-center gap-1.5 bg-orange-100 dark:bg-orange-900/40 px-2.5 py-1 rounded-lg md:ml-2">${icon.calendar('w-3 h-3 text-orange-600 dark:text-orange-400')}<span class="text-xs font-semibold text-orange-800 dark:text-orange-300">${esc(renderPanchangDateLabel())}</span></div></div><div class="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm min-h-[44px] md:min-h-[24px]"></div><a class="flex items-center justify-center md:justify-end gap-1 text-xs font-semibold text-orange-600 hover:text-orange-700 dark:text-orange-400 dark:hover:text-orange-300 transition-colors shrink-0 group py-1" href="/aaj-ki-tithi">View Full Panchang Calendar${icon.arrowRight('w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform')}</a></div></div></div>`;

  const heroSectionHtml = `<section class="relative isolate flex flex-col items-center overflow-hidden min-h-[calc(100svh-6rem)] md:min-h-[calc(100svh-7rem)]"><div class="absolute inset-0 w-full h-full hero-bg-custom transition-opacity duration-1000 z-0 opacity-100 "><picture><source media="(max-width: 767px)" srcset="/assets/Home_page_banner/namandarshan-app-banner-mobile.webp" /><img src="/assets/Home_page_banner/namandarshan-app-banner.webp" alt="NamanDarshan app promotion featuring live temple darshan, online puja, prasadam, and the Google Play download option" decoding="sync" class="absolute inset-0 w-full h-full object-cover object-center" loading="eager" fetchpriority="high" width="1920" height="1080" style="object-fit: cover; object-position: center center;" /></picture><div class="absolute inset-0 bg-gradient-to-b from-black/60 via-black/35 to-black/70 md:from-black/10 md:via-transparent md:to-black/25"></div></div><button class="absolute left-4 z-30 w-12 h-12 rounded-full bg-black/20 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:bg-black/80 transition-all hover:scale-110 group top-[55%] -translate-y-1/2" aria-label="Previous slide">${icon.chevronLeft('w-8 h-8 group-hover:-translate-x-0.5 transition-transform')}</button><button class="absolute right-4 z-30 w-12 h-12 rounded-full bg-black/20 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:bg-black/80 transition-all hover:scale-110 group top-[55%] -translate-y-1/2" aria-label="Next slide">${icon.chevronRight('w-8 h-8 group-hover:translate-x-0.5 transition-transform')}</button><div class="relative z-10 container mx-auto px-4 pt-24 pb-16 flex-grow flex flex-col"><div class="flex-[1.2] min-h-[4rem]"></div><div class="sr-only"><p>NAMANDARSHAN – SPIRITUAL &amp; TEMPLE APP</p><h1>Discover Divine India with the NamanDarshan App</h1><p>Enjoy Live Temple Darshan, Book Online Puja &amp; Seva, Order Prasadam to Your Home, and Explore Your Spiritual Journey Anytime, Anywhere.</p></div><div class="flex-[0.5] min-h-[2rem]"></div><div class="w-full px-4 md:px-0 z-30 flex flex-col items-center justify-center gap-4 md:gap-6 shrink-0"><a href="https://play.google.com/store/apps/details?id=com.webisdom.namandarshan&amp;pcampaignid=web_share" target="_blank" rel="noopener noreferrer" class="${buttonClass({ variant: 'hero', size: 'lg', className: 'w-full md:w-auto min-w-[180px] h-[60px] md:h-auto shadow-xl hover:scale-105 transition-transform flex items-center justify-center text-lg font-bold' })}">Download the NamanDarshan App</a><div class="grid grid-cols-2 gap-2 md:flex md:gap-8 w-full md:w-auto">${stats.map((s) => `<div class="stat-card bg-white/95 backdrop-blur-md rounded-xl md:rounded-2xl flex items-center gap-2 md:gap-3 shadow-xl hover:scale-105 transition-transform cursor-pointer p-2 md:p-4 min-h-[60px]" style="animation-delay: ${s.delay}ms;"><div class="rounded-lg md:rounded-xl bg-primary/10 flex items-center justify-center w-8 h-8 md:w-12 md:h-12 flex-shrink-0">${s.iconHtml}</div><div class="min-w-0"><p class="font-bold text-primary text-sm md:text-lg leading-tight truncate whitespace-nowrap"><span class="notranslate">0</span>${s.suffix}</p><p class="text-muted-foreground font-medium uppercase tracking-wide text-[9px] md:text-[11px] leading-tight truncate">${s.label}</p></div></div>`).join('')}</div></div></div><div class="fixed bottom-4 left-4 md:left-8 z-50 transition-all duration-500 max-w-[85vw] md:max-w-none opacity-100 translate-x-0"><div class="bg-white/95 backdrop-blur-md rounded-full px-3 py-1.5 md:px-4 md:py-2 shadow-lg flex items-center gap-2"><span class="text-base md:text-xl">🚩</span><span class="text-[10px] md:text-sm font-medium text-foreground whitespace-normal leading-tight"><strong>Mayank</strong> just booked Darshan at Kedarnath</span></div></div></section>`;

  const missionSectionHtml = `<section class="py-16 md:py-24 bg-secondary/30"><div class="container mx-auto px-4"><div class="text-center mb-12"><h2 class="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-primary mb-4 section-title-center">Bridging the Gap Between You and the Divine</h2></div><div class="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center"><div class="relative rounded-2xl overflow-hidden shadow-2xl border-4 border-white/50"><video class="w-full h-full object-cover aspect-video" loop="" playsinline="" preload="none" poster="/assets/hd-poster.webp"><source src="/assets/hd.webm" type="video/webm" /><source src="/assets/hd.mp4" type="video/mp4" />Your browser does not support the video tag.</video></div><div class="space-y-6"><p class="text-lg text-foreground/80 leading-relaxed text-justify">At Namandarshan, we bridge the gap between devotion and destination. We are dedicated to simplifying India’s spiritual journeys by offering Guided Darshan Assistance, authentic Prasadam delivery, and detailed temple insights. We handle the logistics so you can focus entirely on your faith. Whether it is overcoming the barriers of distance or ensuring comfort for the elderly, we make sure the divine is always within your reach. Join our growing family of devotees and experience a pilgrimage that is as peaceful as the destination itself.</p><div class="pt-4"><a href="https://chat.whatsapp.com/D0jvm94aVqU9rnj0EgVSVI" target="_blank" rel="noopener noreferrer"><button class="${buttonClass({ size: 'lg', className: 'bg-green-600 hover:bg-green-700 text-white gap-2 text-lg px-8 rounded-full btn-glow' })}">Join Naman Parivar${icon.arrowRight('w-5 h-5')}</button></a></div></div></div></div></section>`;

  const aiYatraBannerHtml = `<section class="py-4 bg-[#f8fafc] dark:bg-[#0a0710]"><div class="container mx-auto px-4 max-w-6xl"><a class="group relative block w-full overflow-hidden rounded-2xl shadow-sm hover:shadow-md transition-all duration-300" style="background: linear-gradient(135deg, rgb(124, 58, 237), rgb(168, 85, 247));" href="/ai-yatra-planner"><div class="absolute inset-0 opacity-10 pointer-events-none"><svg class="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg"><defs><pattern id="sacred-geo" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M 20 0 L 40 20 L 20 40 L 0 20 Z" fill="none" stroke="currentColor" stroke-width="1"></path></pattern></defs><rect width="100%" height="100%" fill="url(#sacred-geo)"></rect></svg></div><div class="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between p-6 md:px-10 md:py-8 gap-6"><div class="flex-1"><div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 border border-white/30 text-white text-[10px] font-bold tracking-wider uppercase mb-3 backdrop-blur-sm shadow-sm">${icon.sparkles('w-3 h-3')}New Feature</div><h3 class="text-2xl md:text-3xl font-black text-white mb-2 leading-tight">Plan Your Custom Yatra with AI</h3><p class="text-white/80 text-sm md:text-base leading-relaxed max-w-2xl">Chat with our intelligent assistant to design a personalized spiritual itinerary tailored to your schedule and preferences.</p></div><div class="flex-shrink-0 w-full md:w-auto mt-2 md:mt-0"><div class="flex items-center justify-center gap-2 w-full md:w-auto bg-white text-violet-600 px-6 py-3 rounded-xl font-bold text-sm shadow-[0_4px_15px_rgba(0,0,0,0.1)] group-hover:shadow-[0_8px_25px_rgba(0,0,0,0.15)] transform transition-transform duration-300 group-hover:-translate-y-1">Try AI Planner${icon.arrowRight('w-4 h-4')}</div></div></div></a></div></section>`;

  const premiumTemplesHtml = `<section class="py-16 md:py-24 bg-secondary/30"><div class="container mx-auto px-4"><div class="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4"><div><p class="text-primary font-semibold mb-2">PREMIUM EXPERIENCE</p><h2 class="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-foreground">Our Premium Darshan</h2></div><a href="/darshan"><button class="${buttonClass({ variant: 'outline', className: 'gap-2' })}">View All Temples${icon.arrowRight('w-4 h-4')}</button></a></div><div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">${premiumCardsHtml}</div></div></section>`;

  const trendingSectionHtml = `<section id="trending-products" class="py-16 md:py-24 bg-gradient-to-b from-amber-50/40 via-white to-stone-50/50 border-y border-stone-200/60 relative overflow-hidden"><script type="application/ld+json">${trendingJsonLd}</script><div class="absolute -top-24 -left-24 w-96 h-96 bg-amber-200/20 rounded-full blur-3xl pointer-events-none"></div><div class="absolute -bottom-24 -right-24 w-96 h-96 bg-orange-200/20 rounded-full blur-3xl pointer-events-none"></div><div class="container mx-auto px-4 relative z-10"><div class="flex flex-col md:flex-row md:items-end justify-between mb-8 md:mb-12 gap-4"><div><div class="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-100/80 border border-amber-200 text-amber-800 text-xs font-semibold uppercase tracking-wider mb-3">${icon.sparkles('w-3.5 h-3.5 text-amber-600')}Festive &amp; Devotional Essentials</div><h2 class="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-stone-900 tracking-tight">Light Up Your Diwali with NamanKart</h2><p class="text-stone-600 text-sm md:text-base mt-2 max-w-2xl">Temple-sourced idols, authentic malas, pure puja kits, and sacred accessories delivered to illuminate your divine celebrations.</p></div><div class="flex items-center justify-between sm:justify-end gap-3 shrink-0"><div class="flex items-center gap-2"><button disabled="" aria-label="Previous products" class="p-2.5 rounded-full border transition-all bg-stone-100 border-stone-200 text-stone-300 cursor-not-allowed">${icon.chevronLeft('w-5 h-5')}</button><button aria-label="Next products" class="p-2.5 rounded-full border transition-all bg-white border-amber-300 text-stone-800 hover:bg-amber-50 hover:border-amber-400 shadow-sm cursor-pointer">${icon.chevronRight('w-5 h-5')}</button></div><a href="/product"><button class="${buttonClass({ variant: 'outline', className: 'gap-2 border-amber-300 bg-white/80 hover:bg-amber-50 text-amber-900 hover:text-amber-950 font-semibold shadow-xs transition-all hover:border-amber-400' })}">Explore All Products${icon.arrowRight('w-4 h-4 text-amber-600')}</button></a></div></div><div class="flex gap-4 sm:gap-5 overflow-x-auto scrollbar-none scroll-smooth py-3 px-1 -mx-1" style="scrollbar-width: none; -ms-overflow-style: none;">${trendingProductsHtml}</div><div class="mt-12 text-center bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-amber-500/10 rounded-2xl p-8 border border-amber-200/60 max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xs"><div class="text-left"><h3 class="font-display font-bold text-xl text-stone-900 flex items-center gap-2">${icon.shieldCheck('w-5 h-5 text-amber-600')}100% Temple-Sourced &amp; Authentic Spiritual Essentials</h3><p class="text-xs sm:text-sm text-stone-600 mt-1">Browse full NamanKart catalog including malas, idols, puja items, copper-brassware &amp; attars.</p></div><a class="shrink-0" href="/product"><button class="${buttonClass({ size: 'lg', className: 'bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white font-bold rounded-xl shadow-lg shadow-orange-500/20 transition-all hover:scale-105 gap-2 text-sm sm:text-base px-6 py-3' })}">Explore More Products${icon.arrowRight('w-5 h-5')}</button></a></div></div></section>`;

  // Initial <Suspense> + <RevealOnScroll> boundaries for the 10 below-the-fold lazy sections in Index/index.tsx.
  // React 18 hydrateRoot requires <!--$-->...<!--/$--> comment markers around Suspense boundaries.
  const lazyFallbacksHtml =
    '<!--$--><div class="duration-1000 ease-out opacity-0 min-h-[150px]" style="animation-duration:1000ms;animation-delay:0ms;opacity:0"></div><!--/$-->'.repeat(10);

  const body = `<!--$--><div class="min-h-screen">${renderHomeHeader(pathname, search)}<main style="padding-top: var(--header-height, 174px);">${panchangWidgetHtml}${heroSectionHtml}${missionSectionHtml}${aiYatraBannerHtml}${premiumTemplesHtml}${trendingSectionHtml}${lazyFallbacksHtml}</main>${renderHomeFooter()}</div><!--/$-->`;

  return {
    head: {
      title: 'Temple Darshan Assistance & Online Puja | Naman Darshan',
      description:
        'Book VIP temple darshan, online puja booking, prasad delivery and priority entry passes for major temples in India.',
      canonical,
      keywords:
        'darshan, Guided Darshan Assistance, Pandit Ji guidance, temple booking, online puja, Guided Darshan, temple entry pass',
      preloadImages: [
        {
          href: '/assets/Home_page_banner/namandarshan-app-banner-mobile.webp',
          media: '(max-width: 767px)',
          fetchPriority: 'high',
        },
        {
          href: '/assets/Home_page_banner/namandarshan-app-banner.webp',
          media: '(min-width: 768px)',
          fetchPriority: 'high',
        },
      ],
    },
    body,
    chrome: renderHomeAppChrome(),
    bootstrap: `window.__INITIAL_HOME_TEMPLES__=${JSON.stringify(premiumTemples).replace(/</g, '\\u003c')};`,
  };
};
