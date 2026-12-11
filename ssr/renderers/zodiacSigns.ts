// SSR for /zodiac-signs
//   src/pages/ZodiacSigns/index.tsx
//   src/pages/ZodiacSigns/components/ZodiacFinder.tsx
//   src/pages/ZodiacSigns/components/ZodiacSignGrid.tsx
//
// src/data/zodiacData.ts has no asset imports, so it is imported directly here
// rather than transcribed — the page and the renderer read the same records.
//
// Client state that is empty on first paint and therefore absent from the server
// markup: the finder's selected day/month and its `foundSign` result panel.
// framer-motion nodes render their `initial`/`hidden` variant as inline style.

import { attr, esc } from '../html.js';
import { icon } from '../icons.js';
import { renderFooter, renderHeader } from '../shell.js';
import { renderShareGuide } from '../components/shareGuide.js';
import type { RenderResult } from '../types.js';
import { zodiacSigns } from '../../src/data/zodiacData.js';

interface ElementTheme {
  iconSvg: (cls: string) => string;
  color: string;
  gradient: string;
  light: string;
  border: string;
}

const ELEMENT_THEMES: Record<string, ElementTheme> = {
  Fire: {
    iconSvg: (c) => icon.flame(c),
    color: 'text-orange-600',
    gradient: 'from-orange-500 to-red-600',
    light: 'bg-orange-50',
    border: 'border-orange-100',
  },
  Earth: {
    iconSvg: (c) => icon.mountain(c),
    color: 'text-emerald-700',
    gradient: 'from-emerald-600 to-teal-800',
    light: 'bg-emerald-50',
    border: 'border-emerald-100',
  },
  Air: {
    iconSvg: (c) => icon.wind(c),
    color: 'text-sky-600',
    gradient: 'from-sky-400 to-indigo-600',
    light: 'bg-sky-50',
    border: 'border-sky-100',
  },
  Water: {
    iconSvg: (c) => icon.droplets(c),
    color: 'text-blue-600',
    gradient: 'from-blue-400 to-cyan-600',
    light: 'bg-blue-50',
    border: 'border-blue-100',
  },
};

const ELEMENT_DESCRIPTIONS: Record<string, string> = {
  Fire: 'Passion, Energy, and Initiative',
  Earth: 'Stability, Practicality, and Growth',
  Air: 'Intellect, Communication, and Versatility',
  Water: 'Intuition, Emotion, and Connection',
};

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

/** Mirrors the inline `style` the lucky-colour dot derives from sign.luckyColor. */
const luckyColorSwatch = (luckyColor: string): string =>
  luckyColor.split('(')[1]?.split(')')[0]?.split(',')[0] || luckyColor.split(',')[0];

const HERO_IMAGE = '/assets/WhatsApp Image 2026-04-24 at 2.40.57 PM.jpeg';

