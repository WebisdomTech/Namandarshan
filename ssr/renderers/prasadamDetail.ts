// SSR for /prasadam/:slug.
//
// Source of truth: src/pages/Prasadam/PrasadamDetails.tsx
// API: GET /api/prasadams/:slug and GET /api/prasadams (the "Other Divine
// Offerings" grid, which the component also fetches).
//
// The order form is rendered in its empty initial state. It is inert markup here:
// submission, pricing and order creation all stay on the client, untouched.
// Note that the related grid renders <PrasadamCard> WITHOUT the `temples` prop, so
// its temple links resolve through the fallback slug path, not the smart match.

import { attr, esc, mapJoin } from '../html.js';
import { icon } from '../icons.js';
import { badge, button, input } from '../ui.js';
import { renderShareGuide } from '../components/shareGuide.js';
import { renderFooter, renderHeader } from '../shell.js';
import { renderPrasadamCard, cleanPrasadamName, cleanTempleName } from './prasadam.js';
import { asArray, fetchApiDetailed, fetchApi, unwrap } from '../data.js';
import { accordionItem } from './shared.js';
import type { RenderResult } from '../types.js';

const REVIEW_STAR =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-4 h-4"><path fill-rule="evenodd" d="M10.788 3.21c.448-1.077 1.976-1.077 2.424 0l2.082 5.007 5.404.433c1.164.093 1.636 1.545.749 2.305l-4.117 3.527 1.257 5.273c.271 1.136-.964 2.033-1.96 1.425L12 18.354 7.373 21.18c-.996.608-2.231-.29-1.96-1.425l1.257-5.273-4.117-3.527c-.887-.76-.415-2.212.749-2.305l5.404-.433 2.082-5.006z" clip-rule="evenodd" /></svg>';

const labelledInput = (
  id: string,
  label: string,
  placeholder: string,
  type = 'text',
  extraAttrs = ''
): string => `<div class="space-y-2">
                      <label for="${attr(id)}" class="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-stone-600 uppercase text-xs font-bold tracking-wider">
                        ${esc(label)}
                      </label>
                      <input id="${attr(id)}" type="${attr(type)}"${extraAttrs} required class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm h-12 rounded-xl bg-stone-50 border-stone-200" placeholder="${attr(placeholder)}" value="" />
                    </div>`;

