// SSR for /darshan/:slug.
//
// Source of truth: src/pages/Darshan/DarshanBookingPage.tsx
// API: GET /api/darshan/:slug (with fallback to ssrDarshans)

import { attr, esc, jsonForScript, mapJoin, sanitizeRichTextSsr } from '../html.js';
import { icon } from '../icons.js';
import { button } from '../ui.js';
import { renderFooter, renderHeader } from '../shell.js';
import { renderShareGuide } from '../components/shareGuide.js';
import { fetchApi, fetchApiDetailed, unwrap } from '../data.js';
import { accordionItem } from './shared.js';
import {
  formatDarshanName,
  getBaseTempleName,
  getDarshanSeoDescription,
  getDarshanSeoTitle,
} from '../slug.js';
import { ssrDarshans } from '../data/darshanFallbacks.js';
import { liveChannels } from '../../src/data/liveDarshanData.js';
import type { RenderResult } from '../types.js';
import { ssrAsset } from '../assetManifest.js';

const TESTIMONIALS_SAMPLE = [
  {
    name: 'Rajesh Sharma',
    location: 'Mumbai',
    image: ssrAsset('src/assets/man_image1.avif'),
    text: 'Amazing experience! The Guided Darshan Assistance at Ram Mandir was seamless. Pandit Ji guided us through every step, and the prasad was delivered right to my home. Highly recommended!',
  },
  {
    name: 'Priya Patel',
    location: 'Ahmedabad',
    image: ssrAsset('src/assets/women_image1.avif'),
    text: 'Requested Kedarnath Yatra package for my family. The arrangements were perfect - from helicopter transfer to hotel stays. A truly divine experience!',
  },
  {
    name: 'Anand Kumar',
    location: 'Delhi',
    image: ssrAsset('src/assets/man_image2.avif'),
    text: 'The online puja service is wonderful. Watched the entire Rudrabhishek live and received the prasad within 3 days. Panditji performed it beautifully.',
  },
];

