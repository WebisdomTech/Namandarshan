// SSR for /bhajan-aarti — src/pages/Arti/index.tsx
//
// The list comes from GET /api/aarti, the same endpoint the page calls on mount.
// Search and type filters are empty on first paint, so every record is rendered.
// If the API is unavailable the renderer returns null and the route falls back
// to the normal client-rendered shell.

import { attr, esc } from '../html.js';
import { icon } from '../icons.js';
import { renderFooter, renderHeader } from '../shell.js';
import { renderShareGuide } from '../components/shareGuide.js';
import { fetchApi } from '../data.js';
import type { RenderResult } from '../types.js';

interface Aarti {
  slug: string;
  thumbnail?: string;
  type?: string;
  tags?: string[];
  title?: { hindi?: string; english?: string };
  deity?: { hindi?: string; english?: string };
}

/** Mirrors the aarti/bhajan classification used by the page for the card label. */
const isAartiRecord = (a: Aarti): boolean => {
  if (a.type) return a.type === 'aarti';
  const et = (a.title?.english || '').toLowerCase();
  const ht = (a.title?.hindi || '').toLowerCase();
  const tg = (a.tags || []).map((t) => t.toLowerCase());
  return et.includes('aarti') || ht.includes('आरती') || tg.includes('aarti') || tg.includes('आरती');
};

const statCard = (iconSvg: string, value: string, label: string): string =>
  `<div class="bg-white rounded-3xl p-8 shadow-sm border border-orange-100">
              ${iconSvg}

              <h3 class="text-3xl font-black text-stone-900">${esc(value)}</h3>

              <p class="text-stone-600 font-medium mt-2">
                ${esc(label)}
              </p>
            </div>`;

const filterOption = (id: string, label: string, count: number): string =>
  `<label class="${attr(
    `flex items-center gap-3 px-5 py-2.5 rounded-xl border text-sm font-black cursor-pointer transition-all duration-300 select-none ${
      id === 'all'
        ? 'bg-orange-500 border-orange-500 text-white shadow-md shadow-orange-100/50'
        : 'bg-white border-stone-200 text-stone-600 hover:bg-stone-50 hover:border-stone-300'
    }`
  )}"><div class="relative flex items-center justify-center"><input type="radio" name="filterType" value="${attr(id)}"${id === 'all' ? ' checked' : ''} class="sr-only" /><div class="${attr(
    `w-4.5 h-4.5 rounded-full border-2 flex items-center justify-center transition-all ${
      id === 'all' ? 'border-white bg-white' : 'border-stone-300 bg-stone-50'
    }`
  )}">${id === 'all' ? '<div class="w-2 h-2 rounded-full bg-orange-600"></div>' : ''}</div></div><span>${esc(label)}</span></label>`;

const aartiCard = (aarti: Aarti, index = 0): string => {
  const hindiTitle = aarti.title?.hindi
    ? aarti.title.hindi.replace(/\bLyrics\b/gi, 'लिरिक्स').trim()
    : '';
  const englishLine =
    aarti.title?.english &&
    /[ऀ-ॿ]/.test(aarti.title.english) &&
    aarti.slug === 'शिव-जी-की-आरती–ॐ-जय-शिव-ओंकारा-Lyrics'
      ? 'Shiv Ji Ki Aarti - Om Jai Shiv Omkara'
      : aarti.title?.english || '';
  const loadingAttr = index < 3 ? 'loading="eager"' : 'loading="lazy"';
  const priorityAttr = index === 0 ? ' fetchpriority="high"' : '';

  return `<div class="group bg-white rounded-[32px] overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-500 border border-orange-100"><div class="relative h-72 overflow-hidden"><img src="${attr(aarti.thumbnail)}" alt="${attr(aarti.title?.hindi)}" width="400" height="288" ${loadingAttr} decoding="async"${priorityAttr} class="w-full h-full object-contain group-hover:scale-110 transition-transform duration-700" /><div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div><div class="absolute bottom-6 left-6 right-6"><div class="inline-flex items-center gap-2 bg-orange-500/90 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.2em] text-white mb-3">${icon.flame('w-3 h-3')}${esc(aarti.deity?.hindi)}</div><h2 class="text-2xl font-black text-white leading-tight">${esc(hindiTitle)}</h2><p class="text-orange-100 text-sm mt-1">${esc(englishLine)}</p></div></div><div class="p-7"><a href="/bhajan-aarti/${attr(aarti.slug)}" class="inline-flex items-center gap-2 text-orange-600 font-bold hover:text-orange-700 transition-colors">${esc(
    isAartiRecord(aarti) ? 'Read Full Aarti' : 'Read Full Bhajan'
  )}${icon.arrowRight('w-4 h-4 group-hover:translate-x-1 transition-transform')}</a></div></div>`;
};

