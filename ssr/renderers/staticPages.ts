// SSR for small hardcoded public pages that do not warrant a file of their own:
//   src/pages/Prasadam/components/Terms&ConditonsPrasadam.tsx → /termsandconditionprasadam
//   src/pages/DailyAarti/index.tsx                            → /daily-aarti
//
// Both are fully static; /daily-aarti additionally embeds a third-party iframe,
// which is reproduced with the same attributes React renders.

import { esc } from '../html.js';
import { renderFooter, renderHeader } from '../shell.js';
import { renderShareGuide } from '../components/shareGuide.js';
import { INDEX_HTML_DESCRIPTION, INDEX_HTML_TITLE } from '../components/layout.js';
import type { RenderResult } from '../types.js';
import { INTERMEDIARY_TERMS_HEADING, INTERMEDIARY_TERMS_PARAGRAPHS } from '../../src/utils/intermediaryTerms.js';

/* ------------------------------------------------------------------ */
/* /termsandconditionprasadam                                          */
/* ------------------------------------------------------------------ */

const PRASADAM_TERMS: Array<{ heading: string; body: string | string[] }> = [
  {
    heading: '1. Independent Service & No Official Affiliation',
    body: 'Namandarshan operates as an independent, private platform dedicated to providing information and assisting devotees in their spiritual journey. We are not affiliated with, endorsed by, or in any official association with any temple trust, board, or administrative body.',
  },
  {
    heading: '2. Facilitation of Service, Not Direct Sale',
    body: 'Our platform acts solely as a facilitator to help you obtain sacred Prasadam. Namandarshan does not manufacture, package, or directly sell the Prasadam. The fees collected on our platform strictly cover the costs of procurement, handling, and delivery logistics performed on your behalf.',
  },
  {
    heading: '3. Sourcing and Origin of Prasadam',
    body: 'We help in procuring the Prasadam either directly from the official temple counters or from vendors who approach us. While we strive for authenticity, Namandarshan does not guarantee that the Prasadam delivered is sourced exclusively from the inner temple administration.',
  },
  {
    heading: '4. Perishability and Quality',
    body: "Prasadam consists of consumable and often perishable items. While we take the utmost care in packaging and expediting delivery, Namandarshan cannot guarantee the shelf-life, exact physical condition upon arrival, or taste of the items. Consumption is at the devotee's own discretion, and we are not liable for any health issues or allergic reactions that may occur.",
  },
  {
    heading: '5. Delivery Timelines',
    body: 'Delivery schedules are estimates based on standard courier logistics, temple timings, and external factors. Namandarshan is not responsible for delays caused by weather, logistical disruptions, or sudden closures at the temple premises.',
  },
  {
    heading: `6. ${INTERMEDIARY_TERMS_HEADING}`,
    body: INTERMEDIARY_TERMS_PARAGRAPHS,
  },
];

export const renderPrasadamTerms = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | null> => {
  const body = `<div class="min-h-screen flex flex-col bg-stone-50">
    ${renderHeader(pathname, search)}
    <main class="flex-grow pt-32 lg:pt-60 pb-16">
                <div class="container mx-auto px-4 max-w-4xl">
                    <div class="text-center mb-12">
                        <h1 class="font-display text-4xl font-bold text-primary mb-4">Terms and Conditions</h1>
                        <p class="text-xl text-stone-600">Please read our terms and conditions carefully.</p>
                        <div class="h-1 w-24 bg-orange-500 mx-auto rounded-full"></div>
                    </div>

                    <div class="bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-stone-100 prose prose-lg max-w-none text-stone-700">
${PRASADAM_TERMS.map(
  (section) => `
                        <h3 class="text-orange-900 p-4">${esc(section.heading)}</h3>
${(Array.isArray(section.body) ? section.body : [section.body])
  .map(
    (text) => `                        <p>
                            ${esc(text)}
                        </p>`
  )
  .join('\n')}
`
).join('')}
                    </div>
                </div>
    </main>
    ${renderFooter()}
  </div>`;

  // This page renders no <SEO>, so Helmet never overrides index.html's own tags.
  // The canonical link is still emitted: every server-rendered page carries one,
  // and CSR responses get the equivalent via the middleware's `Link` header.
  return {
    head: {
      title: INDEX_HTML_TITLE,
      description: INDEX_HTML_DESCRIPTION,
      canonical,
      // No <SEO> on this page, so no global Organization schema either.
      organizationSchema: false,
    },
    body,
  };
};

/* ------------------------------------------------------------------ */
/* /daily-aarti                                                        */
/* ------------------------------------------------------------------ */

export const renderDailyAarti = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | null> => {
  const body = `<div class="min-h-screen flex flex-col pt-40 md:pt-48 bg-background">
    ${renderHeader(pathname, search)}

    <main class="flex-1 w-full min-h-[600px] md:min-h-[750px] bg-[#111111] overflow-hidden relative">
                <h1 class="sr-only">Daily Aarti &amp; Live Temple Aarti</h1>
                <div class="absolute top-4 left-4 right-4 z-20">
                    <div class="container mx-auto">
                        <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-black/40 backdrop-blur-md p-4 rounded-2xl border border-white/10">
                            <nav class="flex items-center space-x-2 text-sm text-white/70">
                                <a href="/" class="hover:text-primary transition-colors">Home</a>
                                <span>/</span>
                                <span class="text-primary font-medium">Daily Aarti</span>
                            </nav>
                            ${renderShareGuide()}
                        </div>
                    </div>
                </div>
                <iframe src="https://cosmic-compass-drab.vercel.app/" title="Daily Aarti" class="absolute inset-0 w-full h-full border-0" allowfullscreen loading="lazy"></iframe>
    </main>


    ${renderFooter()}
  </div>`;

  return {
    head: {
      title: 'Bhajan & Aarti Lyrics, Audio & Devotional Songs | Naman Darshan',
      description:
        'Listen to devotional bhajans and aartis with lyrics, audio and spiritual meanings. Discover daily prayers for Shiva, Krishna, Ram, Hanuman and more.',
      canonical,
      keywords: 'daily aarti, live aarti, online darshan, temple aarti',
    },
    body,
  };
};