const finderSection = (): string => `<section class="container mx-auto px-4 mb-24">
            <div class="bg-gradient-to-br from-[#4a1c1d] via-[#2a0a0b] to-[#1a0506] rounded-[4rem] p-8 md:p-20 text-white shadow-[0_35px_60px_-15px_rgba(0,0,0,0.5)] relative overflow-hidden group">
                <div class="absolute top-0 right-0 w-[500px] h-[500px] bg-[#ce2127]/20 rounded-full blur-[120px] -mr-64 -mt-64 animate-pulse"></div>
                <div class="absolute bottom-0 left-0 w-[400px] h-[400px] bg-orange-500/10 rounded-full blur-[100px] -ml-48 -mb-48"></div>

                <div class="absolute inset-0 opacity-10 pointer-events-none" style="background-image:radial-gradient(circle, white 1px, transparent 1px);background-size:40px 40px"></div>

                <div class="relative z-10 max-w-4xl mx-auto text-center space-y-12">
                    <div class="space-y-6" style="opacity:0;transform:scale(0.95)">
                        <div class="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-white/5 border border-white/10 backdrop-blur-xl text-xs font-black uppercase tracking-[0.3em] text-orange-300 mb-4 shadow-2xl">
                            ${icon.sparkles('w-4 h-4 animate-spin-slow')}
                            Rashi Calculator
                            ${icon.sparkles('w-4 h-4 animate-spin-slow')}
                        </div>

                        <div class="relative inline-block">
                            <h2 class="text-5xl md:text-8xl font-black leading-none tracking-tighter text-white">
                                Find Your <span class="text-transparent bg-clip-text bg-gradient-to-r from-orange-300 via-orange-500 to-[#ce2127]">Zodiac Sign</span>
                            </h2>
                            <div class="absolute -top-12 -right-12 text-orange-400/20" style="transform:none">
                                ${icon.sun('w-24 h-24')}
                            </div>
                            <div class="absolute -bottom-10 -left-10 text-white/10" style="transform:none">
                                ${icon.moon('w-16 h-16')}
                            </div>
                        </div>

                        <p class="text-lg md:text-2xl text-stone-400 max-w-2xl mx-auto font-light leading-relaxed">
                            Discover your celestial identity. Enter your birth date and let the stars reveal your <span class="text-white font-medium italic underline decoration-orange-500/50 underline-offset-8">true personality</span>.
                        </p>
                    </div>

                    <div class="flex flex-col md:flex-row gap-6 items-center justify-center bg-white/[0.03] p-6 md:p-8 rounded-[3rem] border border-white/10 backdrop-blur-2xl shadow-2xl">
                        <div class="flex flex-col sm:flex-row flex-1 gap-4 md:gap-6 w-full">
                            <div class="flex-1 relative group">
                                <div class="absolute inset-0 bg-orange-400/5 rounded-2xl blur-md opacity-0 group-hover:opacity-100 transition-opacity"></div>
                                <select class="w-full bg-white/[0.07] border border-white/10 rounded-[1.5rem] px-6 md:px-8 py-4 md:py-5 text-lg md:text-xl font-black focus:outline-none focus:ring-2 focus:ring-orange-400/50 transition-all appearance-none cursor-pointer group-hover:bg-white/[0.12] text-white relative z-10">
                                    <option value="" class="bg-[#1a0506]">Select Month</option>
                                    ${MONTHS.map((m, idx) => `<option value="${idx + 1}" class="bg-[#1a0506]">${esc(m)}</option>`).join('')}
                                </select>
                                ${icon.calendar('absolute right-4 md:right-6 top-1/2 -translate-y-1/2 w-5 h-5 md:w-6 md:h-6 text-white/30 pointer-events-none group-hover:text-orange-400 transition-colors')}
                            </div>
                            <div class="flex-1 relative group">
                                <div class="absolute inset-0 bg-orange-400/5 rounded-2xl blur-md opacity-0 group-hover:opacity-100 transition-opacity"></div>
                                <select class="w-full bg-white/[0.07] border border-white/10 rounded-[1.5rem] px-6 md:px-8 py-4 md:py-5 text-lg md:text-xl font-black focus:outline-none focus:ring-2 focus:ring-orange-400/50 transition-all appearance-none cursor-pointer group-hover:bg-white/[0.12] text-white relative z-10">
                                    <option value="" class="bg-[#1a0506]">Day</option>
                                    ${Array.from({ length: 31 }, (_, i) => i + 1)
                                      .map((d) => `<option value="${d}" class="bg-[#1a0506]">${d}</option>`)
                                      .join('')}
                                </select>
                                ${icon.chevronRight('absolute right-4 md:right-6 top-1/2 -translate-y-1/2 w-5 h-5 md:w-6 md:h-6 text-white/30 rotate-90 pointer-events-none group-hover:text-orange-400 transition-colors')}
                            </div>
                        </div>
                        <button disabled class="w-full md:w-auto px-8 md:px-16 py-4 md:py-5 bg-gradient-to-r from-orange-400 via-[#ce2127] to-[#8b161a] hover:shadow-[0_20px_40px_-10px_rgba(206,33,39,0.5)] text-white rounded-[1.5rem] font-black text-lg md:text-xl shadow-2xl transition-all disabled:opacity-30 disabled:hover:scale-100 flex items-center justify-center gap-3 md:gap-4 group relative overflow-hidden">
                            <span class="relative z-10">Reveal My Rashi</span>
                            ${icon.search('w-5 h-5 md:w-6 md:h-6 relative z-10 group-hover:rotate-12 transition-transform')}
                            <div class="absolute inset-0 bg-gradient-to-r from-white/0 via-white/10 to-white/0 -translate-x-full group-hover:animate-shimmer"></div>
                        </button>
                    </div>

                </div>
            </div>
        </section>`;

