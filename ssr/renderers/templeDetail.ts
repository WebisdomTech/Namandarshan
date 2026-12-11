// SSR for /temples/:slug.
//
// Source of truth: src/pages/Temples/TempleDetails.tsx
// API: GET /api/temples/:slug, plus GET /api/darshan/:mappedSlug — the component
// makes that second call to decide whether the "View Detailed Darshan Timing"
// control is a link or a disabled button, so the server has to resolve it too or
// the link sets would differ.
//
// BOOKING_GLOBALLY_DISABLED is true in the component, so every booking CTA and
// both modals are absent from the rendered output.

import { attr, esc, mapJoin, sanitizeRichTextSsr, stripHtmlToText } from '../html.js';
import { icon } from '../icons.js';
import { button } from '../ui.js';
import { renderShareGuide } from '../components/shareGuide.js';

const isHtml = (content?: string) => Boolean(content && /<[a-z][\s\S]*>/i.test(content));
import { renderFooter, renderHeader } from '../shell.js';
import { fetchApi, fetchApiDetailed, unwrap } from '../data.js';
import { withDarshanBookingForm } from '../../src/utils/darshanBooking.js';
import { accordionItem } from './shared.js';
import type { RenderResult } from '../types.js';

/** Copied from TempleDetails.tsx — maps a temple slug to its darshan page slug. */
const TEMPLE_TO_DARSHAN_SLUG_MAP: Record<string, string> = {
  'badrinath-temple': 'badrinath-temple-darshan-vipdarshan',
  'mahakaleshwar-jyotirlinga-temple': 'mahakaleshwar-jyotirlinga-ujjain-vipdarshan',
  'dwarkadhish-temple': 'dwarkadhish-darshan-vipdarshan',
  'swaminarayan-akshardham-mandir-temple': 'swaminarayan-akshardham-vipdarshan',
  'shree-somnath-jyotirling-temple': 'somnath-jyotirlinga-darshan-vipdarshan',
  'jagannath-temple': 'jagannath-puri-temple-darshan-vipdarshan',
  'kalighat-kali-temple': 'kalighat-kali-temple-darshan-vipdarshan',
  'kedarnath-temple': 'kedarnath-dham-vipdarshan',
  'banke-bihari-temple': 'banke-bihari-temple-vrindavan-vipdarshan',
  'vaishno-devi-temple': 'mata-vaishno-devi-vipdarshan',
  'the-kamakhya-temple': 'kamakhya-temple-vipdarshan',
  'sai-baba-mandir-temple': 'shirdi-sai-baba-temple-vipdarshan',
  'meenakshi-temple': 'meenakshi-amman-darshan-vipdarshan',
  'siddhivinayak-temple': 'shri-siddhivinayak-ganapati-temple-vipdarshan',
  'omkareshwar-temple': 'omkareshwar-jyotirlinga-darshan-vipdarshan',
  'sabarimala-temple': 'sabarimala-sastha-temple-pathanamthitta-vipdarshan',
  'trinetra-ganesh-temple': 'trinetra-ganesha-temple-vipdarshan',
  'iskcon-temple': 'iskcon-temple-bangalore-vipdarshan',
  'bhimashankar-jyotirlinga-temple': 'bhimashankar-temple-vipdarshan',
  'dakshineswar-kali-temple': 'dakshineswar-kali-temple-darshan-vipdarshan',
  'sri-lakshmi-narasimha-swamy-temple': 'sri-lakshmi-narasimha-swamy-devasthanam-vipdarshan',
  'salasar-dham-temple': 'salasar-dham-mandir-vipdarshan',
  'besakih-great-temple-the-mother-temple-of-bali-temple': 'besakih-great-temple-vipdarshan',
  'brihadeswara-temple-the-great-living-chola-marvel-temple': 'brihadeswara-temple-vipdarshan',
  'khatu-shyam-ji-temple-rajasthan-complete-guide-for-devotees-temple': 'khatu-shyam-ji-temple-vipdarshan',
  'sri-peddamma-thalli-temple': 'divine-darshan-at-sri-peddamma-thalli-temple-vipdarshan',
  'chilkur-balaji-temple-visa-balaji-temple': 'chilkur-balaji-temple-visa-balaji-vipdarshan',
  'nathdwara-shrinathji-temple': 'divine-darshan-at-nathdwara-shrinathji-temple-vipdarshan',
  'shree-krishna-janmabhoomi-temple': 'divine-darshan-at-shree-krishna-janmabhoomi-vipdarshan',
  'trimbakeshwar-jyotirlinga-temple': 'trimbakeshwar-jyotirlinga-vipdarshan',
  'ram-janmabhoomi-temple': 'ram-mandir-darshan-vipdarshan',
  'the-golden-temple': 'golden-temple-amritsar-vipdarshan',
  'sri-sita-ramachandraswamy-temple': 'sri-sita-ramachandraswamy-temple-vipdarshan',
  'sita-ramachandraswamy-temple-telangana-temple': 'sri-sita-ramachandraswamy-temple-vipdarshan',
  'vontimitta-ram-mandir-a-sacred-abode-of-lord-rama-in-andhra-pradesh-temple':
    'vontimitta-kodandarama-swamy-temple-vipdarshan',
  'vontimitta-ram-mandir': 'vontimitta-kodandarama-swamy-temple-vipdarshan',
  'sri-male-mahadeshwara-swamy-temple': 'male-mahadeshwara-hills-vipdarshan',
  'male-mahadeshwara-hills-temple': 'male-mahadeshwara-hills-vipdarshan',
  'naina-devi-temple': 'shri-naina-devi-temple-vipdarshan',
  'sri-venkateswara-swami-temple': 'tirupati-balaji-temple-vipdarshan',
};

