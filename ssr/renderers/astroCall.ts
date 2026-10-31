import { esc } from '../html.js';
import { container, layout } from '../components/layout.js';
import type { RenderResult } from '../types.js';

export const renderAstroCall = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | null> => {
  const body = layout(
    pathname,
    search,
    `<div class="min-h-screen bg-gray-50">
      <div class="container mx-auto px-4 pb-20 pt-8">
        <div class="mb-6 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 class="text-4xl font-bold">Talk To Pandits</h1>
            <p class="mt-2 text-slate-600">Profiles are managed from the pandit dashboard.</p>
          </div>
        </div>
        <div class="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <div class="h-96 animate-pulse rounded-2xl border bg-white"></div>
            <div class="h-96 animate-pulse rounded-2xl border bg-white"></div>
            <div class="h-96 animate-pulse rounded-2xl border bg-white"></div>
        </div>
      </div>
    </div>`
  );

  return {
    head: {
      title: 'Talk To Pandits | Naman Darshan',
      description: 'Connect with verified pandits and astrologers for audio and video calls.',
      canonical,
      keywords: 'Pandits, Astrologers, Audio Call, Video Call, Consultation',
    },
    body,
  };
};
