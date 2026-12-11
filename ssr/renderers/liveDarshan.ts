// SSR for /live-darshan
//   src/pages/LiveDarshan/index.tsx
//   src/pages/LiveDarshan/components/LiveDarshanCard.tsx
//
// src/data/liveDarshanData.ts has no asset imports, so it is imported directly —
// the page and this renderer read the same channel records.

import { attr, esc } from '../html.js';
import { icon } from '../icons.js';
import { renderFooter, renderHeader } from '../shell.js';
import { buttonClass } from '../ui.js';
import type { RenderResult } from '../types.js';
import { liveChannels } from '../../src/data/liveDarshanData.js';

const AARTI_SCHEDULE = [
  { temple: 'Kashi Vishwanath', event: 'Mangala Aarti', time: '3:00 AM - 4:00 AM' },
  { temple: 'Kashi Vishwanath', event: 'Saptarishi Aarti', time: '7:00 PM - 8:15 PM' },
  { temple: 'Mahakaleshwar', event: 'Bhasma Aarti', time: '4:00 AM - 6:00 AM' },
  { temple: 'Mahakaleshwar', event: 'Sandhya Aarti', time: '6:30 PM - 7:15 PM' },
  { temple: 'Somnath Temple', event: 'Morning Aarti', time: '7:00 AM' },
  { temple: 'Somnath Temple', event: 'Evening Aarti', time: '7:00 PM' },
];

/** Mirrors the thumbnail fallback in LiveDarshanCard. */
export const channelThumbnail = (channel: { videoUrl: string; customImage?: string }): string => {
  if (channel.customImage) return channel.customImage;
  const videoId = channel.videoUrl.split('/').pop()?.split('?')[0] || '';
  return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
};

const channelCard = (channel: (typeof liveChannels)[number]): string =>
  `<div class="bg-white rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 flex flex-col group border border-gray-100"><div class="relative aspect-video bg-gray-100 overflow-hidden"><img src="${attr(channelThumbnail(channel))}" alt="${attr(channel.name)}" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" /></div><div class="p-4 flex flex-col flex-grow text-center"><h3 class="font-display text-lg font-bold text-gray-800 mb-1 line-clamp-1">${esc(channel.name)}</h3><div class="flex items-center justify-center gap-1 text-sm text-gray-500 mb-4">${icon.mapPin('w-3 h-3 text-orange-500')}${esc(channel.location)}</div><div class="mt-auto"><a href="/live-darshan/${attr(channel.slug)}" class="block w-full"><button class="${attr(
    buttonClass({
      className: 'w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg text-md py-5',
    })
  )}">Explore</button></a></div></div></div>`;

export const renderLiveDarshanListing = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | null> => {
  const body = `<div class="min-h-screen flex flex-col bg-gray-50 text-gray-900">
    ${renderHeader(pathname, search)}
    <main class="flex-grow pt-40 md:pt-48 lg:pt-52 pb-16">

                <div class="container mx-auto px-4 text-center mb-12">
                    <h1 class="font-display text-3xl md:text-5xl font-bold text-red-900 mb-2 drop-shadow-sm">
                        🔴 Live Darshan – Choose Your Temple
                    </h1>
                </div>

                <div class="container mx-auto px-4 mb-20">
                    <div class="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        ${liveChannels.map(channelCard).join('')}
                    </div>
                </div>

                <div class="container mx-auto px-4">
                    <div class="bg-white rounded-2xl p-8 border border-gray-200 shadow-sm">
                        <div class="flex items-center gap-3 mb-8">
                            ${icon.clock('w-8 h-8 text-orange-600')}
                            <h2 class="font-display text-2xl font-bold text-gray-800">Daily Aarti Schedule</h2>
                        </div>

                        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            ${AARTI_SCHEDULE.map(
                              (item) => `<div class="flex items-start gap-4 p-4 rounded-lg bg-gray-50 border border-gray-100 hover:border-orange-200 transition-colors">
                                    <div class="mt-1 p-2 rounded-full bg-orange-100 text-orange-600">
                                        ${icon.bell('w-4 h-4')}
                                    </div>
                                    <div>
                                        <h4 class="font-bold text-gray-800">${esc(item.event)}</h4>
                                        <p class="text-sm text-orange-600 font-medium">${esc(item.temple)}</p>
                                        <p class="text-xs text-gray-500 mt-1">${esc(item.time)}</p>
                                    </div>
                                </div>`
                            ).join('')}
                        </div>
                    </div>
                </div>

    </main>
    ${renderFooter()}
  </div>`;

  return {
    head: {
      title: 'Live Darshan',
      description:
        'Watch live darshan and aarti from famous temples across India. Connect with the divine from the comfort of your home.',
      canonical,
      keywords:
        'Live Darshan, Temple Live Stream, Aarti Live, Kashi Vishwanath Live, Mahakaleshwar Live',
    },
    body,
    debug: { channels: liveChannels.length },
  };
};
