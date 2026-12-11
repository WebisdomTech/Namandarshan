import { esc } from '../html.js';
import { container, layout } from '../components/layout.js';
import type { RenderResult } from '../types.js';

export const renderVedicConsultants = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | null> => {
  const body = layout(
    pathname,
    search,
    `<main class="flex-grow pt-40 md:pt-48 lg:pt-52 pb-16">
        <div class="container mx-auto px-4 mb-6">
          <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-4 rounded-2xl shadow-sm border border-stone-100">
            <nav class="flex items-center space-x-2 text-sm text-stone-500">
              <a href="/" class="hover:text-orange-500 transition-colors">Home</a>
              <span>/</span>
              <a href="/astro-naman" class="hover:text-orange-500 transition-colors">Astro</a>
              <span>/</span>
              <span class="text-orange-500 font-medium">Vedic Consultants</span>
            </nav>
          </div>
        </div>
        <div class="container mx-auto px-4 mb-8">
          <div class="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-stone-100">
            <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              <div class="flex-1 max-w-2xl space-y-4">
                <div class="inline-block px-4 py-1.5 bg-orange-100 text-orange-700 font-bold text-xs rounded-full uppercase tracking-wider">
                  Devotee & Consultation Hub
                </div>
                <h1 class="text-3xl md:text-4xl font-bold font-display text-stone-900">
                  Vedic Consultants
                </h1>
                <p class="text-base md:text-lg text-stone-600 leading-relaxed">
                  Find answers to your life's most pressing questions. Connect with our experienced astrologers for personalized readings, Kundali matching, and Vastu advice.
                </p>
              </div>
            </div>
          </div>
        </div>
        <div class="container mx-auto px-4">
          <div class="grid gap-8 lg:grid-cols-[320px_minmax(0,1fr)]">
            <aside class="space-y-6">
              <div class="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
                <div class="animate-pulse h-32 bg-gray-100 rounded-xl"></div>
              </div>
            </aside>
            <div class="min-w-0">
              <div class="mb-4 flex items-center justify-between gap-3">
                <div>
                  <h2 class="text-2xl font-bold font-display text-stone-900">Available Vedic Consultants</h2>
                </div>
              </div>
              <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                <div class="h-96 animate-pulse rounded-[2rem] border bg-white"></div>
                <div class="h-96 animate-pulse rounded-[2rem] border bg-white"></div>
                <div class="h-96 animate-pulse rounded-[2rem] border bg-white"></div>
              </div>
            </div>
          </div>
        </div>
      </main>`
  );

  return {
    head: {
      title: 'Vedic Consultants & Devotee Dashboard | Naman Darshan',
      description: 'Connect with India\'s top certified Vedic astrologers, numerologists, and Vastu experts for Kundali matching, career growth, and live consultations.',
      canonical,
      keywords: 'Vedic Consultants, Astrologers India, Kundali Matching, Vastu Shastra, Online Puja',
    },
    body,
  };
};
