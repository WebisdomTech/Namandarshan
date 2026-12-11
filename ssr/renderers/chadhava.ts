// SSR for the Chadhava listing.
//
// Source of truth:
//   listing  src/pages/Chadhava/index.tsx + src/pages/Chadhava/components/ChadhavaCard.tsx
//   API      GET /api/chadhava
//
// The card's "View Details" control is a <button> that navigates imperatively, so
// it stays a <button> here — turning it into an <a> would put links in the server
// HTML that the hydrated DOM does not have.

import { attr, esc, mapJoin } from '../html.js';
import { icon } from '../icons.js';
import { button, card, cardContent, cardFooter } from '../ui.js';
import { renderFilterBar } from '../components/filterBar.js';
import { renderFooter, renderHeader } from '../shell.js';
import { asArray, fetchApi } from '../data.js';
import type { RenderResult } from '../types.js';

interface Offering {
  id: string | number;
  slug?: string;
  name: string;
  description: string;
  image: string;
  tag?: string;
  templeName: string;
}

/** src/pages/Chadhava/components/ChadhavaCard.tsx */
export const renderChadhavaCard = (offering: Offering, index = 0): string => {
  const loadingAttr = index < 3 ? 'loading="eager"' : 'loading="lazy"';
  return card(
    `<div class="relative h-56 overflow-hidden">
                <img src="${attr(offering.image)}" alt="${attr(offering.name)}" width="400" height="224" ${loadingAttr} decoding="async" class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <div class="absolute top-4 right-4 bg-[#FF7F50] text-white px-3 py-1 rounded-full text-[10px] md:text-xs font-bold uppercase tracking-wider shadow-md">
                    ${esc(offering.tag)}
                </div>
            </div>
            ${cardContent(
              `<h3 class="font-display text-xl md:text-2xl font-bold text-[#1a365d] mb-2 underline decoration-gray-400 underline-offset-4 decoration-2">
                    ${esc(offering.name)}
                </h3>
                <div class="flex items-center justify-center gap-2 mb-4">
                    ${icon.mapPin('w-4 h-4 text-[#FF7F50]')}
                    <span class="text-sm font-semibold text-gray-600">${esc(offering.templeName)}</span>
                </div>
                <p class="text-muted-foreground text-sm md:text-base leading-relaxed line-clamp-3">
                    ${esc(offering.description)}
                </p>`,
              'flex-col items-center text-center pt-6 pb-2 px-6 flex-grow'
            )}
            ${cardFooter(
              button('View Details', {
                className:
                  'bg-[#FF7F50] hover:bg-[#FF6347] text-white rounded-full px-8 py-5 text-xs font-bold tracking-widest uppercase shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-0.5',
              }),
              'pb-8 pt-4 flex justify-center bg-transparent border-none'
            )}`,
    'flex flex-col h-full bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border-none group'
  );
};

const STEP = (n: string, title: string, description: string): string =>
  `<div class="flex items-start">
                                    <div class="w-12 h-12 bg-[#FF7F50] rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-md flex-shrink-0 mt-1">
                                        ${n}
                                    </div>
                                    <div class="ml-6">
                                        <h3 class="font-bold text-xl text-gray-900">${esc(title)}</h3>
                                        <p class="text-muted-foreground mt-2 leading-relaxed">
                                            ${esc(description)}
                                        </p>
                                    </div>
                                </div>`;