export const renderDarshanDetail = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | { status: 404 } | null> => {
  const match = pathname.match(/^\/darshan\/([^/]+)/);
  if (!match) return null;
  const slug = match[1];

  let apiConfirmedNotFound = false;

  // 1. Try fetching live API data
  let rawData = await fetchApiDetailed<any>(`/api/darshan/${slug}`);
  let temple = unwrap(rawData.data);

  if (rawData.status === 404 || (rawData.data && rawData.data.success === false && rawData.data.message?.toLowerCase().includes('not found'))) {
    apiConfirmedNotFound = true;
  }

  // 2. Fallback to ssrDarshans if live API returned empty
  if (!temple || (!temple.name && !temple.title)) {
    const fullPathKey = `/darshan/${slug}`;
    const fallbackObj = ssrDarshans[fullPathKey] || ssrDarshans[slug];
    if (fallbackObj && fallbackObj.defaultData) {
      temple = fallbackObj.defaultData;
    }
  }

  // 3. Return 404 if API confirmed not found, or null on network error (falls back to CSR)
  if (!temple || (!temple.name && !temple.title)) {
    const fullPathKey = `/darshan/${slug}`;
    const fallbackObj = ssrDarshans[fullPathKey] || ssrDarshans[slug];
    if (apiConfirmedNotFound && !fallbackObj) {
      return { status: 404 };
    }
    return null;
  }

  const darshanName = formatDarshanName(temple.name || temple.title);
  const baseTempleName = getBaseTempleName(temple?.name) || darshanName;
  const locationText = temple.location || 'India';
  const descriptionText = temple.description || '';
  const historyText = temple.historyArchitectureDesc || temple.history || '';
  const scheduleText = temple.scheduleDescription || '';
  const scheduleList: Array<{ label: string; time: string }> = Array.isArray(temple.schedule)
    ? temple.schedule
    : [];
  const imageUrl = temple.image || 'https://namandarshan.com/assets/logo.png';

  // Uniform SEO title / description across every darshan page, built from the
  // same base temple name the section H2s use. Matches DarshanBookingPage.tsx.
  const pageTitle = getDarshanSeoTitle(temple.name || temple.title);
  const seoDescription = getDarshanSeoDescription(temple.name || temple.title);

  const keywords = Array.isArray(temple.seoKeywords)
    ? temple.seoKeywords.join(', ')
    : temple.seoKeywords || `Darshan Assistance, ${darshanName}, ${locationText}, Temple Darshan Guide`;

  // Map column, mirroring DarshanBookingPage.tsx. The bhimashankar slug uses a
  // bundled image; everything else falls back to the same Unsplash placeholder
  // the page uses when a record has no mapImage.
  const MAP_FALLBACK =
    'https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=800&q=80';
  const mapImageUrl = slug.includes('bhimashankar')
    ? '/images/bhimashankar_map.png'
    : temple.mapImage || MAP_FALLBACK;
  const googleMapHref =
    temple.googleMapLink ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      `${temple.name} ${temple.location}`
    )}`;

  const body = `<div class="min-h-screen flex flex-col bg-background">
    ${renderHeader(pathname, search)}
    <main class="flex-grow container mx-auto px-6 md:px-16 pt-2 md:pt-4 pb-8 md:pb-16 space-y-12 md:space-y-24" style="padding-top: calc(var(--header-height, 140px) + 24px)">
        <!-- Breadcrumb and Share -->
        <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
            <div class="flex items-center gap-2 text-sm text-muted-foreground">
                <a href="/" class="hover:text-primary transition-colors">Home</a>
                ${icon.chevronRight('w-4 h-4')}
                <a href="/darshan" class="hover:text-primary transition-colors">Darshan</a>
                ${icon.chevronRight('w-4 h-4')}
                <span class="text-foreground font-medium">${esc(darshanName)}</span>
            </div>
            ${renderShareGuide()}
        </div>

        <!-- Hero Section -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div class="relative h-[300px] md:h-[500px] w-full rounded-3xl overflow-hidden shadow-2xl">
                <img src="${attr(imageUrl)}" alt="${attr(darshanName)}" class="w-full h-full object-cover" />
            </div>
            <div class="space-y-6">
                <div class="flex items-center gap-2 text-orange-600 font-medium">
                    ${icon.mapPin('w-5 h-5')}
                    <span>${esc(locationText)}</span>
                </div>
                <div>
                    <h1 class="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 leading-tight">
                        ${esc(darshanName)}
                    </h1>
                </div>
                ${temple.subtitle ? `<p class="text-xl text-orange-600 font-medium">${esc(temple.subtitle)}</p>` : ''}
                <div class="prose prose-stone max-w-none text-muted-foreground text-base leading-relaxed whitespace-pre-line">
                    ${sanitizeRichTextSsr(descriptionText)}
                </div>

                <!-- Social Proof -->
                <div class="flex items-center gap-4 py-2">
                    <div class="flex -space-x-3">
                        ${[1, 2, 3, 4, 5].map((i) => `<div class="w-10 h-10 rounded-full border-2 border-white overflow-hidden bg-gray-200">
                                        <img src="https://i.pravatar.cc/100?img=${i + 10}" alt="Devotee sharing their darshan experience at the temple" class="w-full h-full object-cover" />
                                    </div>`).join('')}
                    </div>
                    <div class="flex items-center gap-1 text-orange-500 font-bold text-lg">
                        ${icon.star('w-5 h-5 fill-current')}
                        <span>4.7</span>
                        <span class="text-muted-foreground font-normal text-base ml-1">(10k+ Successful Temple Darshan)</span>
                    </div>
                </div>

                <p class="text-gray-600 italic">
                    Plan your darshan in advance.
                </p>
                <div class="space-y-3 pt-4">
                    ${button('Book Guided Darshan', { size: 'lg', className: 'w-full bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white shadow-md font-semibold text-lg py-6' })}
                </div>
            </div>
        </div>

        <!-- About Section -->
        <section id="About" class="scroll-mt-32">
            <h2 class="font-display text-2xl md:text-3xl font-bold text-orange-500 mb-6 flex items-center gap-3">
                <span class="text-3xl">🕉</span>About ${esc(darshanName)}
            </h2>
            <div class="space-y-6 text-lg text-gray-700 leading-relaxed">
                ${historyText ? (/<[a-z][\s\S]*>/i.test(historyText) ? `<div>${sanitizeRichTextSsr(historyText)}</div>` : `<div class="whitespace-pre-line">${sanitizeRichTextSsr(historyText)}</div>`) : (descriptionText ? (/<[a-z][\s\S]*>/i.test(descriptionText) ? `<div>${sanitizeRichTextSsr(descriptionText)}</div>` : `<div class="whitespace-pre-line">${sanitizeRichTextSsr(descriptionText)}</div>`) : '')}
            </div>
        </section>

        <!-- Timings Section -->
        <section id="Timings" class="scroll-mt-32">
            <h2 class="font-display text-2xl md:text-3xl font-bold text-orange-500 mb-8 flex items-center gap-2">
                ${icon.clock('w-8 h-8')}
                ${esc(baseTempleName)} Darshan & Seva Timings
            </h2>
            ${scheduleText ? (/<[a-z][\s\S]*>/i.test(scheduleText) ? `<div class="text-lg text-gray-700 mb-8 max-w-4xl leading-relaxed">${sanitizeRichTextSsr(scheduleText)}</div>` : `<div class="text-lg text-gray-700 mb-8 max-w-4xl leading-relaxed whitespace-pre-line">${sanitizeRichTextSsr(scheduleText)}</div>`) : ''}
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-12">
                <div>
                    ${(!temple.scheduleSummer?.length && !temple.scheduleWinter?.length) ? `
                        <h3 class="font-bold text-xl text-gray-800 mb-6">${esc(darshanName)} Timing</h3>
                        <div class="space-y-4 text-gray-700">
                            ${scheduleList.length > 0 ? mapJoin(scheduleList, (slot) => `
                                <div class="flex justify-between py-2 border-b border-dashed border-gray-200">
                                    <span class="font-medium">${esc(slot.label ? slot.label.replace(/:+$/, '') + ':' : '')}</span>
                                    <span>${esc(slot.time)}</span>
                                </div>
                            `) : `<div class="text-gray-500 italic py-4">Timings will be updated soon.</div>`}
                        </div>
                    ` : ''}
                </div>

                <!-- Right Column - Map/Image -->
                <div class="flex flex-col items-center">
                    <div class="w-full aspect-video bg-amber-50/50 rounded-xl overflow-hidden flex items-center justify-center relative p-2">
                        <img src="${attr(mapImageUrl)}" alt="${attr(darshanName + ' Map')}" class="w-auto h-auto max-w-full max-h-full object-contain rounded-lg border-4 border-double border-amber-200 shadow-md hover:scale-105 transition-all duration-500" />
                        <div class="absolute top-2 right-2 pointer-events-none">
                            <span class="bg-white/90 px-2 py-0.5 rounded text-[10px] font-bold text-amber-900 shadow-sm border border-amber-200">Map</span>
                        </div>
                    </div>
                    <a href="${attr(googleMapHref)}" target="_blank" rel="noopener noreferrer" class="mt-4 text-orange-500 font-bold hover:underline">
                        View on Google Maps
                    </a>
                </div>
            </div>
        </section>

        <!-- Types of Darshan Section (Conditional) -->
        ${(temple.darshanOptions && temple.darshanOptions.length > 0) ? `
            <section id="Types of Darshan" class="scroll-mt-32">
                <h2 class="font-display text-2xl md:text-3xl font-bold text-orange-500 mb-8 flex items-center gap-3">
                    ${icon.star('w-8 h-8')}
                    Types of Darshan at ${esc(baseTempleName)}
                </h2>
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    ${mapJoin(temple.darshanOptions as Array<any>, (option) => `
                        <div class="bg-white p-6 rounded-xl border border-orange-100 shadow-sm hover:shadow-md transition-shadow">
                            <h3 class="font-bold text-xl text-gray-900 mb-3">${esc(option.title || option.name || '')}</h3>
                            <div class="text-gray-600 mb-4 whitespace-pre-line">${sanitizeRichTextSsr(option.description || '')}</div>
                            ${option.price ? `<div class="inline-block bg-orange-100/50 text-orange-700 px-3 py-1 rounded-full text-sm font-semibold">${esc(option.price)}</div>` : ''}
                        </div>
                    `)}
                </div>
                <div class="bg-gradient-to-r from-orange-50 via-amber-50 to-orange-50 p-6 md:p-8 rounded-2xl border border-orange-200/80 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mt-8">
                    <div class="flex items-start gap-4">
                        <div class="w-12 h-12 rounded-2xl bg-orange-500 text-white flex items-center justify-center flex-shrink-0 shadow-md">
                            ${icon.handHeart('w-6 h-6')}
                        </div>
                        <div>
                            <h3 class="font-display text-xl md:text-2xl font-bold text-gray-900 mb-1">Guided Darshan Support</h3>
                            <p class="text-gray-700 text-base md:text-lg leading-relaxed">Assistance with darshan planning and temple visit coordination for a seamless experience.</p>
                        </div>
                    </div>
                    ${button('Book Guided Support', { className: 'w-full md:w-auto px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white font-bold text-base rounded-xl transition-all shadow-md flex-shrink-0 h-auto whitespace-normal' })}
                </div>
            </section>
        ` : ''}

        <!-- Significance Section (Conditional) -->
        ${(temple.significance && (temple.significance.title || temple.significance.description || (temple.significance.points && temple.significance.points.length > 0))) ? `
            <section>
                <h2 class="font-display text-2xl md:text-3xl font-bold text-orange-500 mb-6 flex items-center gap-3">
                    <span class="text-3xl">✨</span>
                    ${esc(temple.significance.title || `Significance of ${temple.name}`)}
                </h2>
                <div class="space-y-4 text-lg text-gray-700 leading-relaxed">
                    ${temple.significance.description ? `<div class="whitespace-pre-line mb-2">${sanitizeRichTextSsr(temple.significance.description)}</div>` : ''}
                    ${temple.significance.points && temple.significance.points.length > 0 ? `
                        <ul class="list-disc pl-6 space-y-2">
                            ${mapJoin(temple.significance.points, p => `<li>${esc(p)}</li>`)}
                        </ul>
                    ` : ''}
                </div>
            </section>
        ` : ''}

        <!-- Live Darshan Section -->
        ${liveChannels.find(channel => slug?.includes(channel.slug)) ? `
            <section id="LiveDarshan" class="scroll-mt-32">
                <div class="bg-orange-50/50 p-8 rounded-2xl border border-orange-100 flex flex-col md:flex-row items-center justify-between gap-6">
                    <div class="space-y-2">
                        <h2 class="font-display text-2xl md:text-3xl font-bold text-orange-500 flex items-center gap-3">
                            ${icon.video('w-8 h-8')}
                            Watch Live Darshan
                        </h2>
                        <p class="text-lg text-gray-700">
                            Can't visit in person? Experience the divine presence from anywhere.
                        </p>
                    </div>
                    <a href="/live-darshan/${liveChannels.find(channel => slug?.includes(channel.slug))?.slug}">
                        ${button('Watch Now', { className: 'bg-orange-500 hover:bg-orange-600 text-white font-bold text-lg px-8 py-6 rounded-lg shadow-lg hover:shadow-xl transition-all h-auto' })}
                    </a>
                </div>
            </section>
        ` : ''}

        <!-- Why Devotees Trust Naman Darshan Section -->
        <section id="Why Us" class="scroll-mt-32">
            <h2 class="font-display text-2xl md:text-3xl font-bold text-orange-500 mb-8 flex items-center gap-3">
                ${icon.heart('w-8 h-8 fill-current')}
                ${esc(temple.whyUs?.title?.trim() || "Why Devotees Trust Naman Darshan?")}
            </h2>
            <ul class="space-y-4">
                ${mapJoin(
                    (temple.whyUs?.items && temple.whyUs.items.length > 0)
                        ? (temple.whyUs.items as Array<any>).map(item => item.title).filter((t: any) => Boolean(t && String(t).trim()))
                        : [
                            "Guided entry assistance",
                            "Experienced spiritual coordinators",
                            "Senior & special care help",
                            "Devotee-first service approach",
                            "Complete yatra coordination"
                        ],
                    item => `
                    <li class="flex items-center gap-4 text-lg font-bold text-gray-800">
                        ${icon.checkCircle('w-6 h-6 text-green-600 fill-green-100')}
                        ${esc(item)}
                    </li>
                `)}
            </ul>
        </section>

        <!-- What Naman Darshan Provides Section -->
        <section id="What Naman Darshan Provides" class="scroll-mt-32">
            <h2 class="font-display text-2xl md:text-3xl font-bold text-orange-500 mb-4 flex items-center gap-3">
                ${icon.handHeart('w-8 h-8')}
                ${esc(temple.services?.title?.trim() || "What Naman Darshan Provides")}
            </h2>
            ${temple.services?.description ? `<div class="text-lg text-gray-700 mb-8 w-full whitespace-pre-line">${sanitizeRichTextSsr(temple.services.description)}</div>` : ''}
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                ${mapJoin(
                    (temple.services?.items && temple.services.items.length > 0)
                        ? (temple.services.items as Array<any>)
                        : [
                            { title: "Personal Pickup Assistance", description: "Pickup from nearby temple points or pre-decided locations." },
                            { title: "Crowd Management", description: "Guidance through the optimal entry gates to reduce waiting time." },
                            { title: "Logistical Support", description: "Help with locker facilities for belongings where items are restricted." },
                            { title: "Senior-Friendly Care", description: "Priority support ensuring elders reach comfortably with minimal strain." },
                            { title: "Holistic Itinerary Guidance", description: "Assistance planning visits to nearby sacred sites and temples." },
                            { title: "Dedicated Darshan Assistance", description: "End-to-end coordination from arrival to successful darshan." }
                        ],
                    item => `
                    <div class="bg-orange-50/50 p-8 rounded-xl border border-orange-100/50">
                        <div class="mb-4">${icon.handHeart('w-8 h-8 text-orange-500')}</div>
                        <h3 class="font-bold text-lg text-gray-900 mb-2">${esc(item.title || '')}</h3>
                        <div class="text-gray-600 leading-relaxed text-sm whitespace-pre-line">${sanitizeRichTextSsr(item.description || item.desc || '')}</div>
                    </div>
                `)}
            </div>
        </section>

        <!-- Booking Process Section (Conditional) -->
        ${(temple.bookingProcess && temple.bookingProcess.length > 0) ? `
            <section id="BookingProcess" class="scroll-mt-32">
                <h2 class="font-display text-2xl md:text-3xl font-bold text-orange-500 mb-8 flex items-center gap-3">
                    ${icon.bookOpen('w-8 h-8')}
                    ${esc(temple.bookingProcessTitle || "How to Book")}
                </h2>
                <div class="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm">
                    <div class="space-y-8 relative before:absolute before:inset-0 before:ml-5 before:w-0.5 before:-translate-x-px before:h-full before:bg-gradient-to-b before:from-transparent before:via-orange-200 before:to-transparent">
                        ${mapJoin(temple.bookingProcess as Array<any>, (step, idx) => `
                            <div class="relative flex items-start gap-6 group">
                                <div class="flex-shrink-0 flex items-center justify-center w-10 h-10 rounded-full border-4 border-white bg-orange-100 group-hover:bg-orange-500 group-hover:text-white transition-colors z-10 shadow-sm font-bold text-orange-600 relative">
                                    ${idx + 1}
                                </div>
                                <div class="pt-1">
                                    <h3 class="font-bold text-xl text-gray-900 mb-2">${esc(step.step || '')}</h3>
                                    <div class="text-gray-600 whitespace-pre-line">${sanitizeRichTextSsr(step.description || '')}</div>
                                </div>
                            </div>
                        `)}
                    </div>
                </div>
            </section>
        ` : ''}

        <!-- Reviews Section -->
        <section id="Reviews" class="scroll-mt-32">
            <h2 class="font-display text-2xl md:text-3xl font-bold text-orange-500 mb-8 flex items-center gap-2">
                <span class="w-1.5 h-8 bg-orange-500 rounded-full"></span>
                ${esc(baseTempleName)} Pilgrim Reviews
            </h2>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                ${mapJoin(TESTIMONIALS_SAMPLE, (t) => `
                    <div class="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col">
                        <div class="flex items-center gap-1 text-yellow-400 mb-4">
                            ${icon.star('w-4 h-4 fill-current')}
                            ${icon.star('w-4 h-4 fill-current')}
                            ${icon.star('w-4 h-4 fill-current')}
                            ${icon.star('w-4 h-4 fill-current')}
                            ${icon.star('w-4 h-4 fill-current')}
                        </div>
                        <p class="text-gray-600 mb-6 italic flex-grow">"${esc(t.text)}"</p>
                        <div class="flex items-center gap-3">
                            <div class="w-10 h-10 rounded-full bg-gray-200 overflow-hidden">
                                <img src="${attr(t.image)}" alt="${attr(t.name + ' sharing their darshan experience at the temple')}" class="w-full h-full object-cover" />
                            </div>
                            <div>
                                <p class="font-bold text-sm text-gray-900">${esc(t.name)}</p>
                                <p class="text-xs text-gray-500">${esc(t.location)}</p>
                            </div>
                        </div>
                    </div>
                `)}
            </div>
        </section>

        <!-- Info & FAQs Section -->
        <section id="Info & FAQs" class="scroll-mt-32">
            <h2 class="font-display text-3xl font-bold text-gray-900 mb-8 flex items-center gap-2">
                <span class="w-1.5 h-8 bg-orange-500 rounded-full"></span>
                ${esc(baseTempleName)} Info & FAQs
            </h2>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div class="md:col-span-2">
                    ${(temple.faqs && (temple.faqs as Array<any>).length > 0) ? `
                        <div class="w-full space-y-4">
                            ${mapJoin(temple.faqs as Array<any>, (faq) => accordionItem(faq.question || '', faq.answer || '', { itemClass: 'border-b-0 mb-4 rounded-xl bg-gray-50 px-4', isRichAnswer: true }))}
                        </div>
                    ` : `<p class="text-muted-foreground">No FAQs available.</p>`}
                </div>
            </div>
        </section>

        <!-- Crowd Free Experience Section (Conditional) -->
        ${(temple.crowdFreeExperience && (temple.crowdFreeExperience.title || temple.crowdFreeExperience.description)) ? `
            <section id="CrowdFreeExperience" class="scroll-mt-32 mb-12">
                <div class="bg-orange-50/50 p-8 rounded-2xl border border-orange-100">
                    ${temple.crowdFreeExperience.title ? `<h2 class="font-display text-2xl md:text-3xl font-bold text-gray-900 mb-4">${esc(temple.crowdFreeExperience.title)}</h2>` : ''}
                    ${temple.crowdFreeExperience.description ? `<p class="text-lg text-gray-700 leading-relaxed">${esc(temple.crowdFreeExperience.description)}</p>` : ''}
                </div>
            </section>
        ` : ''}
    </main>
    ${renderFooter()}
</div>`;

  return {
    head: {
      title: pageTitle,
      description: seoDescription,
      keywords,
      canonical,
      image: imageUrl,
      page: {
        pageType: 'darshanAssistance',
        title: darshanName,
        service: { name: darshanName, description: seoDescription },
        faqsVisible: Boolean(temple.faqs && (temple.faqs as Array<unknown>).length),
        faqs: temple.faqs as Array<{ question: string; answer: string }> | undefined,
      },
    },
    body,
    bootstrap: `window.__INITIAL_TEMPLE_DATA__ = ${jsonForScript(temple)};`,
    debug: { slug, source: temple.id ? 'api_or_fallback' : 'fallback' },
  };
};