const getNormalizedRoute = (url?: string): string => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) {
    try {
      const parsed = new URL(url);
      return parsed.pathname + parsed.search + parsed.hash;
    } catch {
      const match = url.match(/^https?:\/\/[^/]+(\/.*)/);
      if (match && match[1]) return match[1];
    }
  }
  return url;
};

const infoBlock = (
  svg: string,
  label: string,
  value: string,
  headingTag: 'p' | 'h2' | 'h3' = 'p'
): string =>
  `<div class="flex items-start gap-4 p-3 rounded-lg bg-orange-50 dark:bg-orange-950/20">
                    ${svg}
                    <div>
                      <${headingTag} class="font-semibold">${esc(label)}</${headingTag}>
                      <p class="text-sm text-muted-foreground">
                        ${esc(value)}
                      </p>
                    </div>
                  </div>`;

/** Renders newline-separated copy the way the component does: one <p> per non-blank line. */
const linesToParagraphs = (text: string): string =>
  (text || '')
    .split('\n')
    .filter((line) => line.trim())
    .map((line) => `<p>${esc(line)}</p>`)
    .join('');

export const renderTempleDetail = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | { status: 404 } | null> => {
  const slug = pathname.split('/')[2]?.replace(/\/+$/, '');
  if (!slug) return null;

  const raw = await fetchApiDetailed<any>(`/api/temples/${encodeURIComponent(slug)}`);
  if (raw.status === 404 || (raw.data && raw.data.message?.toLowerCase().includes('not found'))) {
    return { status: 404 };
  }

  const temple = unwrap<any>(raw.data);
  if (!temple || !temple.name) return null;

  const mappedSlug = temple.slug ? TEMPLE_TO_DARSHAN_SLUG_MAP[temple.slug] || temple.slug : slug;
  const ctaUrl = temple.darshan_cta_url ? getNormalizedRoute(temple.darshan_cta_url) : '';
  const baseRoute = ctaUrl || `/darshan/${mappedSlug}`;
  const [routeWithoutHash, hashPart] = baseRoute.split('#');
  const targetSection = hashPart || 'Timings';
  const cleanBookingRoute = routeWithoutHash.includes('?')
    ? `${routeWithoutHash}&tab=${targetSection}`
    : `${routeWithoutHash}?tab=${targetSection}`;

  // Mirrors the component's darshan-page existence probe.
  let hasDarshanPage = true;
  const darshanMatch = baseRoute.match(/^\/darshan\/([^?#]+)/);
  if (darshanMatch) {
    const darshanData = unwrap<any>(await fetchApi(`/api/darshan/${darshanMatch[1]}`));
    hasDarshanPage = !!(darshanData && !darshanData.message && darshanData.name);
  }

  // National / Domestic Contextual CTA resolution
  const isInternational = Boolean(temple.seoKeywords && String(temple.seoKeywords).toLowerCase().includes('international'));
  const ctaTitle = temple.ctaTitle ? String(temple.ctaTitle).trim() : '';
  const ctaText = temple.ctaText ? String(temple.ctaText).trim() : '';
  const ctaDescription = temple.ctaDescription ? String(temple.ctaDescription).trim() : '';
  const rawContextualCtaLink = temple.ctaLink ? String(temple.ctaLink).trim() : (temple.darshan_cta_url ? String(temple.darshan_cta_url).trim() : '');
  const normalizedContextualCtaLink = getNormalizedRoute(rawContextualCtaLink);
  const contextualCtaRoute = withDarshanBookingForm(
    normalizedContextualCtaLink || `/darshan/${mappedSlug}`
  );

  const isSafeCtaUrl = (url: string) => {
    if (!url) return false;
    const trimmed = url.trim().toLowerCase();
    return !trimmed.startsWith('javascript:') && !trimmed.startsWith('data:') && !trimmed.startsWith('vbscript:');
  };

  const hasConfiguredCta = !isInternational && (ctaTitle.length > 0 || ctaText.length > 0) && isSafeCtaUrl(contextualCtaRoute);

  const apiCalls = darshanMatch ? 2 : 1;

  const title = temple.seoTitle || `${temple.name} | Namandarshan`;
  const description =
    temple.seoDescription ||
    `Complete guide to ${temple.name}, ${temple.location}. Timings, History, and Online Darshan Booking.`;
  const keywords = Array.isArray(temple.seoKeywords)
    ? temple.seoKeywords.join(', ')
    : temple.seoKeywords || [temple.name, 'Temple Darshan', 'Online Booking', temple.location].join(', ');

  const body = `<div class="min-h-screen flex flex-col bg-background">
      ${renderHeader(pathname, search)}
      <div class="relative h-[60vh] w-full mt-40 md:mt-44 lg:mt-48">
        <img src="${attr(temple.image)}" alt="${attr(temple.name)}" class="w-full h-full object-cover" />
        <div class="absolute inset-0 bg-black/40 flex items-center justify-center">
          <div class="text-center text-white p-4 animate-fade-up">
            <div class="flex items-center justify-center gap-2 mb-4 text-sm md:text-base bg-white/20 backdrop-blur-sm w-fit mx-auto px-4 py-1 rounded-full border border-white/30">
              ${icon.mapPin('w-4 h-4')}
              ${esc(temple.location)}
            </div>
            <h1 class="font-display text-5xl md:text-7xl font-bold mb-4 drop-shadow-lg">
              ${esc(temple.name)}
            </h1>
            <h2 class="font-display text-xl md:text-2xl italic opacity-90">
              Complete Guide to ${esc(temple.name)}${temple.location ? `, ${esc(temple.location)}` : ''}
            </h2>
          </div>
        </div>
      </div>
      <div class="bg-muted py-4 border-b">
        <div class="container mx-auto px-4">
          <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div class="flex items-center gap-2 text-sm text-muted-foreground">
              <a class="hover:text-primary transition-colors" href="/">
                Home
              </a>
              ${icon.chevronRight('w-4 h-4')}
              <a class="hover:text-primary transition-colors" href="/temples">
                Temples
              </a>
              ${icon.chevronRight('w-4 h-4')}
              <span class="text-foreground font-medium">
                ${esc(temple.name)}
              </span>
            </div>
            ${renderShareGuide()}
          </div>
        </div>
      </div>
      <main class="flex-grow container mx-auto px-4 py-12">
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div class="lg:col-span-2 space-y-8">
            <div class="prose prose-lg max-w-none">
              <h2 class="font-display text-3xl font-bold text-primary mb-6">
                About ${esc(temple.name)}${temple.location ? `, ${esc(temple.location)}` : ''}
              </h2>
              <div class="text-lg leading-relaxed text-muted-foreground mb-6 whitespace-pre-line">
                ${sanitizeRichTextSsr(temple.description)}
              </div>
              ${
                temple.historyArchitectureDesc
                  ? `<div class="mt-12 bg-orange-50/50 p-6 rounded-2xl border border-orange-100">
                  <h2 class="font-display text-3xl font-bold text-center mb-8 text-orange-600 italic">
                    Story of ${esc(temple.name)}
                  </h2>
                  <div class="clearfix">
                    ${
                      temple.historyArchitectureImage && temple.historyArchitectureImage.trim() !== ''
                        ? `<div class="md:float-right md:w-1/3 w-full md:ml-8 mb-6">
                          <img src="${attr(temple.historyArchitectureImage)}" alt="Historical Architecture" class="w-full h-auto rounded-xl shadow-lg hover:scale-105 transition-transform duration-500" />
                        </div>`
                        : ''
                    }
                    <div class="text-lg leading-relaxed text-muted-foreground whitespace-pre-line">
                      ${sanitizeRichTextSsr(temple.historyArchitectureDesc)}
                    </div>
                  </div>
                </div>`
                  : ''
              }
              ${
                temple.religiousSignificanceDesc
                  ? `<div class="mt-12 bg-blue-50/50 p-6 rounded-2xl border border-blue-100">
                  <h2 class="font-display text-3xl font-bold text-center mb-8 text-orange-600 italic">
                    What Makes ${esc(temple.name)} Sacred for Devotees
                  </h2>
                  <div class="clearfix">
                    ${
                      temple.religiousSignificanceImage && temple.religiousSignificanceImage.trim() !== ''
                        ? `<div class="md:float-right md:w-1/3 w-full md:ml-8 mb-6">
                          <img src="${attr(temple.religiousSignificanceImage)}" alt="${attr(`What Makes ${temple.name} Sacred for Devotees`)}" class="w-full h-auto rounded-xl shadow-lg hover:scale-105 transition-transform duration-500" />
                        </div>`
                        : ''
                    }
                    <div class="text-lg leading-relaxed text-muted-foreground whitespace-pre-line">
                      ${sanitizeRichTextSsr(temple.religiousSignificanceDesc)}
                    </div>
                  </div>
                </div>`
                  : ''
              }
              ${
                temple.festivalCelebrationsDesc
                  ? `<div class="mt-12 bg-green-50/50 p-6 rounded-2xl border border-green-100">
                  <h2 class="font-display text-3xl font-bold text-center mb-8 text-orange-600 italic">
                    Annual Festivals & Rituals at ${esc(temple.name)}${temple.location ? `, ${esc(temple.location)}` : ''}
                  </h2>
                  <div class="flex flex-col md:flex-row-reverse gap-8 items-start">
                    <div class="flex-1 text-lg leading-relaxed text-muted-foreground space-y-6">
                      ${
                        isHtml(temple.festivalCelebrationsDesc)
                          ? sanitizeRichTextSsr(temple.festivalCelebrationsDesc)
                          : String(temple.festivalCelebrationsDesc)
                              .split('\n')
                              .map((line: string) => {
                                const parts = line.split(':');
                                if (parts.length > 1) {
                                  const festivalName = parts[0].trim();
                                  const festivalDesc = parts.slice(1).join(':').trim();
                                  return `<div class="mb-4">
                                        <h3 class="text-xl font-bold text-black mb-2">
                                          ${esc(festivalName)} Celebrations at the Temple
                                        </h3>
                                        <p>${esc(festivalDesc)}</p>
                                      </div>`;
                                }
                                return `<p class="mb-2">${esc(line)}</p>`;
                              })
                              .join('')
                      }
                    </div>
                    ${
                      temple.festivalCelebrationsImage
                        ? `<div class="md:w-1/3 w-full shrink-0">
                        <img src="${attr(temple.festivalCelebrationsImage)}" alt="${attr(`Festivals Celebrated at ${temple.name}`)}" class="w-full h-auto rounded-xl shadow-lg hover:scale-105 transition-transform duration-500" />
                      </div>`
                        : ''
                    }
                  </div>
                </div>`
                  : ''
              }
              ${
                temple.surroundingsDesc
                  ? `<div class="mt-12 mb-12">
                  <h2 class="font-display text-3xl font-bold text-left mb-8 text-orange-600 italic">
                    Sacred Places to Visit Near ${esc(temple.name)}
                  </h2>
                  <div class="space-y-6">
                    ${
                      isHtml(temple.surroundingsDesc)
                        ? `<div class="text-lg text-muted-foreground whitespace-pre-line">${sanitizeRichTextSsr(temple.surroundingsDesc)}</div>`
                        : String(temple.surroundingsDesc)
                            .split('\n')
                            .map((line: string) => {
                              const parts = line.split(':');
                              if (parts.length > 1) {
                                const heading = parts[0];
                                const content = parts.slice(1).join(':');
                                return `<p class="text-lg text-muted-foreground">
                                    <span class="font-bold text-gray-900">
                                      ${esc(heading)} :
                                    </span>${esc(content)}
                                  </p>`;
                              }
                              return `<p class="text-lg text-muted-foreground">
                                  ${esc(line)}
                                </p>`;
                            })
                            .join('')
                    }
                  </div>
                </div>`
                  : ''
              }
              ${
                hasConfiguredCta
                  ? `<div class="mt-12 mb-12 p-6 md:p-8 rounded-2xl border border-orange-200/70 bg-gradient-to-br from-orange-50/70 via-amber-50/40 to-white shadow-sm">
                  ${
                    ctaTitle
                      ? `<h3 class="font-display text-2xl md:text-3xl font-bold text-gray-900 mb-3 tracking-tight">${esc(ctaTitle)}</h3>`
                      : ''
                  }
                  ${
                    ctaDescription
                      ? `<p class="text-muted-foreground text-base md:text-lg leading-relaxed mb-6 max-w-2xl">${esc(ctaDescription)}</p>`
                      : ''
                  }
                  <div>
                    <a href="${attr(contextualCtaRoute)}"${contextualCtaRoute.startsWith('http') ? ' target="_blank" rel="noopener noreferrer"' : ''}>
                      ${button(`<span>${esc(ctaText || ctaTitle || 'Plan Darshan')}</span>${icon.arrowRight('w-4 h-4 transition-transform group-hover:translate-x-1')}`, {
                        size: 'lg',
                        className:
                          'bg-orange-600 hover:bg-orange-700 text-white rounded-xl px-6 py-3.5 font-semibold shadow-md inline-flex items-center gap-2 group transition-all',
                      })}
                    </a>
                  </div>
                </div>`
                  : ''
              }
              ${
                temple.faqs && temple.faqs.length > 0
                  ? `<div class="mt-12 mb-12">
                  <div class="flex items-center gap-4 mb-8">
                    <div class="w-1.5 h-10 bg-orange-500 rounded-full"></div>
                    <h2 class="font-display text-3xl font-bold uppercase text-gray-900">
                      Common Questions About Visiting ${esc(temple.name)}
                    </h2>
                  </div>
                  <div data-orientation="vertical" class="w-full">
                    ${mapJoin(temple.faqs, (faq: any, index: number) =>
                      accordionItem(`${index + 1}. ${faq.question}`, faq.answer, {
                        itemClass: 'border-b-0 mb-4 rounded-lg bg-blue-50/50 px-4',
                        triggerClass:
                          'text-left font-semibold text-blue-600 hover:text-blue-700 hover:no-underline',
                        contentClass: 'text-muted-foreground text-base leading-relaxed pb-4',
                        isRichAnswer: true,
                      })
                    )}
                  </div>
                </div>`
                  : ''
              }
            </div>
          </div>
          <div class="space-y-6">
            <div class="bg-card border rounded-xl p-6 shadow-sm sticky top-36">
              <div class="flex justify-between items-start gap-4 mb-6">
                <h2 class="font-display text-2xl font-bold">
                  Visitor Information
                </h2>
              </div>
              ${
                temple.liveDarshanUrl
                  ? `<a href="${attr(temple.liveDarshanUrl)}" target="_blank" rel="noopener noreferrer" class="block w-full mb-6">
                  ${button('OFFICIAL LIVE DARSHAN PORTAL - Watch Live', {
                    size: 'lg',
                    variant: 'outline',
                    className:
                      'w-full text-lg font-bold shadow-lg hover:shadow-xl transition-all border-red-500 text-red-500 hover:bg-red-50 hover:text-red-600 animate-pulse',
                  })}
                </a>`
                  : ''
              }
              <div class="space-y-4 mb-8">
                ${temple.entryFee ? `<div class="flex items-start gap-4 p-3 rounded-lg bg-orange-50 dark:bg-orange-950/20">
                    <div class="w-5 h-5 mt-1 text-primary font-bold text-center">
                      ₹
                    </div>
                    <div>
                      <h3 class="font-semibold">Entry Fee</h3>
                      <p class="text-sm text-muted-foreground">
                        ${esc(temple.entryFee)}
                      </p>
                    </div>
                  </div>` : ''}
                ${
                  (temple.darshanSchedule && temple.darshanSchedule.length > 0) || temple.darshanTimings
                    ? `<div class="flex items-start gap-4 p-3 rounded-lg bg-orange-50 dark:bg-orange-950/20">
                      ${icon.clock('w-5 h-5 text-primary mt-1')}
                      <div class="w-full">
                        <h3 class="font-semibold mb-1">Darshan Timing</h3>
                        ${
                          temple.darshanSchedule && temple.darshanSchedule.length > 0
                            ? `<div class="space-y-3 mt-1">
                            ${mapJoin(
                              temple.darshanSchedule,
                              (slot: any) => `<div class="text-sm">
                                  <span class="font-medium text-gray-900 block">
                                    ${esc(slot.label)}
                                  </span>
                                  <span class="text-muted-foreground">
                                    ${esc(slot.time)}
                                  </span>
                                </div>`
                            )}
                          </div>`
                            : `<div class="text-sm text-muted-foreground space-y-1">
                            ${linesToParagraphs(temple.darshanTimings)}
                          </div>`
                        }
                      </div>
                    </div>`
                    : ''
                }
                <div class="mt-4">
                  ${
                    hasDarshanPage
                      ? `<a class="block w-full" href="${attr(cleanBookingRoute)}">
                      ${button('View Detailed Darshan Timing', {
                        size: 'lg',
                        className:
                          'w-full bg-orange-600 text-white rounded-3xl py-4 font-semibold shadow-xl hover:bg-orange-700 transition-all',
                      })}
                    </a>`
                      : `<button class="${attr(
                          [
                            'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium ring-offset-background transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 bg-primary text-primary-foreground hover:bg-primary/90 shadow-md hover:shadow-lg h-12 rounded-xl px-8 text-base w-full bg-gray-300 text-gray-500 rounded-3xl py-4 font-semibold cursor-not-allowed border border-gray-200',
                          ].join(' ')
                        )}" disabled>View Detailed Darshan Timing</button>`
                  }
                </div>
                ${temple.address ? infoBlock(icon.mapPin('w-5 h-5 text-primary mt-1'), 'Address', temple.address, 'h2') : ''}
                ${
                  temple.notableEvents
                    ? isHtml(temple.notableEvents)
                      ? `<div class="flex items-start gap-4 p-3 rounded-lg bg-orange-50 dark:bg-orange-950/20">
                    ${icon.calendar('w-5 h-5 text-primary mt-1')}
                    <div>
                      <h2 class="font-semibold">Notable Events</h2>
                      <div class="text-sm text-muted-foreground">
                        ${sanitizeRichTextSsr(temple.notableEvents)}
                      </div>
                    </div>
                  </div>`
                      : infoBlock(icon.calendar('w-5 h-5 text-primary mt-1'), 'Notable Events', temple.notableEvents, 'h2')
                    : ''
                }
                ${
                  temple.connectivity
                    ? `<div class="flex items-start gap-4 p-3 rounded-lg bg-orange-50 dark:bg-orange-950/20">
                    ${icon.mapPin('w-5 h-5 text-primary mt-1')}
                    <div class="w-full">
                      <h2 class="font-semibold mb-1">How to Reach the Temple</h2>
                      <div class="text-sm text-muted-foreground space-y-2">
                        ${
                          isHtml(temple.connectivity)
                            ? sanitizeRichTextSsr(temple.connectivity)
                            : linesToParagraphs(temple.connectivity)
                        }
                      </div>
                    </div>
                  </div>`
                    : ''
                }
              </div>
            </div>
          </div>
        </div>
      </main>
      ${renderFooter()}
    </div>`;

  return {
    head: {
      title,
      description,
      keywords,
      canonical,
      image: temple.image,
      page: {
        pageType: 'templeGuide',
        title: temple.name,
        faqsVisible: Boolean(temple.faqs && temple.faqs.length),
        faqs: temple.faqs,
      },
    },
    body,
    debug: { apiCalls, hasDarshanPage: String(hasDarshanPage) },
  };
};