export const renderChadhavaListing = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | null> => {
  const offerings = asArray<Offering>(await fetchApi('/api/chadhava'));
  if (offerings.length === 0) return null;

  const body = `<div class="min-h-screen flex flex-col bg-background">
    ${renderHeader(pathname, search)}
            <div class="container mx-auto px-8 md:px-24 pt-32 pb-24 md:pt-48 md:pb-32 mt-28 md:mt-32">
                <div class="flex flex-col md:flex-row items-center gap-12">
                    <div class="flex-1 text-left space-y-6">
                        <h1 class="font-display text-4xl md:text-5xl text-orange-500 font-normal leading-tight" style="font-family:'Playfair Display', serif;font-style:italic">
                            Offer Chadhava as per Vedic rituals at sacred Hindu Pilgrimages and Temples in India through Namandarshan from anywhere in the world!
                        </h1>
                        ${button('Explore Offerings', {
                          size: 'lg',
                          className:
                            'bg-[#FF7F50] hover:bg-[#FF6347] text-white rounded-full px-8 py-6 text-sm font-bold tracking-wide uppercase shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-1',
                        })}
                    </div>
                    <div class="flex-1 w-full max-w-lg">
                        <div class="relative rounded-[2rem] overflow-hidden shadow-2xl border-4 border-white">
                            <img src="https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/chadhawa-banner_ufgxt2.png" alt="Vedic Chadhava Offerings" width="600" height="400" loading="eager" decoding="async" fetchpriority="high" class="w-full h-auto object-cover transform transition-transform duration-700 hover:scale-105" />
                        </div>
                    </div>
                </div>
            </div>
            <div class="container mx-auto px-8 md:px-24 py-12">
                <div class="bg-white rounded-[2.5rem] shadow-xl p-8 md:p-14 border border-gray-100">
                    <div class="flex flex-col md:flex-row items-center gap-12 md:gap-16">
                        <div class="flex-1 space-y-10">
                            <h2 class="font-display text-3xl md:text-4xl font-bold text-[#1a365d]">
                                How does NamanDarshan<br />Chadhava Work?
                            </h2>
                            <div class="space-y-8">
                                ${STEP('1', 'Choose the Event', 'Select your Chadhava seva at your favourite temple from the list below.')}
                                ${STEP('2', 'Enter Your Name', 'After clicking "Book Seva", fill in your name and Gotra in the simple popup form.')}
                                ${STEP('3', 'Receive Video', 'The video of the Chadhava completed in your name will be shared with you on WhatsApp.')}
                            </div>
                        </div>
                        <div class="flex-1 w-full">
                            <div class="relative rounded-2xl overflow-hidden shadow-lg">
                                <img src="https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/Ayodhya_Ram_Mandir_Inauguration_fhfbun.jpg" alt="Temple Chadhava Ceremony" width="600" height="400" loading="lazy" decoding="async" class="w-full h-auto object-cover hover:scale-105 transition-transform duration-700" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <main id="offerings-section" class="flex-grow container mx-auto px-8 md:px-24 py-16">
                <div class="text-center mb-12">
                    <h2 class="font-display text-3xl font-bold text-gray-900 mb-4">Choose Your Offering</h2>
                    <div class="w-24 h-1 bg-gradient-to-r from-transparent via-orange-500 to-transparent mx-auto rounded-full"></div>
                </div>
                ${renderFilterBar({
                  placeholder: 'Search offerings...',
                  selectedState: 'all',
                  className: 'mb-10 max-w-4xl mx-auto',
                })}
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    ${mapJoin(
                      offerings,
                      (offering, index) => `<div class="animate-fade-up">${renderChadhavaCard(offering, index)}</div>`
                    )}
                </div>
            </main>
            <div class="container mx-auto px-8 md:px-24 pb-12">
                <div class="bg-white rounded-[2rem] border-2 border-dashed border-orange-300 p-8 md:p-12 text-center relative overflow-hidden">
                    <div class="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-orange-200 via-orange-400 to-orange-200 opacity-30"></div>
                    <h2 class="font-display text-2xl md:text-4xl font-bold text-orange-500 mb-4">
                        Why Choose NamanDarshan Chadhava?
                    </h2>
                    <p class="text-lg text-muted-foreground max-w-2xl mx-auto mb-8 font-medium">
                        We ensure authentic Vedic rituals performed by experienced purohits at India's most sacred temples.
                    </p>
                    <div class="flex flex-wrap justify-center gap-6 md:gap-16">
                        <div class="flex items-center gap-3 bg-orange-50 px-4 py-2 rounded-full border border-orange-100">
                            ${icon.video('w-5 h-5 text-orange-500 fill-orange-100')}
                            <span class="font-bold text-gray-800 text-sm md:text-base">Video Proof</span>
                        </div>
                        <div class="flex items-center gap-3 bg-orange-50 px-4 py-2 rounded-full border border-orange-100">
                            ${icon.circleCheckBig('w-5 h-5 text-orange-500 fill-orange-100')}
                            <span class="font-bold text-gray-800 text-sm md:text-base">Trusted by Thousands</span>
                        </div>
                        <div class="flex items-center gap-3 bg-orange-50 px-4 py-2 rounded-full border border-orange-100">
                            ${icon.handHeart('w-5 h-5 text-orange-500 fill-orange-100')}
                            <span class="font-bold text-gray-800 text-sm md:text-base">Direct Blessings</span>
                        </div>
                    </div>
                </div>
            </div>
    ${renderFooter()}
</div>`;

  return {
    head: {
      // Mirrors the <SEO> props on src/pages/Chadhava/index.tsx
      title: 'Temple Chadhava Online | Naman Darshan',
      description:
        'Offer sacred chadhava online through trusted temple rituals.',
      keywords:
        'Chadhava, Temple Offerings, Online Pooja, Hindu Rituals, Vedic Chadhava, Temple Donation',
      canonical,
    },
    body,
    debug: { apiCalls: 1, records: offerings.length },
  };
};