export const renderArtiListing = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | null> => {
  const payload = await fetchApi<any>('/api/aarti');
  const records: Aarti[] = Array.isArray(payload?.data)
    ? payload.data
    : Array.isArray(payload)
      ? payload
      : [];
  if (!records.length) return null;

  const aartiCount = records.filter(isAartiRecord).length;

  const body = `<div class="min-h-screen flex flex-col bg-stone-50">
    ${renderHeader(pathname, search)}

    <main class="flex-grow pt-40 md:pt-48 lg:pt-52 pb-16">
        <div class="container mx-auto px-4 mb-8">
          <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-4 rounded-2xl shadow-sm border border-orange-100">
            <nav class="flex items-center space-x-2 text-sm text-stone-500">
              <a href="/" class="hover:text-primary transition-colors">
                Home
              </a>

              <span>/</span>

              <span class="text-primary font-medium">Aarti</span>
            </nav>

            ${renderShareGuide()}
          </div>
        </div>

        <div class="container mx-auto px-4 mb-16">
          <div class="bg-gradient-to-r from-orange-600 via-orange-500 to-amber-500 rounded-[40px] overflow-hidden shadow-2xl relative">
            <div class="absolute inset-0 opacity-10">
              <div class="absolute top-10 left-10">
                ${icon.flame('w-40 h-40 text-white')}
              </div>
            </div>

            <div class="relative z-10 px-8 py-16 md:px-16 md:py-24 text-center text-white">
              <div class="inline-flex items-center gap-2 bg-white/20 border border-white/20 px-5 py-2 rounded-full text-xs font-black uppercase tracking-[0.25em] mb-6">
                ${icon.music2('w-4 h-4')}
                Divine Collection
              </div>

              <h1 class="text-4xl md:text-6xl font-black tracking-tight leading-tight mb-6">
                Hindu Aarti, Bhajan Lyrics, Audio &amp; Devotional Songs
              </h1>

              <p class="max-w-3xl mx-auto text-orange-50 text-lg leading-relaxed">
                Explore thousands of Hindu bhajans, aarti lyrics, devotional songs, chalisas, mantras, audio and videos in Hindi and English for every deity and festival.
              </p>
            </div>
          </div>
        </div>

        <div class="container mx-auto px-4 mb-16">
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            ${statCard(icon.bookOpen('w-12 h-12 text-orange-600 mb-5'), '100+', 'Devotional Aartis')}

            ${statCard(icon.heart('w-12 h-12 text-orange-600 mb-5'), 'Hindi + English', 'Multilingual Lyrics')}

            ${statCard(icon.flame('w-12 h-12 text-orange-600 mb-5'), 'Spiritual Meaning', 'Significance & Benefits')}
          </div>
        </div>

        <div class="container mx-auto px-4 mb-12">
          <div class="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-orange-100/80 flex flex-col lg:flex-row gap-6 items-center justify-between">
            <div class="relative w-full lg:max-w-2xl">
              ${icon.search('absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400 pointer-events-none')}
              <input type="text" placeholder="search arti , bhajans" class="w-full pl-12 pr-4 py-4 bg-stone-50 border border-stone-200 rounded-2xl text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all text-base font-medium" value="" />
            </div>

            <div class="flex flex-col sm:flex-row items-start sm:items-center gap-4 w-full lg:w-auto">
              <div class="flex flex-wrap items-center gap-3">
                ${filterOption('all', 'All', records.length)}${filterOption('aarti', 'Aarti', aartiCount)}${filterOption('bhajan', 'Bhajan', records.length - aartiCount)}
              </div>
            </div>
          </div>
        </div>

        <div class="container mx-auto px-4">
          <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
            ${records.map(aartiCard).join('')}
          </div>
        </div>
    </main>

    ${renderFooter()}
  </div>`;

  return {
    head: {
      title: 'Bhajan, Aarti Lyrics & Devotional Songs | Naman Darshan',
      description:
        'Listen to Hindu bhajans, aartis, lyrics and devotional songs dedicated to Shiva, Krishna, Ram, Hanuman, Durga and many other deities.',
      canonical,
      keywords: 'Aarti, Bhajan, Durga Aarti, Hindi Bhajan, Devotional Songs, Spiritual Lyrics',
    },
    body,
    debug: { records: records.length },
  };
};