export const renderPrasadamDetail = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | { status: 404 } | null> => {
  // The path arrives percent-encoded (as the edge sees it); one record's slug
  // carries non-ASCII characters, so decode before re-encoding for the API.
  const rawSegment = pathname.split('/')[2]?.replace(/\/+$/, '');
  if (!rawSegment) return null;
  const slug = decodeURIComponent(rawSegment);

  const [detailRaw, allRaw] = await Promise.all([
    fetchApiDetailed(`/api/prasadams/${encodeURIComponent(slug)}`),
    fetchApi('/api/prasadams'),
  ]);

  if (detailRaw.status === 404) return { status: 404 };

  const prasadam = unwrap<any>(detailRaw.data);
  if (!prasadam || !prasadam.title) return null;

  const others = asArray<any>(allRaw).filter(
    (p) => p.slug !== slug && p.id !== prasadam.id
  );

  const displayTempleName = cleanTempleName(prasadam.templeName);
  const displayPrasadamName = cleanPrasadamName(prasadam.title, prasadam.templeName);

  const title = prasadam.seoTitle || `${prasadam.title} - ${prasadam.templeName}`;
  const description =
    prasadam.seoDescription ||
    `Order ${prasadam.title} from ${prasadam.templeName}. ${prasadam.description || ''}`;
  const keywords = Array.isArray(prasadam.seoKeywords)
    ? prasadam.seoKeywords.join(', ')
    : prasadam.seoKeywords ||
      ['Prasadam', prasadam.title, prasadam.templeName, 'Online Prasadam', 'Home Delivery'].join(', ');

  const body = `<div class="min-h-screen flex flex-col bg-stone-50">
      ${renderHeader(pathname, search)}
      <main class="flex-grow pt-40 md:pt-48 lg:pt-52 pb-16">
        <div class="container mx-auto px-4 max-w-6xl">
          <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-12">
            <div class="flex items-center gap-2 text-sm text-stone-500">
              <a class="hover:text-orange-600 transition-colors" href="/">
                Home
              </a>
              ${icon.chevronRight('w-4 h-4')}
              <a class="hover:text-orange-600 transition-colors" href="/prasadam">
                Prasadam
              </a>
              ${icon.chevronRight('w-4 h-4')}
              <span class="text-stone-900 font-medium">
                ${esc(prasadam.title)}
              </span>
            </div>
            ${renderShareGuide()}
          </div>
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div class="space-y-8">
              <div class="rounded-3xl overflow-hidden shadow-xl bg-white relative aspect-square md:aspect-auto md:h-[500px] border border-stone-100">
                <img src="${attr(prasadam.image)}" alt="${attr(prasadam.title)}" class="w-full h-full object-cover" />
                <div class="absolute top-6 left-6">
                  ${badge(
                    `${icon.mapPin('w-4 h-4 mr-2 text-orange-600')}${esc(prasadam.location)}`,
                    'bg-white/90 text-stone-900 hover:bg-white backdrop-blur-md px-4 py-2 text-base shadow-sm'
                  )}
                </div>
              </div>
              <div class="bg-white rounded-3xl p-8 shadow-sm border border-stone-100">
                <div>
                  <h1 class="font-display text-3xl md:text-4xl font-bold text-stone-900 mb-2">
                    ${esc(displayPrasadamName)}
                  </h1>
                </div>
                <p class="text-lg text-orange-600 font-medium mb-6">
                  ${esc(prasadam.templeName)}
                </p>
                <p class="text-stone-700 text-lg leading-relaxed mb-6">
                  ${esc(prasadam.description)}
                </p>
              </div>
              ${
                prasadam.inclusions
                  ? `<div class="bg-white rounded-3xl p-8 shadow-sm border border-stone-100">
                  <h2 class="font-display text-2xl font-bold text-stone-900 mb-6 flex items-center gap-3">
                    ${icon.shoppingBag('w-6 h-6 text-orange-600')}
                    What's Inside ${esc(prasadam.title)} Package?
                  </h2>
                  <div class="space-y-6">
                    ${mapJoin(
                      prasadam.inclusions,
                      (inc: any) => `<div class="flex gap-4">
                        <div class="flex-shrink-0 mt-1">
                          ${icon.circleCheckBig('w-6 h-6 text-green-600')}
                        </div>
                        <div>
                          ${
                            String(inc.item).includes(':')
                              ? `<div class="text-lg leading-relaxed">
                              <h3 class="font-bold text-stone-900 inline">
                                ${esc(String(inc.item).split(':')[0])}:
                              </h3>
                              <span class="text-stone-700 ml-1">
                                ${esc(String(inc.item).split(':').slice(1).join(':'))}
                              </span>
                            </div>`
                              : `<h3 class="font-bold text-stone-900 text-lg">
                              ${esc(inc.item)}
                            </h3>`
                          }
                        </div>
                      </div>`
                    )}
                  </div>
                </div>`
                  : ''
              }
              <p class="text-sm leading-relaxed text-stone-600">
                <strong>Disclaimer:</strong> Prasadam is subject to availability. Shelf life and storage requirements vary by item. We recommend consuming it promptly after delivery. Please confirm availability and product details with our team before ordering.
              </p>
              ${
                prasadam.significance
                  ? `<div class="bg-orange-50/50 rounded-xl p-8 border-l-4 border-orange-500 shadow-sm">
                  <h2 class="font-display text-xl font-bold text-orange-700 mb-6 flex items-center gap-3 uppercase tracking-wide">
                    <span class="text-2xl">🕉️</span>Significance of ${esc(prasadam.title)}
                  </h2>
                  <div class="space-y-4">
                    ${mapJoin(
                      prasadam.significance,
                      (sig: any) => `<div>
                        <p class="text-stone-700 text-lg leading-relaxed">
                          <h3 class="font-bold text-stone-900 inline">
                            ${esc(sig.item)}:
                          </h3> ${esc(sig.description)}
                        </p>
                      </div>`
                    )}
                  </div>
                </div>`
                  : ''
              }
            </div>
            <div class="lg:sticky lg:top-32 h-fit">
              <div class="bg-white rounded-3xl shadow-xl border border-stone-100 overflow-hidden">
                <div class="bg-orange-50 p-6 border-b border-orange-100">
                  <h2 class="font-display text-2xl font-bold text-stone-900 mb-1">
                    Order ${esc(prasadam.title)} 🛍️
                  </h2>
                  <p class="text-stone-600">
                    Get divine blessings delivered home.
                  </p>
                </div>
                <div class="p-8">
                  <form class="space-y-5">
                    <div class="space-y-2">
                      <label class="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-stone-600 uppercase text-xs font-bold tracking-wider">
                        Number of Boxes
                      </label>
                      <div class="flex items-center gap-4">
                        ${button('-', { type: 'button', variant: 'outline', className: 'h-12 w-12 rounded-xl border-stone-200' })}
                        <div class="h-12 flex-1 flex items-center justify-center font-bold text-xl bg-stone-50 rounded-xl border border-stone-200">
                          1
                        </div>
                        ${button('+', { type: 'button', variant: 'outline', className: 'h-12 w-12 rounded-xl border-stone-200' })}
                      </div>
                    </div>
                    ${labelledInput('name', 'Full Name *', 'Enter your full name')}
                    ${labelledInput('mobile', 'Mobile Number *', 'Your Calling Number', 'tel')}
                    ${labelledInput('email', 'Email Address *', 'Email Address', 'email')}
                    ${labelledInput('whatsapp', 'WhatsApp Number *', 'For updates & photos', 'tel')}
                    <div class="grid grid-cols-2 gap-4">
                    ${labelledInput('pincode', 'Pincode *', 'e.g. 110001', 'text', ' inputmode="numeric" pattern="[0-9]{6}" maxlength="6"')}
  ${labelledInput('city', 'City *', 'e.g. New Delhi')}
</div>
${labelledInput('state', 'State *', 'e.g. Delhi')}
                    <div class="space-y-2">
                      <label for="address" class="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-stone-600 uppercase text-xs font-bold tracking-wider">
                        Delivery Address *
                      </label>
                      <textarea id="address" required class="flex min-h-[100px] w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm ring-offset-white placeholder:text-stone-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-950 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50" placeholder="Full address with Pincode"></textarea>
                    </div>
                    <label>
  <input type="checkbox" class="mr-2" required />
  By ticking, you are confirming that you have read, understood, and agree to our <a href="/termsandconditionprasadam" style="color:blue;text-decoration:underline" target="_blank" rel="noopener noreferrer">
    Terms and Conditions
  </a>.
</label>
                    ${button('Place Order Now', {
                      type: 'submit',
                      className:
                        'w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-7 text-xl rounded-full shadow-lg shadow-orange-200 mt-4 transition-all hover:scale-[1.02]',
                    })}
                      <p class="text-center text-xs text-stone-500 mt-4 flex items-center justify-center gap-2">
                        Our service assists you in procuring Prasadam from the temple or vendors. As an independent platform, we simply manage the logistics of your request."
                      </p>
                  </form>
                </div>
              </div>
            </div>
            </div>
            <section aria-labelledby="how-to-order-prasadam" class="mt-8 space-y-6">
              <h2 id="how-to-order-prasadam" class="font-display text-2xl md:text-3xl font-bold text-stone-900">
                How to Order Prasadam Online
              </h2>
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                ${mapJoin(
                  ['Select Your Prasadam', 'Submit Your Request', 'Confirm Your Order'],
                  (title, index) => `<div class="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
                    <div class="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-orange-100 font-bold text-orange-700">
                      ${index + 1}
                    </div>
                    <h3 class="font-display text-lg font-bold text-stone-900">
                      Step ${index + 1}: ${esc(title)}
                    </h3>
                  </div>`
                )}
              </div>
              <p class="text-sm leading-relaxed text-stone-600">
                <strong>Note:</strong> Once we receive your order, we will dispatch the prasadam and share the tracking details with you.
              </p>
            </section>
          </div>
        </div>
        ${
          prasadam.reviews
            ? `<div class="container mx-auto px-4 max-w-6xl mt-24">
            <h2 class="font-display text-3xl font-bold text-stone-900 mb-8">
              Devotee Experiences
            </h2>
            <div class="grid md:grid-cols-2 gap-6">
              ${mapJoin(
                prasadam.reviews,
                (review: any) => `<div class="bg-stone-50 p-6 rounded-3xl border border-stone-100">
                  <div class="flex items-center justify-between mb-4">
                    <div>
                      <h4 class="font-bold text-stone-900 inline-block mr-2">
                        ${esc(review.name)},
                      </h4>
                      <span class="text-stone-500 text-sm">
                        ${esc(review.location)}
                      </span>
                    </div>
                    <div class="flex text-yellow-400">
                      ${Array.from({ length: Number(review.rating) || 0 })
                        .map(() => REVIEW_STAR)
                        .join('')}
                    </div>
                  </div>
                  <p class="text-stone-700 text-lg italic leading-relaxed">
                    “${esc(review.comment)}”
                  </p>
                </div>`
              )}
            </div>
          </div>`
            : ''
        }
        ${
          prasadam.faqs
            ? `<div class="container mx-auto px-4 max-w-3xl mt-24">
            <h2 class="font-display text-3xl font-bold text-stone-900 mb-8 text-center">
              Common Questions About ${esc(prasadam.title)}
            </h2>
            <div data-orientation="vertical" class="w-full">
              ${mapJoin(prasadam.faqs, (faq: any) =>
                accordionItem(faq.question, faq.answer, {
                  itemClass: 'border-b border-stone-200',
                  triggerClass: 'text-left font-medium text-stone-900 hover:text-orange-600 text-lg py-4',
                  contentClass: 'text-stone-600 leading-relaxed pb-6 text-base',
                })
              )}
            </div>
          </div>`
            : ''
        }
        <div class="container mx-auto px-4 max-w-6xl mt-24">
          <p class="text-center text-xs text-stone-500 mt-4 flex items-center justify-center gap-2 pb-12">
                        Our service assists you in procuring Prasadam from the temple or vendors. As an independent platform, we simply manage the logistics of your request."
                      </p>
          <div class="flex items-center justify-between mb-12">
            <div class="h-1 flex-grow mr-6 bg-gradient-to-l from-orange-200 to-transparent rounded-full"></div>
            <h2 class="font-display text-3xl md:text-4xl font-bold text-stone-900 text-center">
              Other Divine Offerings
            </h2>
            <div class="h-1 flex-grow mx-6 bg-gradient-to-r from-orange-200 to-transparent rounded-full"></div>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            ${mapJoin(others, (item) => renderPrasadamCard(item, []))}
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
      image: prasadam.image,
      page: {
        pageType: 'prasadamDetail',
        title: displayPrasadamName,
        // Product/Offer stay disabled: the page renders no price, currency or
        // availability, so there is nothing to support the claim.
        product: { enabled: false },
        faqsVisible: Boolean(prasadam.faqs && prasadam.faqs.length),
        faqs: prasadam.faqs,
      },
    },
    body,
    debug: { apiCalls: 2, others: others.length },
  };
};
