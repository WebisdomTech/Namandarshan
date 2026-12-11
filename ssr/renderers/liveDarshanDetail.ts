// SSR for /live-darshan/:slug — src/pages/LiveDarshan/LiveDarshanDetail.tsx
//
// Records come from src/data/liveDarshanData.ts, imported directly.
// `isPlaying` is false on first paint, so the poster image and its "Watch Live
// Now" button are rendered rather than the YouTube iframe.
// An unknown slug returns null, leaving the client "Channel Not Found" view.

import { attr, esc } from '../html.js';
import { icon } from '../icons.js';
import { renderFooter, renderHeader } from '../shell.js';
import { renderShareGuide } from '../components/shareGuide.js';
import { buttonClass } from '../ui.js';
import type { RenderResult } from '../types.js';
import { liveChannels } from '../../src/data/liveDarshanData.js';

const DEFAULT_WITNESS = [
  'Daily Rituals & Aarti',
  'Divine Darshan',
  'Spiritual Ambiance',
  'Sacred Chants',
  'Live Events',
];

const DEFAULT_WHY = [
  'Real-time spiritual connection',
  'Ideal for prayers and meditation',
  'Perfect for senior citizens',
  'Smooth, distraction-free experience',
];

const pointList = (points: string[], emoji: string, emojiClass: string): string =>
  points
    .map(
      (point) => `<li class="flex items-start gap-3">
                                        <span class="${emojiClass}">${emoji}</span>
                                        <span class="text-gray-700 text-lg font-medium">${esc(point)}</span>
                                    </li>`
    )
    .join('');

