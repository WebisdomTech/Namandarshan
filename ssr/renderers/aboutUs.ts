// SSR for /about-us — src/pages/AboutUs.tsx
//
// The page is fully hardcoded in React. Every heading, paragraph and image below
// is a transcription of that JSX, in the same order and at the same level.
//
// The four images are Vite asset imports, so they resolve to hashed filenames in
// the build. They are pinned here the same way the logo is pinned in ssr/shell.ts.

import { esc } from '../html.js';
import { container, layout } from '../components/layout.js';
import { renderShareGuide } from '../components/shareGuide.js';
import { icon } from '../icons.js';
import type { RenderResult } from '../types.js';
import { ssrAsset } from '../assetManifest.js';

const TEMPLE_LINE_ART = ssrAsset('src/assets/about/temple-line-art.gif');
const PRAYER_HANDS = ssrAsset('src/assets/about/prayer-hands.webp');
const TEMPLE_BG = ssrAsset('src/assets/about/temple-bg.webp');
const MISSION_ILLUSTRATION = ssrAsset('src/assets/about/mission-illustration.webp');

const WHY_NAMAN = [
  {
    title: 'Easy Temple Visits',
    desc: 'With Guided Darshan Assistance, temples become easier to visit. No more struggles, just a smooth and peaceful journey.',
  },
  {
    title: 'Focus on Your Journey',
    desc: 'Naman lets you focus on what truly matters your spiritual journey. We handle the details, so you can fully enjoy the experience.',
  },
  {
    title: 'No More Hassles',
    desc: 'Forget about long lines and worry about where to stay. Naman takes away the stress, making your journey simple.',
  },
  {
    title: 'Your Reliable Friend',
    desc: 'Think of Naman as a friend on your spiritual journey More than a service, we’re here to make every moment peaceful and full of respect.',
  },
];

const SPECIAL = [
  { title: 'Complete Care', desc: 'We take care of your mind, body, and soul.' },
  {
    title: 'Meaningful Moments',
    desc: 'Discover rituals that make your devotional journey more meaningful.',
  },
  { title: 'Guidance', desc: 'Our experienced guides are here to help you every step of the way.' },
];

const VALUES = [
  { title: 'Keep It Simple', desc: 'Making the spiritual journey easy for everyone', delay: 'delay-100' },
  { title: 'Peaceful Vibes', desc: 'Finding inner peace and harmony', delay: 'delay-200' },
  { title: 'Moments That Matter', desc: 'Creating lasting impact', delay: 'delay-300' },
];

