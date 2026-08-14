// SSR for the Yatra listing.
//
// Source of truth:
//   listing  src/pages/Yatra/index.tsx
//   parts    components/YatraPackageCard, TempleSearch, StateDestinationMap,
//            RegionTabs (which reuses Temples/components/TempleCard),
//            TempleNetworkCard, SpiritualReads
//   API      GET /api/temples
//
// The yatra packages themselves are a static array in the page component, not an
// API resource; the temple-driven sections all come from /api/temples.
// Initial client state reproduced here: StateDestinationMap defaults to
// "Uttarakhand", RegionTabs defaults to "north" and shows at most 4 temples.

import { attr, esc, mapJoin } from '../html';
import { icon } from '../icons';
import { button, buttonClass, cn, input } from '../ui';
import { renderFooter, renderHeader } from '../shell';
import { renderTempleCard, type Temple } from './temples';
import { asArray, fetchApi } from '../data';
import type { RenderResult } from '../types';

const YATRA_PACKAGES = [
  {
    title: 'Kanwar Yatra',
    image: '/assets/YatraPackKanwar.jpeg',
    description: 'Carry sacred Ganga jal to perform Jalabhishek at revered Shiva temples.',
    slug: '/kanwar-yatra',
  },
  {
    title: 'Char Dham Yatra',
    image: '/images/chardham-yatra-banner.jpg',
    description: 'One of the most sacred Hindu pilgrimages covering four divine abodes.',
    slug: '/char-dham-yatra',
  },
  {
    title: 'Char Dham Yatra (Helicopter Dehradun)',
    image:
      'https://images.unsplash.com/photo-1544735716-392fe2489ffa?q=80&w=2070&auto=format&fit=crop',
    description: 'Premium spiritual journey with helicopter transfers and Guided Darshan Assistance.',
    slug: '/char-dham-yatra-helicopter-dehradun',
  },
  {
    title: 'Ayodhya Yatra',
    image: '/images/ayodhya-yatra-banner.jpg',
    description: 'The birthplace of Lord Ram and spiritual capital of devotion.',
    slug: '/ayodhya-yatra',
  },
  {
    title: 'Kedarnath Yatra',
    image: '/images/kedarnath-yatra-banner.jpg',
    description: 'A holy journey to the abode of Lord Shiva in the Himalayas.',
    slug: '/kedarnath-yatra',
  },
  {
    title: 'Jagannath Yatra',
    image: '/assets/jagannath_4k.png',
    description: 'Visit the sacred land of Mahaprabhu Jagannath.',
    slug: '/jagannath-yatra',
  },
  {
    title: 'Vrindavan Yatra',
    image: '/assets/vrindavan_4k.png',
    description: 'Experience the divine love of Radha and Krishna in Vrindavan.',
    slug: '/vrindavan-yatra',
  },
  {
    title: 'Shirdi Yatra',
    image:
      'https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/WhatsApp_Image_2026-02-04_at_15.05.09_o78rkp.jpg',
    description: 'Experience the divine presence of Sai Baba in Shirdi.',
    slug: '/shirdi-yatra',
  },
];

const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand',
  'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
  'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
  'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
  'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Delhi', 'Jammu and Kashmir',
];

const SPIRITUAL_READS = [
  {
    title: 'History of Kedarnath',
    excerpt: 'Legends behind the sacred shrine.',
    image: '/assets/kedarnath.jpg',
    link: '/blog/kedarnath-temple-yatra-history-legend',
  },
  {
    title: 'Ayodhya Darshan Guide',
    excerpt: 'Tips for visiting Ram Mandir.',
    image:
      'https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/WhatsApp_Image_2026-02-04_at_15.12.54_uyqvre.jpg',
    link: '/blog/ram-mandir-ayodhya-history-darshan-guide',
  },
  {
    title: 'Tirupati Visit Tips',
    excerpt: 'How to get guided darshan assistance.',
    image:
      'https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/WhatsApp_Image_2026-02-04_at_15.13.27_dynuus.jpg',
    link: '/blog/tirupati-balaji-darshan-booking-laddu-mystery',
  },
];

