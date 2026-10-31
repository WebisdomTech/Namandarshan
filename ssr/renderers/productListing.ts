// SSR for /product — src/pages/Product/index.tsx
//
// The catalogue is the static PRODUCTS_DATA module the page itself imports, so the
// markup lists exactly the products the client renders. Product detail pages
// (/product/:slug) are disallowed in robots.txt and are not rendered here.

import { attr, esc } from '../html';
import { icon } from '../icons';
import { renderFooter, renderHeader } from '../shell';
import { PRODUCTS_DATA } from '../../src/pages/Product/data';
import type { RenderResult } from '../types';

const inr = (n: number): string => n.toLocaleString('en-IN');

export const renderProductListing = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | null> => {
  const categories = ['all', ...Array.from(new Set(PRODUCTS_DATA.map((p) => p.category)))];

  const cards = PRODUCTS_DATA.map(
    (product) => `<div class="group bg-white rounded-2xl border border-stone-200/80 shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col cursor-pointer">
      <div class="relative aspect-square overflow-hidden bg-stone-100/60 p-4 flex items-center justify-center"><img src="${attr(product.image)}" alt="${attr(product.name)}" loading="lazy" class="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500" /><span class="absolute top-3 left-3 bg-gradient-to-r from-orange-600 to-amber-600 text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow-sm">${esc(product.discount)}</span><span class="absolute bottom-3 right-3 bg-white/90 backdrop-blur-xs text-stone-700 text-[10px] font-semibold px-2 py-0.5 rounded-md border border-stone-200 shadow-xs">${esc(product.brand)}</span></div>
      <div class="p-4 flex-1 flex flex-col justify-between gap-3"><div><span class="text-[11px] font-semibold uppercase text-amber-700 tracking-wider">${esc(product.category)}</span><h3 class="font-semibold text-stone-900 text-sm md:text-base line-clamp-1 mt-0.5 group-hover:text-orange-700 transition-colors"><a href="/product/${attr(product.slug)}">${esc(product.name)}</a></h3><p class="text-xs text-stone-500 line-clamp-2 mt-1 leading-relaxed">${esc(product.description)}</p></div>
      <div class="flex items-center gap-1.5 text-xs text-amber-600 font-medium"><div class="flex items-center gap-1 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200/60">${icon.star('w-3.5 h-3.5 fill-amber-500 text-amber-500')}<span>${product.ratingValue}</span></div><span class="text-stone-400 text-[11px]">(${product.reviewCount} reviews)</span></div>
      <div class="pt-2 border-t border-stone-100 flex items-center justify-between gap-2 mt-1"><div><div class="flex items-baseline gap-1.5"><span class="font-extrabold text-stone-900 text-lg">₹${inr(product.price)}</span><span class="text-xs text-stone-400 line-through">₹${inr(product.originalPrice)}</span></div></div><a href="/product/${attr(product.slug)}" class="inline-flex items-center justify-center h-9 px-3 bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded-xl text-xs gap-1 shadow-sm transition-all hover:shadow-md shrink-0">${icon.shoppingBag('w-3.5 h-3.5')}Order Now</a></div></div>
    </div>`
  ).join('');

  const body = `<div class="min-h-screen flex flex-col bg-stone-50">${renderHeader(pathname, search)}<main class="flex-grow pt-40 md:pt-48 lg:pt-52 pb-20">
      <section class="bg-gradient-to-b from-amber-500/10 via-orange-500/10 to-transparent py-12 md:py-16 mb-12 border-b border-amber-200/60"><div class="container mx-auto px-4 text-center max-w-4xl"><div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-100/90 border border-amber-200 text-amber-800 text-xs font-semibold uppercase tracking-wider mb-4">${icon.sparkles('w-4 h-4 text-amber-600')}100% Temple-Sourced &amp; Authentic Essentials</div><h1 class="font-display text-3xl sm:text-4xl md:text-5xl font-extrabold text-stone-900 mb-4 tracking-tight leading-tight">Light Up Your Divine Home with NamanKart</h1><p class="text-stone-600 text-base md:text-lg max-w-2xl mx-auto leading-relaxed">Temple-crafted idols, authentic Nepal malas, pure puja kits, and sacred brassware delivered with utmost sanctity to your doorstep.</p></div></section>
      <div class="container mx-auto px-4 max-w-6xl mb-10"><div class="bg-white rounded-3xl p-6 shadow-sm border border-stone-200/80 flex flex-col md:flex-row items-center justify-between gap-4"><div class="relative w-full md:w-80">${icon.search('w-4 h-4 absolute left-3.5 top-3.5 text-stone-400')}<input type="text" placeholder="Search products, idols, malas..." value="" class="flex w-full border bg-background px-3 py-2 ring-offset-background pl-10 h-11 text-sm rounded-xl border-stone-200" /></div><div class="flex flex-wrap items-center gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0 scrollbar-none">${categories
        .map((cat) => `<button type="button" class="px-4 py-2 rounded-xl text-xs font-semibold transition-all capitalize shrink-0 ${cat === 'all' ? 'bg-amber-600 text-white shadow-sm' : 'bg-stone-100 text-stone-700 hover:bg-amber-50 hover:text-amber-900 border border-stone-200/60'}">${esc(cat === 'all' ? 'All Products' : cat)}</button>`)
        .join('')}</div></div></div>
      <div class="container mx-auto px-4 max-w-6xl mb-20"><div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">${cards}</div></div>
    </main>${renderFooter()}</div>`;

  return {
    head: {
      title: 'NamanKart Spiritual & Devotional Products | Naman Darshan',
      description: 'Explore 100% temple-sourced idols, authentic malas, pure puja samagri kits, brass thalis & sacred essentials delivered to your doorstep.',
      keywords: 'NamanKart Products, Spiritual Essentials, Temple Idols, Puja Kits, Rudraksha Mala, Brass Puja Thali, Bhagavad Gita',
      canonical,
    },
    body,
    debug: { products: PRODUCTS_DATA.length },
  };
};
