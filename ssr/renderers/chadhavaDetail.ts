// SSR for /chadhava/:slug.
//
// Source of truth: src/pages/Chadhava/ChadhavaDetails.tsx
// API: GET /api/chadhava/:slug (the page) and GET /api/chadhava (the "Other Sacred
// Offerings" strip, which the component also fetches).
//
// This replaces the earlier hand-written single-slug Chadhava block in
// middleware.ts, which described a different layout to the one the component
// actually renders. It works for every chadhava slug rather than one.

import { attr, esc, jsonForScript, mapJoin } from '../html.js';
import { icon } from '../icons.js';
import { button, cn } from '../ui.js';
import { renderShareGuide } from '../components/shareGuide.js';
import { renderFooter, renderHeader } from '../shell.js';
import { asArray, fetchApiDetailed, fetchApi, unwrap } from '../data.js';
import { accordionItem } from './shared.js';
import type { RenderResult } from '../types.js';

interface Offering {
  id: string | number;
  slug?: string;
  name: string;
  description?: string;
  longDescription?: string;
  image?: string;
  tag?: string;
  templeName?: string;
  features?: string[];
  significance?: Array<{ title: string; description: string }>;
  reviews?: Array<{ name: string; location: string; rating: number | string; comment: string }>;
  faqs?: Array<{ question: string; answer: string }>;
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string | string[];
  structuredData?: unknown;
}

const DISCLAIMER_SECTIONS: Array<[string, string]> = [
  [
    '1. Independent Representative Service',
    'Namandarshan is an independent, private platform that facilitates spiritual services for devotees. We are not a temple trust, nor are we affiliated with, endorsed by, or acting as official representatives of any temple administration or board.',
  ],
  [
    '2. Facilitation and Service Fees',
    "Our Chadhava service acts strictly as a proxy, where our representatives make the offering at the temple on your behalf. The payment collected on Namandarshan includes the actual cost of the offering items (such as flowers, sweets, or garments) as well as our platform's facilitation and logistical fees.",
  ],
  [
    '3. Tax Exemptions and Receipts',
    'Payments made for the Chadhava service through Namandarshan are for proxy facilitation and are not direct charitable donations to the temple trust. Therefore, these payments do not qualify for tax exemptions (such as Section 80G) unless explicitly stated otherwise with an official temple receipt.',
  ],
  [
    '4. Proof of Offering',
    "While we execute every Chadhava with the utmost devotion and sincerity, temple rules often prohibit photography or videography inside the sanctum sanctorum. Consequently, Namandarshan may not always be able to provide digital media (photos/videos) as proof of the offering. We will provide updates based on our representative's confirmation of completion.",
  ],
  [
    '5. Sourcing of Chadhava Items',
    'The items offered on your behalf are procured from local vendors surrounding the temple premises. Namandarshan ensures the items meet the standard requirements for temple offerings but does not manufacture these items.',
  ],
  [
    '6. Temple Timings and Restrictions',
    'Chadhava executions are subject to temple operating hours, sudden administrative closures, VIP movements, or heavy crowds. In the event that an offering cannot be made on the exact requested date, Namandarshan will ensure it is completed on the next available auspicious day.',
  ],
];

const trustItem = (svg: string, label: string): string =>
  `<div class="flex flex-col items-center gap-2">
                                    ${svg}
                                    <span class="text-xs md:text-sm font-bold text-gray-600">${esc(label)}</span>
                                </div>`;

