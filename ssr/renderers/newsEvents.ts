// SSR for /news-events and /news-events/:slug
//   src/pages/NewsEvents.tsx
//   src/pages/NewsEvents/NewsDetail.tsx
//
// Records come from ssr/data/newsDataSsr.ts (see the header there for why
// src/data/newsData.ts cannot be imported directly).

import { attr, esc } from '../html.js';
import { icon } from '../icons.js';
import { container, layout, DEFAULT_SEO_DESCRIPTION, DEFAULT_SEO_TITLE } from '../components/layout.js';
import { renderShareGuide } from '../components/shareGuide.js';
import type { RenderResult } from '../types.js';
import { ssrNewsData } from '../data/newsDataSsr.js';

export const renderNewsEventsListing = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | null> => {
  const body = layout(
    pathname,
    search,
    container(
      `<div class="text-center mb-16">
                    <h1 class="font-handwriting text-5xl md:text-6xl font-normal text-orange-500 mb-4 animate-fade-in-up">
                        News &amp; Events
                    </h1>
                </div>

                <div class="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                    ${ssrNewsData
                      .map(
                        (item, index) => `<a href="/news-events/${attr(item.slug)}" class="group bg-white rounded-lg shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden animate-fade-in-up" style="animation-delay: ${index * 100}ms"><div class="relative aspect-[4/3] overflow-hidden"><img src="${attr(item.image)}" alt="${attr(item.title)}" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" /></div><div class="bg-stone-100 p-6 text-center space-y-3"><h3 class="font-bold text-lg text-stone-800 line-clamp-2 leading-tight group-hover:text-orange-600 transition-colors">${esc(item.title)}</h3><div class="w-10 h-0.5 bg-stone-300 mx-auto"></div><p class="text-xs text-stone-500 font-medium uppercase tracking-wider">${esc(item.date)}</p></div></a>`
                      )
                      .join('')}
                </div>`,
      'py-12 md:py-20'
    )
  );

  return {
    head: {
      title: 'News & Events | Naman Darshan',
      description: 'Latest news, announcements and devotional events from Naman Darshan.',
      canonical,
    },
    body,
    debug: { items: ssrNewsData.length },
  };
};

export const renderNewsDetail = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | null> => {
  const match = pathname.match(/^\/news-events\/([^/]+)$/);
  if (!match) return null;
  const item = ssrNewsData.find((n) => n.slug === match[1]);
  if (!item) return null;

  const body = layout(
    pathname,
    search,
    `<article class="min-h-screen bg-stone-50 pt-24 pb-16">${container(
      `<div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                        <a href="/news-events" class="inline-flex items-center text-stone-600 hover:text-orange-600 transition-colors">${icon.arrowLeft('w-4 h-4 mr-2')}Back to News</a>
                        ${renderShareGuide()}
                    </div>

                    <h1 class="font-display text-4xl md:text-5xl font-bold text-stone-900 mb-6 leading-tight">
                        ${esc(item.title)}
                    </h1>

                    <div class="flex items-center gap-6 text-stone-500 mb-8 text-sm border-b border-stone-200 pb-8">
                        <div class="flex items-center gap-2">${icon.calendar('w-4 h-4')}${esc(item.date)}</div>
                    </div>

                    <div class="aspect-video w-full rounded-2xl overflow-hidden shadow-lg mb-10">
                        <img src="${attr(item.image)}" alt="${attr(item.title)}" class="w-full h-full object-cover" />
                    </div>

                    <div class="prose prose-stone prose-lg max-w-none prose-headings:font-display prose-headings:text-stone-900 prose-p:text-stone-700 prose-a:text-orange-600">${item.content}</div>`,
      'max-w-4xl'
    )}</article>`
  );

  return {
    head: {
      title: `${item.title} | Temple Whisperer`,
      description: item.summary,
      canonical,
      image: item.image,
    },
    body,
    debug: { slug: item.slug },
  };
};