const signCard = (sign: (typeof zodiacSigns)[number]): string => {
  const theme = ELEMENT_THEMES[sign.element] || ELEMENT_THEMES.Fire;
  return `<div style="opacity:0;transform:translateY(20px)">
                                <a href="/zodiac-signs/${attr(sign.id)}" class="group bg-white rounded-[2.5rem] p-8 border border-stone-100 shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 flex flex-col items-center text-center relative overflow-hidden h-full">
                                    <div class="absolute top-0 right-0 w-24 h-24 rounded-bl-full -z-0 opacity-10 group-hover:opacity-20 transition-opacity bg-gradient-to-br ${theme.gradient}"></div>

                                    <div class="w-24 h-24 mb-6 relative z-10">
                                        <div class="absolute inset-0 rounded-full blur-2xl opacity-0 group-hover:opacity-40 transition-opacity bg-gradient-to-br ${theme.gradient}"></div>
                                        ${
                                          sign.image
                                            ? `<img src="${attr(sign.image)}" alt="${attr(sign.name)}" class="w-full h-full object-contain transform group-hover:scale-125 group-hover:rotate-6 transition-transform duration-700 relative z-10" />`
                                            : `<div class="w-full h-full rounded-full ${theme.light} border ${theme.border} flex items-center justify-center text-4xl font-black ${theme.color} relative z-10">${esc(sign.name.charAt(0))}</div>`
                                        }
                                    </div>

                                    <div class="relative z-10"><h3 class="text-xl font-black text-[#4a1c1d] group-hover:text-[#ce2127] transition-colors tracking-tight mb-2">${esc(sign.name)}</h3><div class="text-[10px] font-black ${theme.color} bg-white px-3 py-1 rounded-full border ${theme.border} shadow-sm inline-block uppercase tracking-widest mb-3">${esc(sign.dates)}</div><div class="flex items-center justify-center gap-2 mt-1"><div class="w-2 h-2 rounded-full shadow-inner border border-stone-100" style="background-color:${attr(luckyColorSwatch(sign.luckyColor))}"></div><span class="text-[8px] font-bold text-stone-400 uppercase tracking-tighter">Lucky Color</span></div></div><div class="mt-auto pt-4 flex items-center gap-2 text-[10px] font-black text-stone-400 group-hover:text-[#ce2127] transition-colors uppercase tracking-widest">Explore ${icon.chevronRight('w-3 h-3 transform group-hover:translate-x-1 transition-transform')}</div>
                                </a>
                            </div>`;
};

const elementSection = (element: string, theme: ElementTheme): string =>
  `<div class="mt-32">
                            <div class="flex items-center gap-6 mb-12" style="opacity:0;transform:translateX(-20px)">
                                <div class="p-4 rounded-2xl ${theme.light} ${theme.color} shadow-sm border ${theme.border}">
                                    ${theme.iconSvg('w-5 h-5')}
                                </div>
                                <div>
                                    <h2 class="text-3xl font-black text-[#4a1c1d] tracking-tight">
                                        The <span class="${theme.color}">${esc(element)} Signs</span>
                                    </h2>
                                    <p class="text-stone-500 font-medium">${esc(ELEMENT_DESCRIPTIONS[element])}</p>
                                </div>
                                <div class="h-px flex-grow bg-gradient-to-r from-stone-200 to-transparent"></div>
                            </div>

                            <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
                                ${zodiacSigns
                                  .filter((s) => s.element === element)
                                  .map(
                                    (sign) => `<div>
                                        <a href="/zodiac-signs/${attr(sign.id)}" class="group block bg-white p-8 rounded-[2rem] border border-stone-100 shadow-sm hover:shadow-xl transition-all relative overflow-hidden">
                                            <div class="absolute top-0 right-0 w-32 h-32 -mr-16 -mt-16 rounded-full opacity-5 group-hover:opacity-10 transition-opacity bg-gradient-to-br ${theme.gradient}"></div>

                                            <div class="flex items-start justify-between mb-6"><h4 class="font-black text-2xl text-[#4a1c1d] group-hover:text-[#ce2127] transition-colors">${esc(sign.name)}</h4><div class="w-12 h-12 rounded-xl ${theme.light} p-2 flex items-center justify-center">${
                                              sign.image
                                                ? `<img src="${attr(sign.image)}" alt="" class="w-full h-full object-contain" />`
                                                : theme.iconSvg('w-5 h-5')
                                            }</div></div><p class="text-stone-600 font-medium line-clamp-3 leading-relaxed mb-6">${esc(sign.traits)}</p><div class="flex items-center gap-2 text-xs font-bold text-[#ce2127] group-hover:gap-3 transition-all uppercase tracking-widest">View Full Guide ${icon.chevronRight('w-4 h-4')}</div>
                                        </a>
                                    </div>`
                                  )
                                  .join('')}
                            </div>
                        </div>`;