/** Region bucketing from RegionTabs.tsx. */
const getRegion = (loc: string): 'north' | 'south' | 'east' | 'west' => {
  const l = (loc || '').toLowerCase();
  if (l.includes('uttarakhand') || l.includes('jammu') || l.includes('katra') || l.includes('delhi') || l.includes('himachal') || l.includes('punjab')) return 'north';
  if (l.includes('tamil') || l.includes('kerala') || l.includes('andhra') || l.includes('karnataka') || l.includes('telangana') || l.includes('tirupati') || l.includes('madurai')) return 'south';
  if (l.includes('odisha') || l.includes('bengal') || l.includes('assam') || l.includes('bihar') || l.includes('jharkhand')) return 'east';
  if (l.includes('gujarat') || l.includes('maharashtra') || l.includes('goa') || l.includes('rajasthan')) return 'west';
  if (l.includes('chhattisgarh') || l.includes('u.p') || l.includes('uttar pradesh') || l.includes('varanasi') || l.includes('ayodhya') || l.includes('vrindavan')) return 'north';
  if (l.includes('mp') || l.includes('ujjain')) return 'west';
  return 'north';
};

/** src/pages/Yatra/components/YatraPackageCard.tsx (every package has a slug) */
const renderYatraPackageCard = (pkg: (typeof YATRA_PACKAGES)[number]): string =>
  `<div class="bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 border border-gray-100 flex flex-col h-full group">
                <div class="relative h-64 overflow-hidden m-3 rounded-xl">
                    <img src="${attr(pkg.image)}" alt="${attr(pkg.title)}" class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                </div>
                <div class="px-6 pb-6 pt-2 flex flex-col flex-grow text-center">
                    <h3 class="font-display text-xl font-bold text-gray-900 mb-2 truncate">
                        ${esc(pkg.title)}
                    </h3>
                    <p class="text-gray-500 text-sm mb-4 line-clamp-2">
                        ${esc(pkg.description)}
                    </p>
                    <div class="mt-auto">
                        <a href="${attr(pkg.slug)}">
                            ${button('Explore Now', {
                              className:
                                'bg-[#F0601A] hover:bg-[#d05015] text-white rounded-full px-8 font-bold shadow-md w-full',
                            })}
                        </a>
                    </div>
                </div>
            </div>`;

/** src/pages/Yatra/components/TempleNetworkCard.tsx */
const renderTempleNetworkCard = (temple: Temple): string =>
  `<div class="group bg-card rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 border border-border/50 flex flex-col h-full">
            <div class="relative h-64 overflow-hidden">
                <img src="${attr(temple.image)}" alt="${attr(temple.name)}" class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
            </div>
            <div class="p-6 pt-8 flex-grow flex flex-col">
                <div class="mb-4">
                    <div class="flex items-center gap-2 text-primary text-sm font-medium mb-2 uppercase tracking-wide">
                        ${icon.mapPin('w-4 h-4')}
                        ${esc(temple.location)}
                    </div>
                    <h3 class="font-display text-xl font-bold text-foreground mb-2 group-hover:text-primary transition-colors">
                        ${esc(temple.name)}
                    </h3>
                    <p class="text-muted-foreground text-sm leading-relaxed line-clamp-2">
                        ${esc(temple.description)}
                    </p>
                </div>
                <div class="mt-auto pt-4 border-t border-border/50">
                    <a class="block w-full" href="${attr(`/temples/${temple.slug}`)}">
                        ${button('View More', { variant: 'outline', className: 'w-full font-medium' })}
                    </a>
                </div>
            </div>
        </div>`;

const carouselItem = (content: string): string =>
  `<div role="group" aria-roledescription="slide" class="min-w-0 shrink-0 grow-0 basis-full pl-4 pl-4 md:basis-1/2 lg:basis-1/3">
                                        <div class="h-full py-2">${content}</div>
                                    </div>`;

const carouselArrows = (): string => `<div class="hidden md:block">
                            <button class="${attr(
                              buttonClass({
                                variant: 'outline',
                                size: 'icon',
                                className: 'absolute h-8 w-8 rounded-full -left-12 top-1/2 -translate-y-1/2 -left-4 lg:-left-12',
                              })
                            )}" disabled>${icon.arrowRight('h-4 w-4')}<span class="sr-only">Previous slide</span></button>
                            <button class="${attr(
                              buttonClass({
                                variant: 'outline',
                                size: 'icon',
                                className: 'absolute h-8 w-8 rounded-full -right-12 top-1/2 -translate-y-1/2 -right-4 lg:-right-12',
                              })
                            )}" disabled>${icon.arrowRight('h-4 w-4')}<span class="sr-only">Next slide</span></button>
                        </div>`;

