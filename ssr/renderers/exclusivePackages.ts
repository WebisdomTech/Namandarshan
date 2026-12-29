// SSR for /exclusive-temple-darshan-packeges
//   src/pages/ExclusivePackages.tsx
//   src/pages/Yatra/components/YatraPackageCard.tsx
//
// The package list is hardcoded in the page. Search and state filters are empty
// on first paint, so every package is rendered — the same set the browser shows
// before any interaction.

import { attr, esc } from '../html.js';
import { renderFooter, renderHeader } from '../shell.js';
import { renderShareGuide } from '../components/shareGuide.js';
import { renderFilterBar } from '../components/filterBar.js';
import { buttonClass } from '../ui.js';
import type { RenderResult } from '../types.js';

const YATRA_PACKAGES = [
  {
    title: 'Char Dham Yatra',
    image: '/images/chardham-yatra-banner.jpg',
    duration: '11 Days / 10 Nights',
    location: 'Uttarakhand',
    description: 'One of the most sacred Hindu pilgrimages covering four divine abodes.',
    slug: '/char-dham-yatra',
  },
  {
    title: 'Char Dham Yatra (Helicopter Dehradun)',
    image:
      'https://images.unsplash.com/photo-1544735716-392fe2489ffa?q=80&w=2070&auto=format&fit=crop',
    duration: '6 Days / 5 Nights',
    location: 'Dehradun',
    description:
      'Premium spiritual journey with helicopter transfers and Guided Darshan Assistance.',
    slug: '/char-dham-yatra-helicopter-dehradun',
  },
  {
    title: 'Ayodhya Yatra',
    image: '/images/ayodhya-yatra-banner.jpg',
    duration: '3 Days / 2 Nights',
    location: 'Ayodhya, UP',
    description: 'The birthplace of Lord Ram and spiritual capital of devotion.',
    slug: '/ayodhya-yatra',
  },
  {
    title: 'Kedarnath Yatra',
    image: '/images/kedarnath-yatra-banner.jpg',
    duration: '5 Days / 4 Nights',
    location: 'Uttarakhand',
    description: 'A holy journey to the abode of Lord Shiva in the Himalayas.',
    slug: '/kedarnath-yatra',
  },
  {
    title: 'Jagannath Yatra',
    image: '/assets/jagannath_4k.png',
    duration: '4 Days / 3 Nights',
    location: 'Puri, Odisha',
    description: 'Visit the sacred land of Mahaprabhu Jagannath.',
    slug: '/jagannath-yatra',
  },
  {
    title: 'Vrindavan Yatra',
    image: '/assets/vrindavan_4k.png',
    duration: '3 Days / 2 Nights',
    location: 'Uttar Pradesh',
    description: 'Experience the divine love of Radha and Krishna in Vrindavan.',
    slug: '/vrindavan-yatra',
  },
  {
    title: 'Shirdi Yatra',
    image:
      'https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/WhatsApp_Image_2026-02-04_at_15.05.09_o78rkp.jpg',
    duration: '3 Days / 2 Nights',
    location: 'Maharashtra',
    description: 'Experience the divine presence of Sai Baba in Shirdi.',
    slug: '/shirdi-yatra',
  },
];

/** src/pages/Yatra/components/YatraPackageCard.tsx, with a slug so it links out. */
export const yatraPackageCard = (pkg: {
  title: string;
  image: string;
  description: string;
  slug?: string;
}): string =>
  `<div class="bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 border border-gray-100 flex flex-col h-full group"><div class="relative h-64 overflow-hidden m-3 rounded-xl"><img src="${attr(pkg.image)}" alt="${attr(pkg.title)}" class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" /></div><div class="px-6 pb-6 pt-2 flex flex-col flex-grow text-center"><h3 class="font-display text-xl font-bold text-gray-900 mb-2 truncate">${esc(pkg.title)}</h3><p class="text-gray-500 text-sm mb-4 line-clamp-2">${esc(pkg.description)}</p><div class="mt-auto">${
    pkg.slug
      ? `<a href="${attr(pkg.slug)}"><button class="${attr(
          buttonClass({
            className: 'bg-[#F0601A] hover:bg-[#d05015] text-white rounded-full px-8 font-bold shadow-md w-full',
          })
        )}">Explore Now</button></a>`
      : `<button class="${attr(
          buttonClass({
            className: 'bg-[#F0601A] hover:bg-[#d05015] text-white rounded-full px-8 font-bold shadow-md',
          })
        )}">Explore Now</button>`
  }</div></div></div>`;

export const renderExclusivePackages = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | null> => {
  const body = `<div class="min-h-screen flex flex-col bg-stone-50">
    ${renderHeader(pathname, search)}
    <main class="flex-grow pt-40 md:pt-48 lg:pt-52 pb-16">
                <div class="container mx-auto px-4">
                    <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-4 rounded-2xl shadow-sm border border-stone-100 mb-8">
                        <nav class="flex items-center space-x-2 text-sm text-stone-500">
                            <a href="/" class="hover:text-primary transition-colors">Home</a>
                            <span>/</span>
                            <span class="text-primary font-medium">Exclusive Packages</span>
                        </nav>
                        ${renderShareGuide()}
                    </div>
                    <div class="text-center mb-16">
                        <h1 class="font-display text-4xl md:text-5xl font-bold text-stone-900 mb-6 leading-tight">
                            Exclusive Yatra Packages
                        </h1>
                        <p class="text-lg text-stone-600 max-w-2xl mx-auto">
                            Experience the divine with our premium, all-inclusive spiritual journeys.
                            From Guided Darshan Assistance to premium accommodation, we handle every detail.
                        </p>
                        <div class="h-1 w-24 bg-gradient-to-r from-orange-400 to-red-500 mx-auto mt-8 rounded-full"></div>
                    </div>

                    ${renderFilterBar({ placeholder: 'Search packages...', selectedState: 'all' })}

                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        ${YATRA_PACKAGES.map((pkg) => `<div class="h-full">${yatraPackageCard(pkg)}</div>`).join('')}
                    </div>

                    <div class="mt-20 bg-gradient-to-br from-orange-500 to-red-600 rounded-3xl p-8 md:p-12 text-center text-white shadow-xl relative overflow-hidden">
                        <div class="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
                        <div class="relative z-10">
                            <h2 class="font-display text-3xl md:text-4xl font-bold mb-6">
                                need a Custom Itinerary?
                            </h2>
                            <p class="text-lg text-orange-100 max-w-2xl mx-auto mb-8">
                                Our spiritual travel experts can help design a yatra that fits your schedule and preferences perfectly.
                            </p>
                            <a href="tel:+919311973199" class="inline-flex items-center gap-2 bg-white text-orange-600 px-8 py-4 rounded-full font-bold shadow-lg hover:shadow-xl hover:bg-orange-50 transition-all transform hover:-translate-y-1">
                                <span class="text-xl">📞 +91 93119 73199</span>
                            </a>
                        </div>
                    </div>

                </div>
    </main>
    ${renderFooter()}
  </div>`;

  return {
    head: {
      title: 'Exclusive Temple Darshan & Yatra Packages | Naman Darshan',
      description:
        'Explore curated pilgrimage and guided temple darshan packages including Char Dham, Ayodhya, Kedarnath, Jagannath, Vrindavan, and Shirdi Yatras.',
      canonical,
    },
    body,
    debug: { packages: YATRA_PACKAGES.length },
  };
};