export const renderAboutUs = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | null> => {
  const body = layout(
    pathname,
    search,
    `<div class="bg-stone-50 py-16 md:py-24 text-center">${container(
      `<h1 class="font-display text-4xl md:text-6xl font-bold text-blue-900 mb-4 tracking-tight animate-fade-in-up">
                        ABOUT NAMAN
                    </h1>
                    <p class="font-display text-3xl md:text-5xl text-orange-500 italic animate-fade-in-up delay-100">
                        Your Gateway To Inner Peace
                    </p>`
    )}</div>${container(
      `<div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-4 rounded-2xl shadow-sm border border-stone-100">
                    <nav class="flex items-center space-x-2 text-sm text-stone-500">
                        <a href="/" class="hover:text-primary transition-colors">Home</a>
                        <span>/</span>
                        <span class="text-primary font-medium">About Us</span>
                    </nav>
                    ${renderShareGuide()}
                </div>`,
      'py-8'
    )}${container(
      `<div class="grid md:grid-cols-2 gap-12 items-center">
                    <div class="space-y-6">
                        <p class="text-xl md:text-2xl text-stone-700 leading-relaxed font-light animate-fade-in-up">
                            ${esc(
                              'Welcome to Naman, where your spiritual journey becomes simple, serene, and truly special. Naman isn’t just a service, it’s here to make your spiritual adventure easy and filled with meaningful moments.'
                            )}
                        </p>
                        <p class="text-lg text-stone-600 leading-relaxed animate-fade-in-up delay-200">
                            With Naman, spiritual journeys are no longer complicated. Forget about long lines and distractions. Now, your path is simpler and enjoyable with Naman as your friend.
                        </p>
                    </div>
                    <div class="flex justify-center animate-fade-in-up delay-300">
                        <img src="${TEMPLE_LINE_ART}" alt="Temple Art" class="max-w-xs md:max-w-md w-full object-contain mix-blend-multiply" />
                    </div>
                </div>`,
      'py-12 md:py-20'
    )}<div class="relative py-20 bg-fixed bg-cover bg-center" style="background-image: url(${TEMPLE_BG})">
                <div class="absolute inset-0 bg-black/60"></div>
                ${container(
                  `<h2 class="text-4xl font-display font-bold text-white text-center mb-16 animate-fade-in-up">WHY Naman</h2>
                    <div class="grid md:grid-cols-2 gap-8">
                        ${WHY_NAMAN.map(
                          (item, index) =>
                            `<div class="bg-white/95 backdrop-blur-sm p-8 rounded-2xl shadow-xl hover:scale-105 transition-transform duration-300 animate-fade-in-up" style="animation-delay: ${index * 100}ms">
                                <h3 class="text-xl font-bold text-orange-600 mb-3">${esc(item.title)}</h3>
                                <p class="text-stone-700 leading-relaxed">${esc(item.desc)}</p>
                            </div>`
                        ).join('')}
                    </div>`,
                  'relative z-10'
                )}
            </div>${container(
              `<div class="grid md:grid-cols-2 gap-12 items-center">
                    <div class="order-2 md:order-1 flex justify-center animate-fade-in-up">
                        <img src="${PRAYER_HANDS}" alt="Prayer Hands" class="max-w-sm w-full object-contain drop-shadow-2xl" />
                    </div>
                    <div class="order-1 md:order-2 space-y-8">
                        <h2 class="text-4xl font-display font-bold text-stone-900 mb-8 animate-fade-in-up">WHAT MAKES US SPECIAL</h2>
                        <ul class="space-y-6">
                            ${SPECIAL.map(
                              (item, index) =>
                                `<li class="flex gap-4 items-start animate-fade-in-up" style="animation-delay: ${index * 150}ms">
                                    <div class="w-2 h-2 mt-2.5 rounded-full bg-orange-500 flex-shrink-0"></div>
                                    <div>
                                        <h4 class="font-bold text-xl text-stone-900">${esc(item.title)}</h4>
                                        <p class="text-stone-600">${esc(item.desc)}</p>
                                    </div>
                                </li>`
                            ).join('')}
                        </ul>
                    </div>
                </div>`,
              'py-20'
            )}<div class="bg-orange-50 py-20">
                ${container(
                  `<div class="text-center max-w-3xl mx-auto space-y-12">
                        <div class="space-y-6">
                            <h2 class="text-3xl font-display font-bold text-stone-900 animate-fade-in-up">Our Values</h2>
                            <div class="grid md:grid-cols-3 gap-6">
                                ${VALUES.map(
                                  (item) =>
                                    `<div class="bg-white p-6 rounded-xl shadow-sm animate-fade-in-up ${item.delay}">
                                    <h4 class="font-bold text-orange-600 mb-2">${esc(item.title)}</h4>
                                    <p class="text-sm text-stone-600">${esc(item.desc)}</p>
                                </div>`
                                ).join('')}
                            </div>
                        </div>

                        <div class="pt-8 border-t border-orange-200 animate-fade-in-up text-left md:text-center">
                            <h2 class="text-3xl font-display font-bold text-stone-900 mb-6">OUR PROMISE</h2>
                            <p class="text-lg text-stone-700 leading-relaxed italic">
                                ${esc(
                                  '"A knowledgeable Pandit Ji will accompany you, guide you through the temple, and share insights about the temple\'s history and significance, prioritizing tranquility and reverence for a seamless spiritual journey."'
                                )}
                            </p>
                        </div>
                    </div>`
                )}
            </div>${container(
              `<div class="bg-gradient-to-br from-blue-900 to-blue-950 rounded-3xl p-8 md:p-16 text-white relative overflow-hidden shadow-2xl animate-fade-in-up">
                    <div class="grid md:grid-cols-2 gap-12 items-center relative z-10">
                        <div class="space-y-6">
                            <h2 class="text-4xl font-display font-bold text-orange-400">OUR MISSION</h2>
                            <p class="text-xl text-blue-100 leading-relaxed font-light">
                                Our mission at Naman is to help people on their devotional journey. We want to provide a safe place where you can find simplicity, peace, and moments that matter.
                            </p>
                            <div class="flex gap-6 pt-4">
                                <div class="flex flex-col items-center gap-2">
                                    <a href="tel:+919311973199">
                                        <div class="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center backdrop-blur-sm cursor-pointer hover:bg-white/20 transition">
                                            ${icon.phone('w-6 h-6 text-orange-400')}
                                        </div>
                                    </a>
                                    <span class="text-xs text-blue-200">Support</span>
                                </div>

                                <div class="flex flex-col items-center gap-2">
                                    <a href="mailto:sales@namandarshan.com">
                                        <div class="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center backdrop-blur-sm cursor-pointer hover:bg-white/20 transition">
                                            ${icon.mail('w-6 h-6 text-orange-400')}
                                        </div>
                                    </a>
                                    <span class="text-xs text-blue-200">Contact</span>
                                </div>
                                <div class="flex flex-col items-center gap-2">
                                    <div class="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center backdrop-blur-sm">
                                        ${icon.banknote('w-6 h-6 text-orange-400')}
                                    </div>
                                    <span class="text-xs text-blue-200">Value</span>
                                </div>
                            </div>
                        </div>
                        <div class="flex justify-center">
                            <img src="${MISSION_ILLUSTRATION}" alt="Mission" class="max-w-xs md:max-w-sm w-full object-contain" />
                        </div>
                    </div>
                    <div class="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/20 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>
                </div>`,
              'py-20'
            )}`
  );

  return {
    head: {
      title: 'About Us | Naman Darshan - Your Spiritual Journey Partner',
      description:
        'Learn about Naman Darshan, our mission to simplify spiritual journeys, and our commitment to providing seamless guided temple darshan experiences across India.',
      canonical,
      keywords:
        'About Naman Darshan, Temple Darshan Mission, Spiritual Travel India, Naman Guided Darshan Assistance Values',
    },
    body,
  };
};