const accommodationBanner = (
  wrapperCls: string,
  badgeCls: string,
  badgeText: string,
  title: string,
  bodyCls: string,
  bodyText: string,
  href: string,
  linkCls: string,
  linkText: string,
  emoji: string,
  glowCls: string
): string => `<div class="${wrapperCls}">
                            <div class="z-10">
                                <span class="${badgeCls}">
                                    ${esc(badgeText)}
                                </span>
                                <h3 class="text-2xl font-black font-display mt-4 mb-2 tracking-tight">
                                    ${esc(title)}
                                </h3>
                                <p class="${bodyCls}">
                                    ${esc(bodyText)}
                                </p>
                            </div>
                            <div class="z-10 mt-6 flex justify-between items-center">
                                <a class="${linkCls}" href="${attr(href)}">
                                    ${esc(linkText)} ${icon.arrowRight('w-3.5 h-3.5')}
                                </a>
                                <span class="text-4xl opacity-20">${emoji}</span>
                            </div>
                            <div class="${glowCls}"></div>
                        </div>`;

export const renderYatraListing = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | null> => {
  const temples = asArray<Temple>(await fetchApi('/api/temples'));
  if (temples.length === 0) return null;

  const stateTemples = temples.filter((t) =>
    (t.location || '').toLowerCase().includes('uttarakhand')
  );
  const regionTemples = temples.filter((t) => getRegion(t.location) === 'north').slice(0, 4);

  const body = `<div class="min-h-screen flex flex-col bg-stone-50">
    ${renderHeader(pathname, search)}
    <main class="flex-grow pt-40 md:pt-48 lg:pt-52 pb-16">
                <div class="relative h-[450px] w-full mt-0 md:mt-0 flex items-center justify-center overflow-hidden">
                    <div class="absolute inset-0">
                        <img src="/assets/hero-aarti.jpg" alt="Yatra Specials" class="w-full h-full object-cover" />
                        <div class="absolute inset-0 bg-black/50"></div>
                    </div>
                    <div class="relative z-10 text-center text-white px-4">
                        <div class="flex items-center justify-center gap-2 mb-3">
                            <span class="text-yellow-400 text-xl">✨</span>
                            <span class="font-medium tracking-wide uppercase text-sm md:text-base">Spiritual Journeys Await</span>
                        </div>
                        <h1 class="font-display text-3xl md:text-5xl lg:text-6xl font-bold mb-6 tracking-wide drop-shadow-lg leading-tight">
                            Simplify Your <br /> <span class="text-orange-400">Guided Darshan</span> With Naman
                        </h1>
                        <p class="text-base md:text-lg text-white/90 mb-8 max-w-xl mx-auto font-light leading-relaxed">
                            Personalized tours, comfortable transportation, and sacred rituals tailored for your peace of mind.
                        </p>
                        <button class="bg-primary hover:bg-primary/90 text-white px-8 py-3 rounded-full font-semibold transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-1 text-sm md:text-base">
                            Explore Packages
                        </button>
                    </div>
                </div>
                <div class="container mx-auto px-4 -mt-8 relative z-20">
                    <div class="${attr(cn('rounded-lg border bg-card text-card-foreground shadow-sm', 'shadow-xl bg-white/95 backdrop-blur border-none max-w-4xl mx-auto rounded-2xl overflow-hidden'))}">
                        <div class="${attr(cn('p-6 pt-0', 'p-6 md:p-8'))}">
                            <h3 class="text-center font-display text-2xl md:text-3xl text-primary mb-6">Find Your Sacred Destination</h3>
                            <form class="relative max-w-2xl mx-auto">
                                <div class="relative flex flex-col sm:flex-row items-center gap-2 sm:gap-0">
                                    <div class="relative w-full">
                                        ${icon.search('absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground')}
                                        ${input({
                                          placeholder: 'Search for a temple (e.g., Kedarnath)...',
                                          className:
                                            'pl-12 pr-4 h-14 text-base sm:text-lg rounded-full border-primary/20 focus:border-primary focus:ring-primary shadow-inner bg-stone-50 w-full',
                                        })}
                                    </div>
                                    ${button('Search', {
                                      type: 'submit',
                                      className:
                                        'w-full sm:w-auto sm:absolute sm:right-2 rounded-full h-12 sm:h-10 px-8 bg-primary hover:bg-primary/90 mt-2 sm:mt-0',
                                    })}
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
                <div id="packages" class="container mx-auto px-4 mt-16">
                    <div class="text-center mb-10">
                        <h2 class="font-display text-3xl font-bold text-primary">Trending Yatra Packages</h2>
                        <div class="h-1 w-24 bg-gradient-to-r from-orange-400 to-red-500 mx-auto mt-4 rounded-full mb-6"></div>
                        <a href="/exclusive-temple-darshan-packeges">
                            ${button(`View All Packages ${icon.arrowRight('ml-2 w-4 h-4')}`, {
                              variant: 'outline',
                              className: 'border-orange-500 text-orange-600 hover:bg-orange-50',
                            })}
                        </a>
                    </div>
                    <div class="relative w-full max-w-6xl mx-auto relative" role="region" aria-roledescription="carousel">
                        <div class="overflow-hidden h-full">
                            <div class="flex -ml-4">
                                ${mapJoin(YATRA_PACKAGES, (pkg) => carouselItem(renderYatraPackageCard(pkg)))}
                            </div>
                        </div>
                        ${carouselArrows()}
                    </div>
                </div>
                <div class="container mx-auto px-4 mt-16 mb-8 text-left">
                    <div class="text-center mb-10">
                        <span class="bg-[#D77E1E]/10 text-[#D77E1E] text-xs font-extrabold px-3 py-1 rounded-full uppercase tracking-wider">
                            Sacred Accommodation
                        </span>
                        <h2 class="text-3xl md:text-4xl font-bold font-display text-stone-900 mt-2 tracking-tight">
                            Complete Your Spiritual Journey
                        </h2>
                        <p class="text-stone-500 text-sm md:text-base max-w-xl mx-auto mt-2 font-medium">
                            Choose and compare verified stays located directly adjacent to temple holy steps.
                        </p>
                    </div>
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                        ${accommodationBanner(
                          'relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1E293B] to-[#0F172A] text-white p-8 flex flex-col justify-between min-h-[280px] shadow-md border border-slate-800 group hover:shadow-lg hover:scale-[1.01] transition-all duration-300',
                          'bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[10px] font-extrabold px-2.5 py-1 rounded-md uppercase tracking-wider',
                          'Premium & Comfort',
                          'Divine Hotels',
                          'text-slate-300 text-xs sm:text-sm leading-relaxed font-medium',
                          'Enjoy handpicked premium hotels near major holy shrines with AC, free Wi-Fi, and top-tier family facilities.',
                          '/yatra/hotels',
                          'px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-extrabold rounded-xl transition-all shadow-sm flex items-center gap-1.5 hover:scale-[1.02] cursor-pointer',
                          'Explore Hotels',
                          '🏨',
                          'absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full translate-x-12 -translate-y-12 pointer-events-none group-hover:scale-110 transition-transform'
                        )}
                        ${accommodationBanner(
                          'relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#7C2D12] to-[#451A03] text-white p-8 flex flex-col justify-between min-h-[280px] shadow-md border border-orange-950 group hover:shadow-lg hover:scale-[1.01] transition-all duration-300',
                          'bg-[#D77E1E]/20 border border-[#D77E1E]/30 text-orange-300 text-[10px] font-extrabold px-2.5 py-1 rounded-md uppercase tracking-wider',
                          'Traditional & Close',
                          'Holy Dharamshalas',
                          'text-orange-100/80 text-xs sm:text-sm leading-relaxed font-medium',
                          'Stay close to the divine steps. Verified family-friendly rooms, group halls, and clean facilities starting at just ₹300.',
                          '/yatra/dharamshalas',
                          'px-5 py-2.5 bg-[#D77E1E] hover:bg-[#b86a16] text-white text-xs font-extrabold rounded-xl transition-all shadow-sm flex items-center gap-1.5 hover:scale-[1.02] cursor-pointer',
                          'Explore Dharamshalas',
                          '🛕',
                          'absolute top-0 right-0 w-32 h-32 bg-[#D77E1E]/15 rounded-full translate-x-12 -translate-y-12 pointer-events-none group-hover:scale-110 transition-transform'
                        )}
                        ${accommodationBanner(
                          'relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#115E59] to-[#042F2E] text-white p-8 flex flex-col justify-between min-h-[280px] shadow-md border border-teal-900 group hover:shadow-lg hover:scale-[1.01] transition-all duration-300',
                          'bg-teal-400/10 border border-teal-400/20 text-teal-300 text-[10px] font-extrabold px-2.5 py-1 rounded-md uppercase tracking-wider',
                          'Peace & Prasadam',
                          'Spiritual Ashrams',
                          'text-teal-100/85 text-xs sm:text-sm leading-relaxed font-medium',
                          'Experience peace, simple pure vegetarian meals (Prasadam), and daily spiritual discourses near holy temples.',
                          '/yatra/ashrams',
                          'px-5 py-2.5 bg-teal-500 hover:bg-teal-600 text-slate-950 text-xs font-extrabold rounded-xl transition-all shadow-sm flex items-center gap-1.5 hover:scale-[1.02] cursor-pointer',
                          'Explore Ashrams',
                          '🧘',
                          'absolute top-0 right-0 w-32 h-32 bg-teal-500/10 rounded-full translate-x-12 -translate-y-12 pointer-events-none group-hover:scale-110 transition-transform'
                        )}
                    </div>
                </div>
                <div class="container mx-auto px-4 mt-12 mb-12">
                    <div class="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl shadow-xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 text-white border-2 border-white/20">
                        <div class="flex-1">
                            <div class="flex items-center gap-2 mb-2">
                                <span class="px-3 py-1 bg-white/20 rounded-full text-xs font-semibold backdrop-blur-sm border border-white/10 flex items-center gap-1">
                                    ${icon.sparkles('w-3 h-3')} New Feature
                                </span>
                            </div>
                            <h3 class="font-display text-2xl md:text-3xl font-bold mb-2">Plan Your Custom Yatra with AI</h3>
                            <p class="text-indigo-100 max-w-xl">
                                Chat with our intelligent assistant to design a personalized spiritual itinerary tailored to your schedule and preferences.
                            </p>
                        </div>
                        <a href="/ai-yatra-planner">
                            ${button(`Try AI Planner ${icon.arrowRight('w-5 h-5')}`, {
                              size: 'lg',
                              className: 'bg-white text-indigo-600 hover:bg-indigo-50 font-bold shadow-lg border-0 gap-2 h-12 px-8',
                            })}
                        </a>
                    </div>
                </div>
                <div class="container mx-auto px-4 mt-20 mb-20">
                    <div class="text-center mb-10">
                        <h2 class="font-display text-3xl md:text-4xl font-bold text-primary">Check Destination By State</h2>
                        <div class="h-1 w-24 bg-gradient-to-r from-orange-400 to-red-500 mx-auto mt-4 rounded-full"></div>
                    </div>
                    <div class="bg-white rounded-3xl shadow-xl overflow-hidden border border-stone-100 flex flex-col md:flex-row min-h-[500px]">
                        <div class="w-full md:w-1/3 lg:w-1/4 border-b md:border-b-0 md:border-r border-stone-100 bg-stone-50/50 flex flex-col">
                            <div class="p-4 bg-white border-b border-stone-100 font-semibold text-lg text-primary">
                                Select State/UT
                                <div class="relative mt-2">
                                    ${icon.search('absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground')}
                                    ${input({ type: 'search', placeholder: 'Search State...', className: 'pl-8 h-9 text-sm bg-stone-50' })}
                                </div>
                            </div>
                            <div class="relative overflow-hidden h-[250px] md:h-[500px] flex-grow" dir="ltr">
                                <div data-radix-scroll-area-viewport class="h-full w-full rounded-[inherit]">
                                    <div style="min-width:100%;display:table">
                                        <div class="p-3 space-y-2">
                                            ${mapJoin(
                                              INDIAN_STATES,
                                              (state) =>
                                                `<button class="w-full text-left px-4 py-3 rounded-xl transition-all font-medium text-sm flex items-center justify-between ${
                                                  state === 'Uttarakhand'
                                                    ? 'bg-primary text-white shadow-md transform scale-[1.02]'
                                                    : 'bg-white text-stone-600 hover:bg-stone-100 border border-transparent hover:border-stone-200'
                                                }">${esc(state)}${state === 'Uttarakhand' ? icon.arrowRight('w-4 h-4 ml-2') : ''}</button>`
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="w-full md:w-2/3 lg:w-3/4 p-4 md:p-8 relative bg-stone-50 bg-opacity-30 min-h-[400px]">
                            <div class="absolute inset-0 flex items-center justify-center opacity-5 pointer-events-none">
                                <img src="/assets/india_map_placeholder.svg" class="w-3/4 h-3/4 object-contain" alt="India Map" />
                            </div>
                            <div class="relative z-10">
                                <div class="flex items-center gap-3 mb-8">
                                    <div class="p-3 bg-red-100 rounded-full text-red-600">
                                        ${icon.mapPin('w-6 h-6')}
                                    </div>
                                    <div>
                                        <h3 class="text-2xl font-bold text-stone-800">Uttarakhand</h3>
                                        <p class="text-stone-500">${stateTemples.length} Sacred Destinations found</p>
                                    </div>
                                </div>
                                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    ${mapJoin(
                                      stateTemples,
                                      (temple) => `<div class="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-stone-100 cursor-pointer transform hover:-translate-y-1">
                                        <div class="h-40 overflow-hidden relative">
                                            <div class="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent z-10"></div>
                                            <img src="${attr(temple.image || '/assets/trimbakeshwar.jpeg')}" alt="${attr(temple.name)}" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                            <span class="absolute bottom-3 left-3 text-white font-semibold z-20 text-sm flex items-center gap-1">
                                                ${icon.mapPin('w-3 h-3')} ${esc(temple.location)}
                                            </span>
                                        </div>
                                        <div class="p-4">
                                            <h4 class="font-bold text-lg text-primary mb-1 line-clamp-1">${esc(temple.name)}</h4>
                                            ${button(`View Details ${icon.arrowRight('w-3 h-3')}`, {
                                              variant: 'link',
                                              className: 'p-0 h-auto text-stone-500 hover:text-primary text-xs flex items-center gap-1',
                                            })}
                                        </div>
                                    </div>`
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="bg-stone-100 mt-20 pb-20">
                    <div class="py-12">
                        <div class="container mx-auto px-4">
                            <div class="text-center mb-8">
                                <h2 class="font-display text-3xl font-bold text-gray-900">Explore by Region</h2>
                                <div class="flex flex-wrap justify-center gap-4 mt-8">
                                    <button class="px-6 py-2 rounded-full font-bold transition-all bg-[#F0601A] text-white shadow-lg">North India</button>
                                    <button class="px-6 py-2 rounded-full font-bold transition-all bg-white text-gray-600 border border-gray-200 hover:bg-gray-50">South India</button>
                                    <button class="px-6 py-2 rounded-full font-bold transition-all bg-white text-gray-600 border border-gray-200 hover:bg-gray-50">East India</button>
                                    <button class="px-6 py-2 rounded-full font-bold transition-all bg-white text-gray-600 border border-gray-200 hover:bg-gray-50">West India</button>
                                </div>
                            </div>
                            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-fade-in">
                                ${mapJoin(regionTemples, (temple) => `<div>${renderTempleCard(temple)}</div>`)}
                            </div>
                        </div>
                    </div>
                </div>
                <div class="container mx-auto px-4 mt-20 mb-20 relative">
                    <div class="text-center mb-10">
                        <h2 class="font-display text-3xl font-bold text-primary">Sacred Temple Network</h2>
                        <div class="h-1 w-24 bg-gradient-to-r from-orange-400 to-red-500 mx-auto mt-4 rounded-full"></div>
                    </div>
                    <div class="relative w-full max-w-6xl mx-auto" role="region" aria-roledescription="carousel">
                        <div class="overflow-hidden h-full">
                            <div class="flex -ml-4">
                                ${mapJoin(temples, (temple) => carouselItem(renderTempleNetworkCard(temple)))}
                            </div>
                        </div>
                        ${carouselArrows()}
                    </div>
                </div>
                <div class="container mx-auto px-4 mb-32 flex justify-center w-full overflow-hidden">
                    <h1 class="text-[12vw] sm:text-[10vw] md:text-[120px] lg:text-[150px] font-black tracking-tighter uppercase leading-none bg-center bg-cover bg-clip-text text-transparent select-none drop-shadow-sm whitespace-nowrap" style="background-image:url('/assets/kedarnath.jpg')">
                        नमन<span class="font-sans">DARSHAN</span>
                    </h1>
                </div>
                <div class="bg-stone-50 border-t border-stone-100 py-10">
                    <div class="container mx-auto px-4 mb-24">
                        <div class="text-center mb-12">
                            <h2 class="font-display text-4xl font-bold text-orange-600 mb-3">Spiritual Reads</h2>
                        </div>
                        <div class="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
                            ${mapJoin(
                              SPIRITUAL_READS,
                              (article) => `<div class="bg-white rounded-3xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 flex flex-col group">
                                        <div class="h-56 overflow-hidden m-4 rounded-2xl">
                                            <img src="${attr(article.image)}" alt="${attr(article.title)}" class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                                        </div>
                                        <div class="px-6 pb-6 pt-2 flex flex-col flex-grow">
                                            <h3 class="font-display text-xl font-bold text-gray-900 mb-2">
                                                ${esc(article.title)}
                                            </h3>
                                            <p class="text-gray-500 text-sm mb-6 font-medium">
                                                ${esc(article.excerpt)}
                                            </p>
                                            <div class="mt-auto">
                                                <a class="inline-flex items-center text-orange-500 font-bold text-sm tracking-wider hover:text-orange-600 uppercase group-hover:gap-2 gap-1 transition-all duration-300" href="${attr(article.link)}">
                                                    Read More ${icon.arrowRight('w-4 h-4 ml-1')}
                                                </a>
                                            </div>
                                        </div>
                                    </div>`
                            )}
                        </div>
                    </div>
                </div>
                <div class="container mx-auto px-4 mb-12">
                    <div class="bg-gradient-to-r from-orange-50 via-orange-100 to-orange-50 py-4 px-4 sm:py-6 rounded-3xl sm:rounded-full border border-orange-200 shadow-sm mx-auto max-w-4xl flex items-center justify-center">
                        <h2 class="text-orange-600 flex flex-wrap items-center justify-center gap-2 sm:gap-4 drop-shadow-sm leading-tight pt-2 text-center w-full" style="font-family:&quot;Tangerine&quot;, cursive;font-weight:bold">
                            <span class="text-yellow-500 text-3xl sm:text-4xl">✨</span><span class="text-4xl sm:text-5xl md:text-[56px] px-2">"Dharam Ki Yatra, Naman Ke Saath"</span><span class="text-yellow-500 text-3xl sm:text-4xl hidden sm:inline">✨</span></h2>
                    </div>
                </div>
    </main>
    ${renderFooter()}
</div>`;

  return {
    head: {
      // Mirrors the <SEO> props on src/pages/Yatra/index.tsx
      title: 'Temple Yatra Packages Worldwide | Naman Darshan',
      description:
        'Plan your pilgrimage with temple yatra packages and travel support. Namandarshan does not provide VIP Darshan but offers darshan assistance.',
      keywords: [
        'Hindu pilgrimage tour packages India',
        'Char Dham Yatra packages from Delhi',
        'Char Dham Yatra by helicopter price 2026',
        'Ayodhya Ram Mandir tour package',
        'Shirdi Sai Baba darshan package from Mumbai',
        'Varanasi Ayodhya Prayagraj tour',
        'Kedarnath Badrinath helicopter booking',
        'South India temple tour packages',
        'Senior citizen pilgrimage tours India',
        'Luxury Hindu pilgrimage tours',
        'Jagannath Puri Rath Yatra package',
        'Vrindavan Mathura tour package 3 days',
      ].join(', '),
      canonical,
    },
    body,
    debug: { apiCalls: 1, temples: temples.length, stateTemples: stateTemples.length },
  };
};