export const renderChadhavaDetail = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | { status: 404 } | null> => {
  const rawSegment = pathname.split('/')[2]?.replace(/\/+$/, '');
  if (!rawSegment) return null;
  const slug = decodeURIComponent(rawSegment);

  const [detailRaw, allRaw] = await Promise.all([
    fetchApiDetailed(`/api/chadhava/${encodeURIComponent(slug)}`),
    fetchApi('/api/chadhava'),
  ]);

  if (detailRaw.status === 404) return { status: 404 };

  const offering = unwrap<Offering>(detailRaw.data);
  if (!offering || !offering.name) return null;
  const allOfferings = asArray<Offering>(allRaw).filter((o) => o.id !== offering.id);

  const title = offering.seoTitle || `${offering.name} - ${offering.templeName}`;
  const description =
    offering.seoDescription ||
    `Offer ${offering.name} at ${offering.templeName}. ${offering.description || ''}`;
  const keywords = Array.isArray(offering.seoKeywords)
    ? offering.seoKeywords.join(', ')
    : offering.seoKeywords ||
      ['Chadhava', 'Temple Offering', 'Online Donation', 'Hindu Rituals', offering.name, offering.templeName]
        .filter(Boolean)
        .join(', ');

  const body = `<div class="min-h-screen flex flex-col bg-background">
    ${renderHeader(pathname, search)}
            <div class="flex-grow container mx-auto px-4 md:px-8 py-8 mt-32 md:mt-44 lg:mt-48">
                <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                    <div class="flex items-center gap-2 text-sm text-muted-foreground">
                        <a class="hover:text-orange-600 transition-colors" href="/">Home</a>
                        ${icon.chevronRight('w-4 h-4')}
                        <a class="hover:text-orange-600 transition-colors" href="/chadhava">Chadhava</a>
                        ${icon.chevronRight('w-4 h-4')}
                        <span class="text-[#1a365d] font-medium">${esc(offering.name)}</span>
                    </div>
                    ${renderShareGuide()}
                </div>
                <div class="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 mb-16">
                    <div class="space-y-8 animate-fade-in">
                        <div class="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white aspect-[4/3]">
                            <img src="${attr(offering.image)}" alt="${attr(offering.name)}" class="w-full h-full object-cover" />
                            <div class="absolute top-4 right-4 bg-orange-500 text-white px-4 py-2 rounded-full text-sm font-bold shadow-lg">
                                ${esc(offering.tag)}
                            </div>
                        </div>
                        <div>
                            <p class="text-xl text-muted-foreground leading-relaxed whitespace-pre-line mt-8">
                                ${esc(offering.longDescription || offering.description)}
                            </p>
                        </div>
                    </div>
                    <div class="space-y-8 animate-slide-up">
                        <div>
                            <h1 class="font-display text-4xl md:text-5xl font-bold text-[#1a365d] leading-tight mb-6">
                                Book ${esc(offering.name)} at ${esc(offering.templeName)}
                            </h1>
                        </div>
                        ${
                          offering.features
                            ? `<div class="space-y-4">
                                <h2 class="font-display text-xl font-bold text-gray-900">What This Seva Includes</h2>
                                <div class="border border-dashed border-gray-300 rounded-xl p-6">
                                    <div class="space-y-4">
                                        ${mapJoin(
                                          offering.features,
                                          (feature) => `<div class="flex items-center gap-3">
                                                <div class="bg-[#22C55E] rounded-full p-1 flex-shrink-0">
                                                    ${icon.check('w-3 h-3 text-white stroke-[3]')}
                                                </div>
                                                <span class="text-gray-700 font-medium text-base">${esc(feature)}</span>
                                            </div>`
                                        )}
                                    </div>
                                </div>
                            </div>`
                            : ''
                        }
                        <div class="mt-8">
                            <div class="flex flex-col items-start gap-6">
                                ${button(`Book Seva Now ${icon.sparkles('ml-2 w-5 h-5')}`, {
                                  size: 'lg',
                                  className:
                                    'bg-[#FF7F50] hover:bg-[#FF6347] text-white rounded-full px-10 py-7 text-lg font-bold shadow-lg hover:shadow-orange-200',
                                })}
                            </div>
                        </div>
                        ${
                          offering.significance
                            ? `<div class="bg-[#FFF5F1] border-l-4 border-[#EA580C] rounded-r-xl p-6 mt-8">
                                <div class="flex items-center gap-2 mb-4">
                                    <span class="text-[#EA580C] font-bold text-2xl">ॐ</span>
                                    <h2 class="font-display text-xl font-bold text-[#9A3412]">
                                        Spiritual Significance of ${esc(offering.name)}
                                    </h2>
                                </div>
                                <div class="space-y-4">
                                    ${mapJoin(
                                      offering.significance,
                                      (item) => `<div>
                                            <p class="text-gray-700 leading-relaxed text-sm">
                                                <span class="font-bold text-gray-900">${esc(item.title)}:</span> ${esc(item.description)}
                                            </p>
                                        </div>`
                                    )}
                                </div>
                            </div>`
                            : ''
                        }
                        <div class="border border-dashed border-gray-200 rounded-xl p-6 mt-8">
                            <div class="grid grid-cols-3 gap-4 text-center">
                                ${trustItem(icon.userCheck('w-8 h-8 text-orange-500'), 'Verified Pandits')}
                                ${trustItem(icon.video('w-8 h-8 text-orange-500'), 'Live Sankalp Proof')}
                                ${trustItem(icon.shieldCheck('w-8 h-8 text-orange-500'), '100% Authentic')}
                            </div>
                        </div>
                    </div>
                </div>
<div class="border border-dashed border-gray-300 rounded-xl p-6 md:p-8 bg-gray-50 mt-8">
    <h2 class="font-display text-xl font-bold text-gray-900 mb-4">
        ${esc(offering.name)} – Service Disclaimer
    </h2>
    <div class="space-y-4">
        ${mapJoin(
          DISCLAIMER_SECTIONS,
          ([heading, text]) => `<div>
            <h3 class="font-bold text-gray-900 text-sm mb-1">${esc(heading)}</h3>
            <p class="text-gray-600 text-sm leading-relaxed">
                ${esc(text)}
            </p>
        </div>`
        )}
    </div>
</div>
                ${
                  offering.reviews && offering.reviews.length > 0
                    ? `<div class="mt-24 pt-16 border-t border-gray-100">
                        <h2 class="font-display text-3xl font-bold text-center text-gray-900 mb-12">Devotee Experiences</h2>
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                            ${mapJoin(
                              offering.reviews,
                              (review) => `<div class="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                                    <div class="flex items-center justify-between mb-4">
                                        <div>
                                            <h4 class="font-bold text-gray-900">${esc(review.name)}</h4>
                                            <p class="text-sm text-gray-500">${esc(review.location)}</p>
                                        </div>
                                        <div class="flex items-center gap-1 bg-green-50 px-2 py-1 rounded">
                                            <span class="text-green-700 font-bold text-sm">${esc(review.rating)}</span>
                                            ${icon.star('w-3 h-3 text-green-700 fill-current')}
                                        </div>
                                    </div>
                                    <p class="text-gray-700 italic">"${esc(review.comment)}"</p>
                                </div>`
                            )}
                        </div>
                    </div>`
                    : ''
                }
                ${
                  offering.faqs && offering.faqs.length > 0
                    ? `<div class="mt-24 pt-16 border-t border-gray-100 max-w-3xl mx-auto">
                        <h2 class="font-display text-3xl font-bold text-center text-gray-900 mb-12">Common Questions About ${esc(offering.name)}</h2>
                        <div data-orientation="vertical" class="w-full">
                            ${mapJoin(offering.faqs, (faq) =>
                              accordionItem(faq.question, faq.answer, {
                                triggerClass: 'text-left font-medium text-gray-900 hover:text-orange-600 text-lg',
                                contentClass: 'text-gray-600 leading-relaxed',
                              })
                            )}
                        </div>
                    </div>`
                    : ''
                }
                <div class="mt-24 pt-16 border-t border-gray-100">
                    <h2 class="font-display text-3xl font-bold text-center text-gray-900 mb-12">Other Sacred Offerings</h2>
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
                        ${mapJoin(
                          allOfferings,
                          (item) => `<div class="group cursor-pointer">
                                    <div class="overflow-hidden rounded-xl mb-4 aspect-video">
                                        <img src="${attr(item.image)}" alt="${attr(item.name)}" class="w-full h-full object-cover transform transition-transform duration-500 group-hover:scale-105" />
                                    </div>
                                    <h3 class="font-bold text-xl text-gray-900 group-hover:text-orange-600 transition-colors">${esc(item.name)}</h3>
                                    <span class="text-sm font-bold text-orange-500 mt-1 inline-block">${esc(item.tag)}</span>
                                </div>`
                        )}
                    </div>
                </div>
            </div>
    ${renderFooter()}
</div>`;

  return {
    head: {
      title,
      description,
      keywords,
      canonical,
      image: offering.image,
      page: {
        pageType: 'pujaDetail',
        title: offering.title,
        service: { name: offering.title, description: offering.description || undefined },
      },
    },
    body,
    bootstrap: `window.__INITIAL_CHADHAVA_DATA__ = ${jsonForScript(offering)};`,
    debug: { apiCalls: 2, related: allOfferings.length },
  };
};
