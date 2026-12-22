import { esc } from '../html.js';
import { container, layout } from '../components/layout.js';
import type { RenderResult } from '../types.js';

export const renderKundaliReport = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | null> => {
  const body = layout(
    pathname,
    search,
    `<div class="min-h-screen bg-background pb-24 relative">
      <div class="container pt-24 lg:pt-32 mt-8">
        <div class="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background/95 backdrop-blur-sm pointer-events-none">
          <div class="w-20 h-20 mb-8 rounded-full border-4 border-primary/20 border-t-primary animate-spin"></div>
          <h1 class="text-3xl font-bold font-display tracking-wider mb-2 text-primary">Your Personalized Vedic Kundali Report</h1>
          <div class="flex items-center gap-2 text-muted-foreground animate-pulse">
            <span class="text-secondary">⭐</span>
            <p class="font-medium text-lg">Preparing your personalized Vedic Kundali...</p>
            <span class="text-secondary">✨</span>
          </div>
        </div>
      </div>
    </div>`
  );

  return {
    head: {
      title: 'Kundali Report | Naman Darshan',
      description: 'Your detailed Vedic Astrology Kundali report. Insights into personality, career, health, and remedies based on planetary positions.',
      canonical,
      keywords: 'Vedic Kundali, Astrology Report, Birth Chart Analysis, Naman Darshan',
    },
    body,
  };
};
