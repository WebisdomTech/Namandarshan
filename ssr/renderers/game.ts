import { esc } from '../html.js';
import { container, layout } from '../components/layout.js';
import type { RenderResult } from '../types.js';

export const renderGame = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | null> => {
  const body = layout(
    pathname,
    search,
    `<div class="w-full h-[calc(100vh-80px)] overflow-hidden bg-black flex flex-col items-center justify-center relative">
        <h1 class="sr-only">Naman Khel</h1>
        <div class="animate-pulse bg-gray-800 absolute inset-0"></div>
    </div>`
  );

  return {
    head: {
      title: 'Naman Khel - Spiritual Gaming Experience',
      description: 'Engage in Naman Khel, a unique spiritual gaming experience curated by Naman Darshan.',
      canonical,
      keywords: 'Naman Khel, Spiritual Gaming, Naman Darshan',
    },
    body,
  };
};
