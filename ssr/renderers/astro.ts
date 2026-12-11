import { esc } from '../html.js';
import { container, layout } from '../components/layout.js';
import { icon } from '../icons.js';
import type { RenderResult } from '../types.js';
import { ssrAsset } from '../assetManifest.js';

const PANDITJI_IMAGE = ssrAsset('src/assets/panditji.webp');

export const renderAstro = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | null> => {
  const body = layout(
    pathname,
    search,
    `<main class="flex-grow pt-40 md:pt-48 lg:pt-52 pb-16">
      <div class="container mx-auto px-4 mb-8">
        <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-4 rounded-2xl shadow-sm border border-orange-100">
          <nav class="flex items-center space-x-2 text-sm text-stone-500">
            <a href="/" class="hover:text-orange-500 transition-colors">Home</a>
            <span>/</span>
            <span class="text-orange-500 font-medium">Astro</span>
          </nav>
        </div>
      </div>
      <div class="container mx-auto px-4 mb-16">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div class="lg:col-span-4" id="astro-blog-sidebar">
             <!-- Sidebar hydrated by client -->
          </div>
          <div class="lg:col-span-8">
            <div class="bg-orange-600 rounded-3xl p-8 md:p-12 relative overflow-hidden shadow-xl h-full flex flex-col justify-center">
              <div class="absolute inset-0 opacity-10 pointer-events-none">
                <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
                  <pattern id="pattern" width="40" height="40" patternUnits="userSpaceOnUse">
                    <circle cx="20" cy="20" r="2" fill="currentColor" class="text-white" />
                  </pattern>
                  <rect width="100%" height="100%" fill="url(#pattern)" />
                </svg>
              </div>
              <div class="flex flex-col-reverse xl:flex-row items-center justify-between gap-12 relative z-10">
                <div class="flex-1 text-left space-y-6">
                  <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/20 backdrop-blur-sm border border-white/30 text-white text-xs font-semibold tracking-wide uppercase">
                    <span class="w-2 h-2 rounded-full bg-yellow-400 animate-pulse"></span>
                    Daily Update
                  </div>
                  <h1 class="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-black leading-tight">
                    Daily Horoscope & Panchang
                  </h1>
                  <p class="text-orange-50 text-[16px] opacity-95 leading-[1.6] mb-[25px] font-medium max-w-2xl">
                    Today brings a wave of positive cosmic energy. The Moon enters a favorable position, making it an auspicious day for spiritual activities and travel planning. The Shubh Muhurat for new beginnings is between 10:15 AM and 01:30 PM. Focus on mental clarity and connect with the divine. For a personalized Kundli reading, consult Acharya Naman today.
                  </p>
                  <div class="flex flex-wrap gap-4 pt-4">
                    <button class="px-8 py-3.5 bg-white text-orange-600 font-bold rounded-full hover:bg-orange-50 transition-colors shadow-lg hover:shadow-white/20">
                      Book Consultation
                    </button>
                    <button class="px-8 py-3.5 bg-transparent border-2 border-white text-white font-bold rounded-full hover:bg-white/10 transition-colors">
                      Get Kundli
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="container mx-auto px-4 mb-16">
        <div class="relative rounded-3xl overflow-hidden h-[500px] md:h-[650px] shadow-xl max-w-6xl mx-auto">
          <img src="${PANDITJI_IMAGE}" alt="Astro Naman Sage" loading="lazy" decoding="async" class="absolute inset-0 w-full h-full object-cover" />
          <div class="absolute inset-0 bg-black/50 backdrop-blur-[2px]"></div>
          <div class="absolute inset-0 flex flex-col items-center justify-center text-center p-6 space-y-6">
            <h2 class="font-display text-5xl md:text-7xl font-bold text-white tracking-wide">
              ASTRO NAMAN
            </h2>
            <div class="w-24 h-1 bg-orange-500 rounded-full"></div>
            <p class="text-xl md:text-2xl text-white/90 font-light tracking-wider opacity-90">
              Navigate Your Life with the Stars
            </p>
            <button class="mt-4 px-10 py-4 bg-orange-500 hover:bg-orange-600 text-white font-bold text-lg rounded-full transition-all hover:scale-105 shadow-lg tracking-wider uppercase">
              Book Consultation
            </button>
          </div>
        </div>
      </div>
    </main>`
  );

  return {
    head: {
      title: 'Online Astrology Consultation | Naman Darshan',
      description: 'Get accurate daily horoscope and personalized Vedic astrology consultations. Talk to verified astrologers for career, marriage, and life guidance.',
      canonical,
      keywords: 'Online Astrology, Kundli Matching, Horoscope, Vedic Astrology, Astrologer India, Pandit Ji',
    },
    body,
  };
};