export const renderZodiacSignsListing = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | null> => {
  const body = `<div class="min-h-screen flex flex-col bg-stone-50">
    ${renderHeader(pathname, search)}
    <main class="flex-grow pt-48 md:pt-56 lg:pt-64 pb-16 bg-stone-50/30">
                <div class="container mx-auto px-4 mb-12">
                    <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white/50 backdrop-blur-sm p-4 rounded-2xl border border-primary/10">
                        <nav class="flex items-center space-x-2 text-sm text-muted-foreground ml-4">
                            <a href="/" class="hover:text-primary transition-colors">Home</a>
                            <span>/</span>
                            <a href="/astro-naman" class="hover:text-primary transition-colors">Astro</a>
                            <span>/</span>
                            <span class="text-primary font-medium">Zodiac Signs</span>
                        </nav>
                        ${renderShareGuide()}
                    </div>
                </div>

                <section class="container mx-auto px-4 mb-24">
                    <div class="flex flex-col lg:flex-row gap-12 items-center bg-white rounded-[3.5rem] p-8 md:p-16 border border-stone-100 shadow-xl overflow-hidden relative group">
                        <div class="absolute top-0 right-0 w-96 h-96 bg-orange-50 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 opacity-60 group-hover:bg-orange-100 transition-colors duration-700"></div>
                        <div class="absolute bottom-0 left-0 w-64 h-64 bg-blue-50 rounded-full blur-[80px] translate-y-1/2 -translate-x-1/2 opacity-40 group-hover:bg-blue-100 transition-colors duration-700"></div>

                        <div class="lg:w-1/2 space-y-8 relative z-10">
                            <div style="opacity:0;transform:translateX(-20px)">
                                <div class="inline-flex items-center gap-2 px-4 py-2 bg-[#ce2127]/5 text-[#ce2127] rounded-full text-xs font-black mb-4 uppercase tracking-widest border border-[#ce2127]/10">
                                    ${icon.sparkles('w-3 h-3')}
                                    Vedic Wisdom
                                </div>
                                <h1 class="text-4xl md:text-6xl font-black text-[#4a1c1d] leading-[1.1] tracking-tight">
                                    Zodiac Signs: <span class="text-[#ce2127] block md:inline">Your Celestial Blueprint</span>
                                </h1>
                            </div>

                            <div class="space-y-6 text-stone-600 leading-relaxed text-lg font-medium" style="opacity:0">
                                <p>
                                    Unlock the secrets of the cosmos hidden within your birth chart. Every zodiac sign is a unique constellation of traits, energies, and potentials that influence your path through life.
                                </p>
                                <p>
                                    ${esc(
                                      "Whether you're an ambitious Fire sign, a grounded Earth sign, an intellectual Air sign, or an intuitive Water sign, understanding your celestial identity offers profound insights into your personality, relationships, and destiny."
                                    )}
                                </p>
                            </div>
                        </div>

                        <div class="lg:w-1/2 relative" style="opacity:0;transform:scale(0.9)">
                            <div class="relative rounded-[2.5rem] overflow-hidden shadow-2xl transform lg:rotate-3 group-hover:rotate-0 transition-transform duration-700">
                                <img src="${attr(HERO_IMAGE)}" alt="Zodiac Signs Guidance" class="w-full h-auto object-cover scale-105 group-hover:scale-100 transition-transform duration-700" />
                                <div class="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-60"></div>
                            </div>
                            <div class="absolute -bottom-8 -left-8 w-32 h-32 bg-[#ce2127] rounded-3xl -z-10 animate-pulse opacity-20 blur-xl"></div>
                            <div class="absolute -top-6 -right-6 w-24 h-24 border-4 border-orange-200 rounded-full -z-10"></div>
                        </div>
                    </div>
                </section>

                ${finderSection()}

                <section class="py-20 bg-stone-50/50">
            <div class="container mx-auto px-4">
                <div class="text-center mb-16" style="opacity:0;transform:translateY(-20px)">
                    <div class="inline-flex items-center gap-2 px-4 py-2 bg-orange-50 text-orange-600 rounded-full text-sm font-bold mb-6 uppercase tracking-widest">
                        ${icon.sparkles('w-4 h-4')}
                        Astro Guidance
                    </div>
                    <h2 class="font-display text-4xl md:text-6xl font-black text-[#4a1c1d] mb-8 tracking-tight">
                        Explore Your <span class="text-[#ce2127]">Celestial Identity</span>
                    </h2>
                    <p class="text-stone-600 max-w-2xl mx-auto leading-relaxed text-lg font-medium">
                        ${esc(
                          "Your zodiac sign is more than just a birth date—it's a map of your soul's journey. Discover the unique traits that make you who you are."
                        )}
                    </p>
                </div>

                <div class="flex flex-wrap justify-center gap-4 mb-16">
                    ${Object.entries(ELEMENT_THEMES)
                      .map(
                        ([element, theme]) => `<div class="flex items-center gap-3 px-6 py-3 bg-white rounded-2xl border ${theme.border} shadow-sm text-base font-bold ${theme.color} transition-all cursor-default">
                            <span class="p-2 rounded-xl ${theme.light}">
                                ${theme.iconSvg('w-5 h-5')}
                            </span>
                            ${esc(element)} Signs
                        </div>`
                      )
                      .join('')}
                </div>

                <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6" style="opacity:0">
                    ${zodiacSigns.map(signCard).join('')}
                </div>

                ${Object.entries(ELEMENT_THEMES)
                  .map(([element, theme]) => elementSection(element, theme))
                  .join('')}
            </div>
        </section>

                <section class="container mx-auto px-4 mt-12">
                    <div class="bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-stone-100">
                        <h2 class="text-2xl font-bold text-stone-900 mb-6">Understanding Your Rashi</h2>
                        <div class="grid md:grid-cols-2 gap-8 text-stone-600 leading-relaxed">
                            <p>
                                ${esc(
                                  'In Vedic Astrology, your "Rashi" or Moon Sign is considered one of the most important aspects of your birth chart. While Western astrology often focuses on the Sun Sign, Vedic astrology places significant emphasis on the position of the Moon at the time of your birth.'
                                )}
                            </p>
                            <p>
                                ${esc(
                                  "Each Rashi is ruled by a planet and associated with an element (Fire, Earth, Air, Water). These influences shape your personality, emotions, and life path. Exploring your sign helps you understand your natural inclinations and navigate life's challenges more effectively."
                                )}
                            </p>
                        </div>
                    </div>
                </section>
    </main>
    ${renderFooter()}
  </div>`;

  return {
    head: {
      title: 'Zodiac Signs (Rashis) - Traits, Compatibility & Horoscope',
      description:
        'Explore all 12 Zodiac signs (Rashis). Learn about their traits, personality, love compatibility, career guidance, and more from Vedic perspective.',
      canonical,
      keywords: 'Zodiac Signs, Rashis, Horoscope, Vedic Astrology, Aries, Taurus, Gemini',
    },
    body,
    debug: { signs: zodiacSigns.length },
  };
};
