import { esc } from '../html.js';
import { container, layout } from '../components/layout.js';
import type { RenderResult } from '../types.js';

export const renderDevoteeWall = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | null> => {
  const body = layout(
    pathname,
    search,
    `<main class="flex-grow pt-48 md:pt-[240px] pb-20">
      <div class="container max-w-[1400px] mx-auto px-4 md:px-6">
        <div class="mb-8 space-y-4 animate-in fade-in slide-in-from-top-4 duration-700 text-center flex flex-col items-center">
          <div class="flex items-center gap-3 justify-center">
            <div class="h-px w-8 bg-gradient-to-r from-transparent to-orange-500"></div>
            <span class="text-[10px] md:text-xs font-black uppercase tracking-[0.3em] text-orange-500">Community Gateway</span>
            <div class="h-px w-8 bg-gradient-to-r from-orange-500 to-transparent"></div>
          </div>
          <h1 class="text-4xl md:text-7xl font-black text-gray-900 tracking-tighter leading-tight max-w-4xl">
            Welcome to <span class="bg-gradient-to-r from-orange-500 to-orange-400 bg-clip-text text-transparent">Sanatan Wall</span>
          </h1>
          <p class="text-base md:text-lg text-gray-500 font-medium max-w-2xl leading-relaxed mx-auto">
            A sacred space for the Naman Parivaar to share their divine experiences, DARSHAN journeys, and spiritual breakthroughs with 4 million+ devotees across the globe.
          </p>
        </div>
      </div>
    </main>`
  );

  return {
    head: {
      title: 'Sanatan Wall | Connect with Spiritual Community',
      description: 'Share your darshan experiences, photos, and connect with millions of devotees on NamanDarshan.',
      canonical,
      keywords: 'Sanatan Wall, Devotee Wall, Spiritual Community, Naman Darshan',
    },
    body,
  };
};