export const renderLiveDarshanDetail = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | null> => {
  const match = pathname.match(/^\/live-darshan\/([^/]+)$/);
  if (!match) return null;
  const channel = liveChannels.find((c) => c.slug === match[1]);
  if (!channel) return null;

  const videoId = channel.videoUrl.split('/').pop()?.split('?')[0] || '';
  const image = channel.customImage || `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;

  const body = `<div class="min-h-screen flex flex-col bg-gray-50 font-roboto">
    ${renderHeader(pathname, search)}
    <main class="flex-grow pt-40 md:pt-48 pb-16">
                <div class="container mx-auto px-4 mb-4">
                    <div class="flex flex-row flex-wrap justify-between items-center gap-4">
                        <div class="flex items-center gap-2 text-sm text-stone-500 flex-wrap">
                            <a href="/" class="hover:text-orange-600 transition-colors">Home</a>
                            ${icon.chevronRight('w-4 h-4')}
                            <a href="/live-darshan" class="hover:text-orange-600 transition-colors whitespace-nowrap">Live Darshan</a>
                            ${icon.chevronRight('w-4 h-4')}
                            <span class="text-stone-900 font-medium whitespace-nowrap">${esc(channel.name)}</span>
                        </div>
                        <div style="padding-right:80px" class="shrink-0 py-2">
                            ${renderShareGuide()}
                        </div>
                    </div>
                </div>

                <div class="relative h-[50vh] w-full bg-orange-50 flex flex-col items-center justify-center">
                    <div class="relative container mx-auto px-4 h-full flex flex-col items-center justify-center text-center z-10">
                        <a href="/darshan" class="mb-6"><button class="${attr(
                          buttonClass({
                            size: 'lg',
                            className:
                              'bg-red-600 hover:bg-red-700 text-white font-bold text-lg px-8 py-6 rounded-full shadow-lg',
                          })
                        )}">🛕 BOOK A REAL DARSHAN</button></a>

                        <h1 class="font-display tracking-tight" style="color:#5d1414;font-size:clamp(30px, 6vw, 52px);font-weight:900;margin:0;line-height:1.1;text-shadow:0 2px 4px rgba(255,255,255,0.2)">${esc(channel.name)}</h1>
                        <p class="uppercase tracking-widest mb-8" style="color:#b87333;font-size:22px;font-weight:500;margin-top:10px">Official Live Darshan Portal</p>
                    </div>
                </div>

                <div id="video-section" class="container mx-auto px-4 -mt-20 relative z-20 mb-20">
                    <div class="bg-white rounded-3xl overflow-hidden shadow-2xl border-4 border-orange-500/20 max-w-5xl mx-auto relative group">
                        <div class="aspect-video relative bg-gray-100">
                            <img src="${attr(channel.customImage || '')}" alt="${attr(channel.name)}" class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                            <div class="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex items-end justify-center pb-8"><button class="${attr(
                              buttonClass({
                                size: 'lg',
                                className:
                                  'bg-red-600 hover:bg-red-700 text-white font-bold text-lg px-8 py-4 rounded-full shadow-lg transform transition-transform hover:scale-105 flex items-center gap-2',
                              })
                            )}"><span class="relative flex h-3 w-3"><span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span><span class="relative inline-flex rounded-full h-3 w-3 bg-white"></span></span>Watch Live Now</button></div>
                        </div>
                    </div>
                </div>

                <div class="container mx-auto px-4 mb-20 max-w-5xl">
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div class="bg-white rounded-3xl p-8 shadow-xl border border-gray-100">
                            <h3 class="text-2xl font-bold text-[#8B0000] mb-6 flex items-center gap-3">
                                <span class="text-3xl">🌸</span> Witness the Divine
                            </h3>
                            <ul class="space-y-4">
                                ${pointList(channel.witnessPoints || DEFAULT_WITNESS, '🚩', 'text-red-500 text-xl mt-1')}
                            </ul>
                        </div>

                        <div class="bg-white rounded-3xl p-8 shadow-xl border border-gray-100">
                            <h3 class="text-2xl font-bold text-[#8B0000] mb-6 flex items-center gap-3">
                                <span class="text-3xl">🕉️</span> Why Namandarshan?
                            </h3>
                            <ul class="space-y-4">
                                ${pointList(channel.whyPoints || DEFAULT_WHY, '✅', 'text-green-500 text-xl mt-1')}
                            </ul>
                        </div>
                    </div>
                </div>

                <div class="w-full py-16 mt-20" style="background-color:#FFFDF9">
                    <div class="container mx-auto px-4 text-center max-w-4xl">
                        <h2 class="font-serif mb-3" style="color:#FF4500;font-size:36px;font-weight:600;font-family:Palatino, &quot;Book Antiqua&quot;, serif">${esc(channel.devotionalTitle || 'Jai Shri Ram')}</h2>
                        <p class="font-serif mb-12 leading-relaxed" style="color:#777777;font-size:18px;font-family:Palatino, &quot;Book Antiqua&quot;, serif">${esc(
                          channel.devotionalMessage ||
                            'May the divine blessings bring peace and prosperity to your life.'
                        )}</p>
                        <p class="tracking-wide mb-8" style="color:#5d1414;font-size:19px;font-weight:700">${esc('Stay connected through Namandarshan – Your Spiritual Companion.')}</p>

                        <a href="/darshan" class="inline-flex items-center gap-2 group transition-transform hover:scale-105"><span class="text-4xl filter drop-shadow-sm">🛕</span><span class="font-serif text-2xl md:text-3xl font-bold group-hover:underline decoration-2 underline-offset-4" style="color:#1a73e8">${esc('Book a Real Darshan Now →')}</span></a>
                    </div>
                </div>

    </main>
    ${renderFooter()}
  </div>`;

  const keywords = channel.seoKeywords
    ? channel.seoKeywords.join(', ')
    : `Live Darshan, ${channel.name}, Temple Live, Online Aarti`;

  return {
    head: {
      title: channel.seoTitle || `Live: ${channel.name} Darshan`,
      description:
        channel.seoDescription ||
        `Watch live darshan of ${channel.name}. ${channel.devotionalMessage || 'Experience the divine from home.'}`,
      canonical,
      keywords,
      image,
    },
    body,
    debug: { channel: channel.slug },
  };
};
