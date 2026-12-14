// SSR renderer for the Homepage ('/')
// Source of truth: src/pages/Index/index.tsx + src/pages/Index/components/*

import { attr, esc, mapJoin } from '../html.js';
import { renderFooter, renderHeader } from '../shell.js';
import { icon } from '../icons.js';
import { button } from '../ui.js';
import { asArray, fetchApi } from '../data.js';
import { generateSlug } from '../slug.js';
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

  const trendingProductsHtml = TRENDING_PRODUCTS.map(
    (p) => `<div class="snap-start shrink-0 flex-[0_0_82%] sm:flex-[0_0_calc(50%-0.625rem)] md:flex-[0_0_calc(33.333%-0.833rem)] lg:flex-[0_0_calc(25%-0.938rem)] xl:flex-[0_0_calc(20%-1rem)] group bg-white rounded-2xl border border-stone-200/80 shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col justify-between">
      <div class="relative aspect-square overflow-hidden bg-stone-100/60 flex items-center justify-center p-4">
        <img src="${attr(p.image)}" alt="${attr(p.name)}" loading="lazy" class="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500" />
        <span class="absolute top-3 left-3 bg-gradient-to-r from-orange-600 to-amber-600 text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow-sm">${esc(p.discount)}</span>
        <span class="absolute bottom-3 right-3 bg-white/90 backdrop-blur-xs text-stone-700 text-[10px] font-semibold px-2 py-0.5 rounded-md border border-stone-200 shadow-xs">${esc(p.brand)}</span>
      </div>
      <div class="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <span class="text-[11px] font-semibold uppercase text-amber-700 tracking-wider">${esc(p.category)}</span>
          <h3 class="font-semibold text-stone-900 text-sm md:text-base line-clamp-1 mt-0.5 group-hover:text-orange-700 transition-colors">${esc(p.name)}</h3>
          <p class="text-xs text-stone-500 line-clamp-2 mt-1 leading-relaxed">${esc(p.description)}</p>
        </div>
        <div class="flex items-center gap-1.5 text-xs text-amber-600 font-medium">
          <div class="flex items-center gap-1 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200/60">
            ${icon.star('w-3.5 h-3.5 fill-amber-500 text-amber-500')}
            <span>${p.ratingValue}</span>
          </div>
          <span class="text-stone-400 text-[11px]">(${p.reviewCount} reviews)</span>
        </div>
        <div class="pt-2 border-t border-stone-100 flex items-center justify-between gap-2 mt-1">
          <div>
            <div class="flex items-baseline gap-1.5">
              <span class="font-extrabold text-stone-900 text-lg">₹${p.price.toLocaleString('en-IN')}</span>
              <span class="text-xs text-stone-400 line-through">₹${p.originalPrice.toLocaleString('en-IN')}</span>
            </div>
          </div>
          <a href="/checkout" class="shrink-0">
            ${button('Order Now', { variant: 'default', className: 'bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs gap-1 shadow-sm' })}
          </a>
        </div>
      </div>
    </div>`
  ).join('');

  const content = `
    <main class="flex-grow min-h-screen">
      <!-- Panchang / Aaj Ki Tithi Banner -->
      <section class="bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 text-white py-2.5 px-4 shadow-sm">
        <div class="container mx-auto flex flex-wrap items-center justify-between gap-2 text-xs md:text-sm">
          <div class="flex items-center gap-2 font-medium">
            <span class="bg-white/20 px-2 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider">Aaj Ki Tithi</span>
            <span>Discover Daily Panchang, Choghadiya & Auspicious Timings</span>
          </div>
          <a href="/aaj-ki-tithi" class="font-bold underline hover:text-amber-100 transition-colors flex items-center gap-1">
            View Today's Panchang ${icon.arrowRight('w-3.5 h-3.5')}
          </a>
        </div>
      </section>

      <!-- Hero Section -->
      <section class="relative bg-stone-900 text-white min-h-[500px] md:min-h-[600px] flex items-center overflow-hidden">
        <div class="absolute inset-0 z-0">
          <picture>
            <source media="(max-width: 767px)" srcset="/assets/Home_page_banner/namandarshan-app-banner-mobile.webp" />
            <img src="/assets/Home_page_banner/namandarshan-app-banner.webp" alt="NamanDarshan app promotion featuring live temple darshan, online puja, prasadam, and the Google Play download option" class="w-full h-full object-cover object-center opacity-40" fetchpriority="high" loading="eager" />
          </picture>
          <div class="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-900/60 to-transparent"></div>
        </div>

        <div class="container mx-auto px-4 relative z-10 py-16 text-center max-w-4xl">
          <p class="text-amber-400 font-semibold text-sm md:text-base uppercase tracking-widest mb-3">NAMANDARSHAN – SPIRITUAL & TEMPLE APP</p>
          <h1 class="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-white mb-4 leading-tight">
            Discover Divine India with the NamanDarshan App
          </h1>
          <p class="text-stone-300 text-base md:text-lg max-w-2xl mx-auto mb-8 leading-relaxed">
            Enjoy Live Temple Darshan, Book Online Puja & Seva, Order Prasadam to Your Home, and Explore Your Spiritual Journey Anytime, Anywhere.
          </p>

          <div class="flex flex-wrap justify-center gap-4">
            <a href="https://play.google.com/store/apps/details?id=com.webisdom.namandarshan&pcampaignid=web_share" target="_blank" rel="noopener noreferrer">
              ${button('Download the NamanDarshan App', { variant: 'default', className: 'bg-gradient-to-r from-orange-600 to-amber-600 text-white font-bold px-8 py-3 rounded-xl text-base shadow-lg hover:scale-105 transition-all' })}
            </a>
            <a href="/darshan">
              ${button('View All Temples & Shrines', { variant: 'outline', className: 'bg-white/10 text-white border-white/30 font-semibold px-8 py-3 rounded-xl text-base hover:bg-white/20 transition-all' })}
            </a>
          </div>
        </div>
      </section>

      <!-- Quick Services Bar -->
      <section class="py-10 bg-white border-b border-stone-200/80">
        <div class="container mx-auto px-4">
          <div class="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <a href="/darshan" class="p-6 rounded-2xl bg-amber-50/60 border border-amber-200/60 hover:shadow-md transition-all group">
              <div class="w-12 h-12 mx-auto rounded-full bg-amber-100 flex items-center justify-center text-amber-700 mb-3 group-hover:scale-110 transition-transform">${icon.building2('w-6 h-6')}</div>
              <h3 class="font-bold text-stone-900 text-base">Temple Darshan</h3>
              <p class="text-xs text-stone-600 mt-1">Guided darshan & coordination</p>
            </a>
            <a href="/puja" class="p-6 rounded-2xl bg-orange-50/60 border border-orange-200/60 hover:shadow-md transition-all group">
              <div class="w-12 h-12 mx-auto rounded-full bg-orange-100 flex items-center justify-center text-orange-700 mb-3 group-hover:scale-110 transition-transform">${icon.sparkles('w-6 h-6')}</div>
              <h3 class="font-bold text-stone-900 text-base">Online Pujas</h3>
              <p class="text-xs text-stone-600 mt-1">Sacred Sankalp rituals</p>
            </a>
            <a href="/prasadam" class="p-6 rounded-2xl bg-amber-50/60 border border-amber-200/60 hover:shadow-md transition-all group">
              <div class="w-12 h-12 mx-auto rounded-full bg-amber-100 flex items-center justify-center text-amber-700 mb-3 group-hover:scale-110 transition-transform">${icon.shoppingBag('w-6 h-6')}</div>
              <h3 class="font-bold text-stone-900 text-base">Temple Prasadam</h3>
              <p class="text-xs text-stone-600 mt-1">Fresh sanctified prasad delivery</p>
            </a>
            <a href="/yatra" class="p-6 rounded-2xl bg-orange-50/60 border border-orange-200/60 hover:shadow-md transition-all group">
              <div class="w-12 h-12 mx-auto rounded-full bg-orange-100 flex items-center justify-center text-orange-700 mb-3 group-hover:scale-110 transition-transform">${icon.mapPin('w-6 h-6')}</div>
              <h3 class="font-bold text-stone-900 text-base">Yatra Packages</h3>
              <p class="text-xs text-stone-600 mt-1">Seamless pilgrimage tours</p>
            </a>
          </div>
        </div>
      </section>

      <!-- Mission Section -->
      <section class="py-16 bg-stone-50/50 border-b border-stone-200/60">
        <div class="container mx-auto px-4 max-w-5xl text-center">
          <h2 class="font-display text-3xl md:text-4xl font-bold text-stone-900 mb-4">Bridging the Gap Between Devotees & Shrines</h2>
          <p class="text-stone-600 text-base md:text-lg leading-relaxed max-w-3xl mx-auto">
            Naman Darshan makes temple visits and sacred rituals simple, serene, and hassle-free. From guided darshan coordination to online pujas and authentic prasadam, we serve as your trusted companion on every devotional path.
          </p>
        </div>
      </section>

      <!-- Premium Darshan Section -->
      <section class="py-16 md:py-24 bg-white border-b border-stone-200/60">
        <div class="container mx-auto px-4">
          <div class="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div>
              <p class="text-amber-700 font-semibold text-xs uppercase tracking-wider mb-2">PREMIUM EXPERIENCE</p>
              <h2 class="font-display text-3xl md:text-4xl font-bold text-stone-900">Our Premium Darshan</h2>
            </div>
            <a href="/darshan">
              ${button('View All Temples', { variant: 'outline', className: 'gap-2 font-medium' })}
            </a>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            ${mapJoin(premiumTemples, (temple) => {
              const slug = temple.slug || generateSlug(temple.name, 'darshan');
              const imageUrl = getDarshanThumbnailUrl(slug, temple.image);
              return `<div class="group bg-white rounded-2xl overflow-hidden border border-stone-200 shadow-sm hover:shadow-lg transition-all">
              <div class="h-56 overflow-hidden">
                <img src="${attr(imageUrl)}" alt="${attr(temple.name)}" loading="lazy" decoding="async" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              </div>
              <div class="p-6">
                <h3 class="font-bold text-stone-900 text-xl mb-2">${esc(temple.name)}</h3>
                <p class="text-xs text-stone-500 mb-4">${esc(temple.location)}</p>
                <a href="${attr(`/darshan/${slug}`)}">${button('View Darshan Details', { variant: 'outline', className: 'w-full font-semibold' })}</a>
              </div>
            </div>`;
            })}
          </div>
        </div>
      </section>

      <!-- Trending Products Section from NamanKart -->
      <section class="py-16 md:py-24 bg-gradient-to-b from-amber-50/40 via-white to-stone-50/50 border-b border-stone-200/60">
        <div class="container mx-auto px-4">
          <div class="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div>
              <div class="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-100/80 border border-amber-200 text-amber-800 text-xs font-semibold uppercase tracking-wider mb-3">
                ${icon.sparkles('w-3.5 h-3.5 text-amber-600')}
                Festive & Devotional Essentials
              </div>
              <h2 class="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-stone-900 tracking-tight">
                Light Up Your Diwali with NamanKart
              </h2>
              <p class="text-stone-600 text-sm md:text-base mt-2 max-w-2xl">
                Temple-sourced idols, authentic malas, pure puja kits, and sacred accessories delivered to illuminate your divine celebrations.
              </p>
            </div>

            <a href="https://www.namankart.com/product" target="_blank" rel="noopener noreferrer">
              ${button('Explore All Products', { variant: 'outline', className: 'gap-2 border-amber-300 bg-white/80 hover:bg-amber-50 text-amber-900 font-semibold' })}
            </a>
          </div>

          <div class="flex gap-4 sm:gap-5 overflow-x-auto scrollbar-none snap-x snap-mandatory scroll-smooth py-3 px-1 -mx-1" style="scrollbar-width: none; -ms-overflow-style: none;">
            ${trendingProductsHtml}
          </div>

          <div class="mt-12 text-center bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-amber-500/10 rounded-2xl p-8 border border-amber-200/60 max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
            <div class="text-left">
              <h3 class="font-display font-bold text-xl text-stone-900">100% Temple-Sourced & Authentic Spiritual Essentials</h3>
              <p class="text-xs sm:text-sm text-stone-600 mt-1">Browse full NamanKart catalog including malas, idols, puja items, copper-brassware & attars.</p>
            </div>
            <a href="https://www.namankart.com/product" target="_blank" rel="noopener noreferrer" class="shrink-0">
              ${button('Explore More Products', { variant: 'default', className: 'bg-gradient-to-r from-orange-600 to-amber-600 text-white font-bold rounded-xl px-6 py-3 text-base shadow-lg' })}
            </a>
          </div>
        </div>
      </section>
    </main>
  `;

  const body = `<div class="min-h-screen">
    ${renderHeader(pathname, search)}
${content}
    ${renderFooter()}
  </div>`;

  return {
    head: {
      title: 'Temple Darshan Assistance & Online Puja | Naman Darshan',
      description:
        'Book VIP temple darshan, online puja booking, prasad delivery and priority entry passes for major temples in India.',
      canonical,
      keywords:
        'darshan, Guided Darshan Assistance, Pandit Ji guidance, temple booking, online puja, Guided Darshan, temple entry pass',
    },
    body,
  };
};
