// SSR for /darshan/:slug.
//
// Source of truth: src/pages/Darshan/DarshanBookingPage.tsx
// API: GET /api/darshan/:slug (with fallback to ssrDarshans)

import { attr, esc, jsonForScript, mapJoin } from '../html';
import { icon } from '../icons';
import { button, badge, card, cardContent } from '../ui';
import { renderFooter, renderHeader } from '../shell';
import { fetchApi, unwrap } from '../data';
import { accordionItem, structuredDataScript } from './shared';
import { formatDarshanName } from '../slug';
import { ssrDarshans } from '../data/darshanFallbacks';
import type { RenderResult } from '../types';

const fixCase = (text?: string): string =>
  text ? text.replace(/jyotirlinga/gi, 'Jyotirlinga') : '';

export const renderDarshanDetail = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | null> => {
  const match = pathname.match(/^\/darshan\/([^/]+)/);
  if (!match) return null;
  const slug = match[1];

  // 1. Try fetching live API data
  let rawData = await fetchApi<any>(`/api/darshan/${slug}`);
  let temple = unwrap(rawData);

  // 2. Fallback to ssrDarshans if live API returned empty
  if (!temple || (!temple.name && !temple.title)) {
    const fullPathKey = `/darshan/${slug}`;
    const fallbackObj = ssrDarshans[fullPathKey] || ssrDarshans[slug];
    if (fallbackObj && fallbackObj.defaultData) {
      temple = fallbackObj.defaultData;
    }
  }

  // 3. Return null if record is not found (falls through to standard handling)
  if (!temple || (!temple.name && !temple.title)) {
    return null;
  }

  const darshanName = formatDarshanName(temple.name || temple.title);
  const locationText = temple.location || 'India';
  const descriptionText = temple.description || '';
  const historyText = temple.historyArchitectureDesc || temple.history || '';
  const scheduleText = temple.scheduleDescription || '';
  const scheduleList: Array<{ label: string; time: string }> = Array.isArray(temple.schedule)
    ? temple.schedule
    : [];
  const imageUrl = temple.image || 'https://namandarshan.com/assets/logo.png';

  // Dynamic Title Logic matching DarshanBookingPage.tsx
  let pageTitle = temple.seoTitle;
  if (!pageTitle) {
    pageTitle = `${darshanName} Assistance`;
    if (slug.includes('ram-mandir')) {
      pageTitle = 'Ayodhya Ram Mandir Darshan Assistance';
    } else if (slug.includes('somnath-jyotirlinga')) {
      pageTitle = 'Somnath Temple Darshan Assistance Jyotirlinga';
    }
  }

  const seoDescription =
    fixCase(temple.seoDescription) ||
    `${fixCase(descriptionText).substring(0, 150)}...`;

  const keywords = Array.isArray(temple.seoKeywords)
    ? temple.seoKeywords.join(', ')
    : temple.seoKeywords || `Darshan Assistance, ${darshanName}, ${locationText}, Temple Darshan Guide`;

  const body = `<div class="min-h-screen flex flex-col bg-background">
    ${renderHeader(pathname, search)}
    <main class="flex-grow pt-36 md:pt-44 lg:pt-48 pb-16">
        <div class="container mx-auto px-6 md:px-16 pb-8">
            <div class="flex items-center gap-2 text-sm text-muted-foreground mb-8">
                <a href="/" class="hover:text-primary transition-colors">Home</a>
                ${icon.chevronRight('w-4 h-4')}
                <a href="/darshan" class="hover:text-primary transition-colors">Darshan</a>
                ${icon.chevronRight('w-4 h-4')}
                <span class="text-foreground font-medium">${esc(darshanName)}</span>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-8 items-center mb-12">
                <div class="relative h-[300px] md:h-[500px] w-full rounded-3xl overflow-hidden shadow-2xl">
                    <img src="${attr(imageUrl)}" alt="${attr(darshanName)}" class="w-full h-full object-cover" />
                </div>
                <div class="space-y-6">
                    <div class="flex items-center gap-2 text-orange-600 font-medium">
                        ${icon.mapPin('w-5 h-5')}
                        <span>${esc(locationText)}</span>
                    </div>
                    <div>
                        <h1 class="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 leading-tight">
                            ${esc(darshanName)}
                        </h1>
                    </div>
                    ${temple.subtitle ? `<p class="text-xl text-orange-600 font-medium">${esc(temple.subtitle)}</p>` : ''}
                    <div class="prose prose-stone max-w-none text-muted-foreground text-base leading-relaxed">
                        <p>${esc(descriptionText)}</p>
                    </div>
                    <div class="space-y-3 pt-4">
                        ${button('Book Guided Darshan', { size: 'lg', className: 'w-full bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white shadow-md font-semibold text-lg py-6' })}
                    </div>
                </div>
            </div>

            ${historyText ? `<section class="mb-12 bg-white rounded-2xl p-8 shadow-sm border border-orange-100">
                <h2 class="font-display text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                    ${icon.landmark('w-6 h-6 text-orange-600')}
                    History & Architecture
                </h2>
                <div class="prose prose-orange max-w-none text-gray-700 leading-relaxed whitespace-pre-line">
                    <p>${esc(historyText)}</p>
                </div>
            </section>` : ''}

            ${(scheduleText || scheduleList.length > 0) ? `<section class="mb-12 bg-white rounded-2xl p-8 shadow-sm border border-orange-100">
                <h2 class="font-display text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                    ${icon.clock('w-6 h-6 text-orange-600')}
                    Darshan Timings & Schedule
                </h2>
                ${scheduleText ? `<p class="text-gray-600 mb-6">${esc(scheduleText)}</p>` : ''}
                ${scheduleList.length > 0 ? `<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    ${mapJoin(scheduleList, (item) => `<div class="p-4 bg-orange-50/50 rounded-xl border border-orange-100">
                        <div class="font-semibold text-gray-900">${esc(item.label)}</div>
                        <div class="text-sm text-orange-700 font-medium">${esc(item.time)}</div>
                    </div>`)}
                </div>` : ''}
            </section>` : ''}

            <div class="mt-8 p-4 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-800 leading-relaxed">
                <p><strong>Disclaimer:</strong> Naman Darshan is an independent platform providing guided darshan assistance, itinerary planning, and travel support for devotees. We are not affiliated with, authorized by, or associated with any official temple administration or trust. We do not sell VIP passes or direct temple entry tickets.</p>
            </div>
        </div>
    </main>
    ${renderFooter()}
</div>`;

  return {
    head: {
      title: pageTitle,
      description: seoDescription,
      keywords,
      canonical,
      ogTitle: pageTitle,
      ogDescription: seoDescription,
      ogImage: imageUrl,
      ogType: 'article',
      twitterCard: 'summary_large_image',
      structuredDataHtml: temple.structuredData
        ? structuredDataScript(temple.structuredData)
        : '',
    },
    body,
    bootstrap: `window.__INITIAL_TEMPLE_DATA__ = ${jsonForScript(temple)};`,
    debug: { slug, source: temple.id ? 'api_or_fallback' : 'fallback' },
  };
};
