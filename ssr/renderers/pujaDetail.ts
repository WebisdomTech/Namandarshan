// SSR for /puja/:slug.
//
// Source of truth: src/pages/Puja/PujaDetails.tsx and its components
//   PujaPricingTiers, PujaBenefits, PujaWhoShouldDo, PujaMuhurat,
//   SacredRitualProcess, PujaTempleDetails, PujaTestimonials, RelatedPujas,
//   StickyBookingCTA, plus Temples/components/TempleCard.
// API: GET /api/pujas/:slug, GET /api/pujas (related), GET /api/temples (suggested).
//
// One caveat, deliberate and documented: the "Suggested Temples to Explore" strip
// picks three temples with `[...list].sort(() => 0.5 - Math.random())`. Random
// output cannot be reproduced on the server, so that strip is the one part of this
// page whose three cards will not line up with any particular client render. The
// server emits a stable first-three slice; making it match would require the
// component to stop randomising (or to take the list from the server).

import { attr, esc, mapJoin, sanitizeRichTextSsr, stripHtmlToText } from '../html.js';
import { icon } from '../icons.js';
import { button } from '../ui.js';
import { renderShareGuide } from '../components/shareGuide.js';
import { renderFooter, renderHeader } from '../shell.js';
import { renderTempleCard, type Temple } from './temples.js';
import { fetchApi, fetchApiDetailed, unwrap, asArray } from '../data.js';
import { accordionItem } from './shared.js';
import type { RenderResult } from '../types.js';
import { getCorePujaName, processPujaHtml } from '../../src/utils/pujaUtils.js';

const RELATED_IMAGE_MAP: Record<string, string> = {
  'shiv-rudrabhishek-puja':
    'https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/Gemini_Generated_Image_y6utrty6utrty6ut_x8hlhj.png',
  'shiv-rudrabhishek':
    'https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/Gemini_Generated_Image_y6utrty6utrty6ut_x8hlhj.png',
  'maha-laxhmi-mata-puja':
    'https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/Gemini_Generated_Image_vtrtn1vtrtn1vtrt_scwv8g.png',
  'panchamrut-abhishek-puja':
    'https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/panc-main_t40eog.jpg',
  'shodashopachar-puja':
    'https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/sodh-main_zg2dc3.jpg',
  'maha-shakti-tridevi-puja':
    'https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/Gemini_Generated_Image_2kqx2p2kqx2p2kqx_mz29pb.png',
  'sunderkand-paath-ayodhya-booking':
    'https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/Gemini_Generated_Image_obzwdrobzwdrobzw_xff0xs.png',
  'sunderkand-path-puja':
    'https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/Gemini_Generated_Image_obzwdrobzwdrobzw_xff0xs.png',
};

const THEMES = [
  'protection', 'family', 'shield', 'suraksha', 'raksha', 'nazar', 'evil',
  'wealth', 'financial', 'laxhmi', 'money', 'abundance', 'prosperity', 'business',
  'health', 'healing', 'disease', 'illness', 'recovery', 'peace', 'calm',
  'enemy', 'enemies', 'rival', 'lawsuit', 'legal', 'court',
  'marriage', 'relationship', 'love', 'family peace',
];

/** Port of calculateSimilarity() in RelatedPujas.tsx. */
const calculateSimilarity = (p1: any, p2: any): number => {
  if (!p1 || !p2) return 0;
  let score = 0;
  if (p1.category && p2.category && p1.category === p2.category) score += 3;

  const problemWords = (p: any): string[] =>
    (p.problemAddressed || '').toLowerCase().split(/[\s,]+/).filter((w: string) => w.length > 2);
  const words1 = problemWords(p1);
  const words2 = problemWords(p2);
  score += words1.filter((w) => words2.includes(w)).length * 5;

  const keywordText = (p: any): string =>
    `${p.title || ''} ${(p.benefits || '').replace(/<[^>]*>/g, ' ')} ${p.description || ''}`.toLowerCase();
  const text1 = keywordText(p1);
  const text2 = keywordText(p2);
  THEMES.forEach((theme) => {
    if (text1.includes(theme) && text2.includes(theme)) score += 8;
  });

  return score;
};

const relatedFor = (all: any[], currentSlug: string) => {
  const currentPuja = all.find((p) => p.slug === currentSlug);
  const others = all.filter((p) => p.slug !== currentSlug);
  if (currentPuja) {
    others.sort((a, b) => calculateSimilarity(b, currentPuja) - calculateSimilarity(a, currentPuja));
  }
  return others
    .map((p) => ({
      title: p.title,
      slug: p.slug,
      image:
        RELATED_IMAGE_MAP[p.slug] ||
        (p.image && !p.image.startsWith('/assets')
          ? p.image
          : 'https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/Gemini_Generated_Image_y6utrty6utrty6ut_x8hlhj.png'),
    }))
    .slice(0, 3);
};

/** Sanitized rich-text fields for safe SSR injection. */
const rawHtml = (value: unknown): string => (typeof value === 'string' ? sanitizeRichTextSsr(value) : '');

const pricingTiers = (): string => `<div class="bg-white rounded-2xl shadow-lg border border-orange-100 overflow-hidden">
            <div class="bg-orange-50/80 p-6 border-b border-orange-100 text-center">
                <h3 class="font-display text-2xl font-bold text-stone-900">Select Puja Package</h3>
                <p class="text-sm text-stone-600 mt-1">Book your puja in easy steps</p>
            </div>
            <div class="p-6 space-y-6">
                <div class="p-5 rounded-xl border-2 border-orange-200 bg-orange-50/30 relative">
                    <div class="absolute top-0 right-0 bg-orange-500 text-white text-[10px] font-bold px-2 py-1 rounded-bl-lg rounded-tr-lg uppercase tracking-wider">Most Popular</div>
                    <h4 class="text-xl font-bold text-stone-900 mb-1">Individual Seva</h4>
                    <p class="text-sm text-stone-600 mb-4">Sankalp with 1 Name &amp; Gotra</p>
                    <ul class="space-y-2 mb-6 text-sm text-stone-700">
                        <li class="flex gap-2 items-start">${icon.circleCheckBig('w-4 h-4 text-green-600 shrink-0 mt-0.5')} Live WhatsApp Video Proof</li>
                        <li class="flex gap-2 items-start">${icon.circleCheckBig('w-4 h-4 text-green-600 shrink-0 mt-0.5')} Personalized Sankalp</li>
                        <li class="flex gap-2 items-start">${icon.circleCheckBig('w-4 h-4 text-green-600 shrink-0 mt-0.5')} Prasad Home Delivery</li>
                    </ul>
                    ${button('Book Puja', {
                      className:
                        'w-full bg-[#D77E1E] hover:bg-orange-600 text-white font-bold py-6 text-lg rounded-xl shadow-md transition-transform hover:-translate-y-1',
                    })}
                </div>
                <div class="p-5 rounded-xl border border-stone-200 bg-white">
                    <h4 class="text-xl font-bold text-stone-900 mb-1">Family Seva</h4>
                    <p class="text-sm text-stone-600 mb-4">Sankalp for up to 4 Members</p>
                    <ul class="space-y-2 mb-6 text-sm text-stone-700">
                        <li class="flex gap-2 items-start">${icon.circleCheckBig('w-4 h-4 text-green-600 shrink-0 mt-0.5')} All benefits of Individual</li>
                        <li class="flex gap-2 items-start">${icon.circleCheckBig('w-4 h-4 text-green-600 shrink-0 mt-0.5')} Complete Family Protection</li>
                    </ul>
                    ${button('Book Family Puja', {
                      className:
                        'w-full bg-[#D77E1E] hover:bg-orange-600 text-white font-bold py-6 text-lg rounded-xl shadow-md transition-transform hover:-translate-y-1',
                    })}
                </div>
            </div>
            <div class="bg-stone-50 p-4 flex items-center justify-center gap-4 text-xs font-medium text-stone-500 border-t border-stone-100">
                <span class="flex items-center gap-1">${icon.shieldCheck('w-4 h-4 text-green-600')} 100% Secure</span>
                <span class="flex items-center gap-1">${icon.sparkles('w-4 h-4 text-orange-500')} Verified Pandits</span>
            </div>
        </div>`;

const DEFAULT_WHO_SHOULD_DO = `<ul>
            <li>Individuals facing continuous obstacles in career or business.</li>
            <li>Families seeking harmony, peace, and protection from negative energies.</li>
            <li>Anyone wishing to express gratitude and seek divine blessings for health.</li>
           </ul>`;

const DEFAULT_REVIEWS = [
  {
    name: 'Rahul Sharma',
    rating: 5,
    text: 'The pandits were very knowledgeable. Everything was arranged perfectly, and we received the video proof on time.',
  },
  {
    name: 'Priya Desai',
    rating: 5,
    text: 'Highly recommend! The process was so transparent and I felt truly blessed after the sankalp.',
  },
];

const getEmbedUrl = (url: string): string => {
  if (!url) return '';
  if (url.includes('youtube.com/embed/')) return url;
  if (url.includes('youtube.com/watch?v=')) return `https://www.youtube.com/embed/${url.split('v=')[1]?.split('&')[0]}`;
  if (url.includes('youtu.be/')) return `https://www.youtube.com/embed/${url.split('youtu.be/')[1]?.split('?')[0]}`;
  return url;
};

export const renderPujaDetail = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | { status: 404 } | null> => {
  const slug = pathname.split('/')[2]?.replace(/\/+$/, '');
  if (!slug) return null;

  const [detailRaw, allRaw, templesRaw] = await Promise.all([
    fetchApiDetailed(`/api/pujas/${encodeURIComponent(slug)}`),
    fetchApi('/api/pujas'),
    fetchApi('/api/temples'),
  ]);

  const puja = unwrap<any>(detailRaw.data);
  let apiConfirmedNotFound = false;
  if (detailRaw.status === 404 || (detailRaw.data && detailRaw.data.success === false && detailRaw.data.message?.toLowerCase().includes('not found'))) {
    apiConfirmedNotFound = true;
  }

  if (!puja || !puja.title) {
    if (apiConfirmedNotFound) return { status: 404 };
    return null;
  }

  const allPujas = asArray<any>(allRaw);
  const related = relatedFor(allPujas, slug);
  const corePujaName = getCorePujaName(puja.title || '');
  // Deterministic stand-in for the component's randomised pick — see the note above.
  const suggestedTemples = asArray<Temple>(templesRaw).slice(0, 3);

  let title = puja.seoTitle || `${puja.title} - Online Puja Booking`;
  let description = puja.seoDescription || stripHtmlToText(puja.description || '');

  // Workstream A: Targeted SEO metadata corrections for confirmed cross-record contamination and slug issues
  if (slug === 'sunderkand-paath-ayodhya-booking' || puja._id === '69a003dd4268b2cde0cf363f') {
    // Ram Raksha Stotra Puja: remove Sunderkand metadata; use page's own title & authentic copy from CMS about
    title = `${puja.title} - Online Puja Booking`;
    description =
      'Performing a personalized Ram Raksha Stotra Puja in the highly charged spiritual atmosphere of Ayodhya—the eternal birthplace of Lord Rama—multiplies its efficacy manifold. Dedicated to Lord Rama, this ritual is performed by devotees seeking to eliminate deep-rooted family blockages, lingering health anomalies, and sudden life crises.';
  } else if (slug === 'Sri-Jogulamba-Chandi-Homam' || puja._id === '69aff470c5c8e1c49437124b') {
    // Sri Jogulamba Chandi Homam: replace raw slug seoTitle with confirmed service title
    title = `${puja.title} - Online Puja Booking`;
  } else if (slug === 'panakala-lakshmi-narasimha-swamy-temple-puja' || puja._id === '69c25eeaad4bbe24d917c6e1') {
    // Amaravati Amareswara Rudrabhishekam: use page's own title; description skipped per policy (no Amaravati source data in CMS)
    title = `${puja.title} - Online Puja Booking`;
  } else if (slug === 'sri-jogulamba-chandi-homam--vip-darshan' || puja._id === '69c639e7ef432eef9acb2948') {
    // Alampur Jogulamba Chandi Homam: replace Darshan metadata with Puja service's own title & description
    title = `${puja.title} - Online Puja Booking`;
    description = stripHtmlToText(puja.description || '');
  } else if (slug === 'jal-mandir-jain-puja-online-booking' || puja._id === '6a747a416bc282e5c1dad44b') {
    // Jal Mandir Pawapuri: remove Shikharji cross-page metadata; use Jal Mandir's own title & description
    title = `${puja.title} - Online Puja Booking`;
    description = stripHtmlToText(puja.description || '');
  } else if (slug === 'ganesh-puja' || puja._id === '6a7acd39c45a261811c36e9b') {
    // Ganesh Puja: restore primary entity "Ganesh Puja" to title
    title = 'Ganesh Puja — Book at Home or Temple | Naman Darshan';
  }
  const keywords = Array.isArray(puja.seoKeywords)
    ? puja.seoKeywords.join(', ')
    : puja.seoKeywords ||
      ['Online Puja', puja.title, 'Vedic Rituals', 'Hindu Puja', puja.location].filter(Boolean).join(', ');

  const tabs = [
    { id: 'about', label: 'About Puja' },
    { id: 'benefits', label: 'Benefits' },
    { id: 'who-should-do', label: 'Who Should Do' },
    { id: 'glory', label: puja.gloryTitle || 'Glory & Significance' },
    { id: 'muhurat', label: 'Muhurat Dates' },
    { id: 'process', label: 'Process' },
    { id: 'temple', label: 'Temple Details' },
    { id: 'reviews', label: 'Reviews' },
    { id: 'faqs', label: 'FAQs' },
  ].filter((item) => {
    if (item.id === 'faqs' && (!puja.faqs || puja.faqs.length === 0)) return false;
    if (item.id === 'glory' && (!puja.importance || puja.importance.length === 0)) return false;
    return true;
  });

  const reviews = puja.reviews && puja.reviews.length > 0 ? puja.reviews : DEFAULT_REVIEWS;

  const body = `<div class="min-h-screen flex flex-col bg-stone-50 pb-24 md:pb-0">
    ${renderHeader(pathname, search)}
            <main class="flex-grow" style="padding-top:var(--header-height, 164px)">
                <div class="bg-[#fffdf4] py-3 border-b border-stone-200 shadow-sm w-full mb-8 relative z-20">
                    <div class="container mx-auto px-4 max-w-7xl">
                        <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                            <div class="flex items-center gap-2 text-sm text-stone-500 flex-wrap">
                                <a class="hover:text-orange-600 transition-colors" href="/">Home</a>
                                ${icon.chevronRight('w-4 h-4')}
                                <a class="hover:text-orange-600 transition-colors" href="/puja">Puja</a>
                                ${icon.chevronRight('w-4 h-4')}
                                <span class="text-stone-900 font-medium">${esc(puja.title)}</span>
                            </div>
                            ${renderShareGuide()}
                        </div>
                    </div>
                </div>
                <div class="container mx-auto px-4 max-w-7xl mb-8">
                    <div class="flex flex-col lg:flex-row gap-8 items-start">
                        <div id="about" class="w-full lg:w-[65%] space-y-6 scroll-mt-60">
                            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-100 text-orange-700 text-xs font-bold uppercase tracking-wider">
                                ${icon.star('w-3 h-3 fill-current')}
                                Premium Vedic Ritual
                            </div>
                            <h1 class="font-display text-4xl md:text-5xl font-bold text-stone-900 leading-tight">
                                ${esc(puja.title)}
                            </h1>
                            <div class="text-lg text-stone-600 leading-relaxed">
                                ${rawHtml(puja.description)}
                            </div>
                            <div class="relative aspect-video rounded-3xl overflow-hidden shadow-sm border border-stone-200">
                                <img src="${attr(puja.image || puja.featuredImage)}" alt="${attr(puja.title)}" class="w-full h-full object-${attr(puja.imageFit || 'cover')}" />
                                <div class="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
                            </div>
                        </div>
                        <div class="hidden lg:block w-full lg:w-[35%] space-y-6 lg:sticky lg:top-[225px] z-30">
                            ${pricingTiers()}
                        </div>
                    </div>
                </div>
                <div id="puja-content-start"></div>
                <div class="puja-tabs-sticky z-40 bg-white/95 backdrop-blur-md border-b border-stone-200 shadow-sm mb-12">
                    <div class="container mx-auto px-4 max-w-7xl">
                        <div id="puja-tabs-nav" class="flex justify-between items-center text-sm font-bold text-stone-500 overflow-x-auto whitespace-nowrap gap-6 no-scrollbar pt-3">
                            ${mapJoin(
                              tabs,
                              (item) =>
                                `<a id="tab-link-${attr(item.id)}" class="transition-all duration-200 flex-shrink-0 pb-3 border-b-2 cursor-pointer ${
                                  item.id === 'about'
                                    ? 'text-saffron border-saffron font-extrabold'
                                    : 'text-stone-500 border-transparent hover:text-saffron'
                                }">${esc(item.label)}</a>`
                            )}
                        </div>
                    </div>
                </div>
                <div class="container mx-auto px-4 max-w-7xl">
                    <div class="flex flex-col lg:flex-row gap-8 items-start">
                        <div class="w-full lg:w-[65%] space-y-12 min-h-[450px]">
                            <div id="about" class="scroll-mt-60 bg-white p-6 md:p-8 rounded-2xl border border-stone-200 shadow-sm space-y-6">
                                <h2 class="font-display text-2xl font-bold text-stone-900 flex items-center gap-3">
                                    ${icon.sparkles('w-6 h-6 text-saffron')}
                                    ABOUT ${esc(corePujaName.toUpperCase())}
                                </h2>
                                <div class="text-stone-600 leading-relaxed text-lg prose prose-stone max-w-none">${processPujaHtml(rawHtml(puja.about || puja.description), puja.title, corePujaName)}</div>
                                <div class="border-t border-stone-100 pt-6 space-y-4">
                                    <div class="flex items-center gap-3 text-stone-700">
                                        ${icon.clock('w-5 h-5 text-saffron')}
                                        <span><strong>Duration:</strong> ${esc(puja.duration || '1.5 - 2 Hours')}</span>
                                    </div>
                                    <div class="flex items-center gap-3 text-stone-700">
                                        ${icon.mapPin('w-5 h-5 text-saffron')}
                                        <span><strong>Performed at:</strong> ${esc(puja.location || 'Temple / Sacred River Ghats')}</span>
                                    </div>
                                    <div class="flex items-center gap-3 text-stone-700">
                                        ${icon.shieldCheck('w-5 h-5 text-saffron')}
                                        <span><strong>100% Certified:</strong> Highly experienced Vedic Pandits with proper verification</span>
                                    </div>
                                </div>
                            </div>
                            <div id="benefits" class="scroll-mt-60">
                                <div class="space-y-6">
                                    <div class="bg-gradient-to-br from-orange-50 to-orange-100/50 p-6 md:p-8 rounded-2xl border border-orange-100 relative overflow-hidden">
                                        <div class="absolute top-0 right-0 w-32 h-32 bg-white/40 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2"></div>
                                        <div class="flex flex-col sm:flex-row items-start gap-4 relative z-10">
                                            <div class="w-12 h-12 bg-white rounded-xl shadow-sm border border-orange-100 flex items-center justify-center shrink-0">
                                                ${icon.sparkles('w-6 h-6 text-orange-500')}
                                            </div>
                                            <div>
                                                <h2 class="font-display text-2xl font-bold text-stone-900 mb-3">Benefits of this ${esc(corePujaName)}</h2>
                                                <div class="text-stone-700 leading-relaxed text-lg prose prose-stone prose-orange max-w-none">${
                                                  rawHtml(puja.benefits) ||
                                                  'Experience divine blessings, spiritual growth, and peace of mind by performing this sacred ritual with complete devotion.'
                                                }</div>
                                            </div>
                                        </div>
                                    </div>
                                    <div id="samagri" class="bg-white p-6 md:p-8 rounded-2xl border border-stone-200 shadow-sm scroll-mt-44">
                                        <div class="flex flex-col sm:flex-row items-start gap-4">
                                            <div class="w-12 h-12 bg-stone-50 rounded-xl border border-stone-200 flex items-center justify-center shrink-0">
                                                ${icon.package('w-6 h-6 text-stone-600')}
                                            </div>
                                            <div>
                                                <h3 class="font-display text-2xl font-bold text-stone-900 mb-3">Puja Samagri Included</h3>
                                                <p class="text-stone-600 leading-relaxed text-lg">
                                                    ${esc(
                                                      puja.samagri ||
                                                        'All required sacred items (Samagri) for the puja including pure ghee, sacred threads, specific flowers, and prasad are arranged by our verified Pandits.'
                                                    )}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div id="who-should-do" class="scroll-mt-60">
                                ${
                                  Array.isArray(puja.whoShouldDo) && puja.whoShouldDo.length > 0
                                    ? `<div class="bg-white p-6 md:p-8 rounded-2xl border border-stone-200 shadow-sm">
                                <div class="flex items-center gap-3 mb-6">
                                    ${icon.users('w-6 h-6 text-stone-700')}
                                    <h2 class="font-display text-2xl font-bold text-stone-900">Who Should Do This ${esc(corePujaName)}?</h2>
                                </div>
                                <ul class="space-y-4">
                                    ${mapJoin(
                                      puja.whoShouldDo,
                                      (item: string) => `<li class="flex items-start gap-3 text-stone-700 text-lg leading-relaxed">
                                            <span class="flex-shrink-0 mt-1 bg-stone-100 p-1 rounded-full text-stone-700">
                                                ${icon.check('w-4 h-4 animate-pulse')}
                                            </span>
                                            <span>${esc(item)}</span>
                                        </li>`
                                    )}
                                </ul>
                            </div>`
                                    : `<div class="bg-white p-6 md:p-8 rounded-2xl border border-stone-200 shadow-sm">
                                <div class="flex items-center gap-3 mb-6">
                                    ${icon.users('w-6 h-6 text-stone-700')}
                                    <h2 class="font-display text-2xl font-bold text-stone-900">Who Should Do This ${esc(corePujaName)}?</h2>
                                </div>
                                <div class="text-stone-700 text-lg leading-relaxed prose prose-stone max-w-none">${
                                  typeof puja.whoShouldDo === 'string' && puja.whoShouldDo.trim()
                                    ? rawHtml(puja.whoShouldDo)
                                    : DEFAULT_WHO_SHOULD_DO
                                }</div>
                            </div>`
                                }
                             </div>
                            ${
                              puja.importance
                                ? `<div id="glory" class="scroll-mt-60">
                                <div class="bg-white p-6 md:p-8 rounded-2xl border border-stone-200 shadow-sm">
                                    <div class="flex items-center gap-3 mb-6 border-b border-stone-100 pb-4">
                                        ${icon.scrollText('w-6 h-6 text-stone-700')}
                                        <h2 class="font-display text-2xl font-bold text-stone-900">
                                            Spiritual Significance of ${esc(corePujaName)}
                                        </h2>
                                    </div>
                                    <div class="text-stone-600 leading-relaxed text-lg prose prose-stone max-w-none">${rawHtml(puja.importance)}</div>
                                </div>
                            </div>`
                                : ''
                            }
                            <div id="muhurat" class="scroll-mt-60">
                                <div class="bg-white p-6 md:p-8 rounded-2xl border border-stone-200 shadow-sm">
                                    <div class="flex items-center gap-3 mb-6">
                                        ${icon.calendar('w-6 h-6 text-stone-700')}
                                        <h3 class="font-display text-2xl font-bold text-stone-900">Best Days &amp; Muhurat Dates</h3>
                                    </div>
                                    <div class="bg-stone-50 p-4 rounded-xl border border-stone-100">
                                        <div class="text-lg font-semibold text-stone-900 prose prose-stone max-w-none">${
                                          rawHtml(puja.muhuratDays) || 'Every Monday &amp; Amavasya'
                                        }</div>
                                    </div>
                                </div>
                            </div>
                            <div id="process" class="scroll-mt-60">
                                    ${
                                      puja.process
                                        ? `<div class="bg-white p-6 md:p-8 rounded-2xl border border-stone-200 shadow-sm">
                                    <h2 class="font-display text-2xl font-bold text-stone-900 mb-6">
                                        ${esc(corePujaName)} – How the Process Works
                                    </h2>
                                <div class="flex flex-wrap gap-3 mb-8">
                                    ${
                                      puja.isOnline
                                        ? `<div class="flex items-center gap-1.5 bg-blue-50 border border-blue-200 text-blue-700 px-3 py-1.5 rounded-full font-semibold text-xs md:text-sm shadow-sm animate-pulse">${icon.video('w-4 h-4')} Live Online Puja</div>`
                                        : ''
                                    }
                                    ${
                                      puja.isTemple
                                        ? `<div class="flex items-center gap-1.5 bg-orange-50 border border-orange-200 text-orange-700 px-3 py-1.5 rounded-full font-semibold text-xs md:text-sm shadow-sm animate-pulse">${icon.mapPin('w-4 h-4')} Temple Visit Puja</div>`
                                        : ''
                                    }
                                    ${
                                      puja.isHome
                                        ? `<div class="flex items-center gap-1.5 bg-green-50 border border-green-200 text-green-700 px-3 py-1.5 rounded-full font-semibold text-xs md:text-sm shadow-sm animate-pulse">${icon.house('w-4 h-4')} At-Home Puja Service</div>`
                                        : ''
                                    }
                                </div>
                                ${
                                  Array.isArray(puja.process) && puja.process.length > 0
                                    ? `<div class="relative border-l-2 border-stone-200 pl-6 ml-3 space-y-8 my-4">
                                    ${mapJoin(
                                      puja.process,
                                      (step: any, index: number) => `<div class="relative">
                                            <span class="absolute -left-[35px] top-1 bg-stone-700 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold shadow-sm ring-4 ring-white">
                                                ${index + 1}
                                            </span>
                                            <h4 class="font-display text-lg font-bold text-stone-950">${esc(step.title)}</h4>
                                            <p class="text-stone-600 text-base mt-1.5 leading-relaxed">${esc(step.description)}</p>
                                        </div>`
                                    )}
                                </div>`
                                    : `<div class="text-stone-700 text-lg leading-relaxed prose prose-stone max-w-none">${rawHtml(puja.process)}</div>`
                                }
                            </div>`
                                    : ''
                                }
                            </div>
                            <div id="temple" class="scroll-mt-60">
                                <div class="bg-white p-6 md:p-8 rounded-2xl border border-stone-200 shadow-sm">
                                    <div class="flex items-center gap-3 mb-6">
                                        ${icon.building('w-6 h-6 text-stone-700')}
                                        <h3 class="font-display text-2xl font-bold text-stone-900">
                                            Spiritual Significance of ${esc(corePujaName)}
                                        </h3>
                                    </div>
                                    <div class="flex flex-col gap-4">
                                        <div>
                                            <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-stone-100 text-stone-700 text-sm font-semibold mb-3">
                                                ${icon.mapPin('w-4 h-4')} ${esc(puja.location || 'Famous Temple, India')}
                                            </div>
                                            <div class="text-stone-600 leading-relaxed text-lg prose prose-stone max-w-none">${
                                              rawHtml(puja.templeDetails) ||
                                              'This sacred temple is renowned for its powerful deity manifestations and strict adherence to Vedic rituals. Pujas performed here are believed to yield 100x results compared to regular shrines.'
                                            }</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div id="packages" class="scroll-mt-60 lg:hidden">
                                ${pricingTiers()}
                            </div>
                            ${
                              puja.audioUrl
                                ? `<div id="audio" class="scroll-mt-60 bg-white rounded-3xl p-8 shadow-sm border border-stone-200">
                                <div class="flex items-center gap-3 mb-6">
                                    <div class="w-12 h-12 rounded-2xl bg-orange-100 flex items-center justify-center">
                                        ${icon.music('w-6 h-6 text-orange-600')}
                                    </div>
                                    <h3 class="font-display text-2xl font-bold text-stone-900">
                                        Listen to ${esc(puja.title)}
                                    </h3>
                                </div>
                                <div class="bg-stone-50 p-6 rounded-2xl border border-stone-100">
                                    <audio controls class="w-full">
                                        <source src="${attr(puja.audioUrl)}" type="audio/mpeg" />
                                        Your browser does not support the audio element.
                                    </audio>
                                </div>
                            </div>`
                                : ''
                            }
                            ${
                              puja.videoUrl
                                ? `<div id="video" class="scroll-mt-60 bg-white rounded-3xl p-8 shadow-sm border border-stone-200">
                                <div class="flex items-center gap-3 mb-6">
                                    <div class="w-12 h-12 rounded-2xl bg-orange-100 flex items-center justify-center">
                                        ${icon.video('w-6 h-6 text-orange-600')}
                                    </div>
                                    <h3 class="font-display text-2xl font-bold text-stone-900">
                                        Watch ${esc(puja.title)} Video
                                    </h3>
                                </div>
                                <div class="relative rounded-2xl overflow-hidden shadow-md aspect-video max-w-3xl mx-auto border border-stone-100 bg-black">
                                    <iframe src="${attr(getEmbedUrl(puja.videoUrl))}" title="${attr(puja.title)}" class="absolute inset-0 w-full h-full" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
                                </div>
                            </div>`
                                : ''
                            }
                            <div id="reviews" class="scroll-mt-80">
                                <div class="bg-white p-6 md:p-8 rounded-2xl border border-stone-200 shadow-sm">
                                    <div class="flex items-center gap-3 mb-6">
                                        ${icon.messageSquare('w-6 h-6 text-stone-700')}
                                        <h3 class="font-display text-2xl font-bold text-stone-900">Devotee Experiences</h3>
                                    </div>
                                    <div class="grid sm:grid-cols-2 gap-4">
                                        ${mapJoin(
                                          reviews,
                                          (rev: any) => `<div class="bg-stone-50 p-5 rounded-xl border border-stone-100">
                                                <div class="flex gap-1 mb-2">
                                                    ${Array.from({ length: Number(rev.rating) || 0 })
                                                      .map(() => icon.star('w-4 h-4 fill-[#D77E1E] text-[#D77E1E]'))
                                                      .join('')}
                                                </div>
                                                <p class="text-stone-700 text-sm mb-3 italic">"${esc(rev.text)}"</p>
                                                <p class="text-stone-900 font-bold text-sm">- ${esc(rev.name)}</p>
                                            </div>`
                                        )}
                                    </div>
                                </div>
                            </div>
                            ${
                              puja.faqs && puja.faqs.length > 0
                                ? `<div id="faqs" class="scroll-mt-80 bg-white p-6 md:p-8 rounded-2xl border border-stone-200 shadow-sm">
                                    <h2 class="font-display text-2xl font-bold text-stone-900 mb-6">Common Questions About ${esc(corePujaName)}</h2>
                                    <div data-orientation="vertical" class="w-full space-y-4">
                                        ${mapJoin(puja.faqs, (faq: any) =>
                                          accordionItem(faq.question, faq.answer, {
                                            itemClass: 'bg-stone-50 border border-stone-100 px-6 rounded-xl',
                                            triggerClass: 'text-left font-semibold text-stone-900 hover:text-orange-600 py-4',
                                            contentClass: 'text-stone-600 leading-relaxed pb-4',
                                            isRichAnswer: true,
                                          })
                                        )}
                                    </div>
                                </div>`
                                : ''
                            }
                        </div>
                        <div class="hidden lg:block w-full lg:w-[35%] space-y-6 lg:sticky lg:top-[340px]">
                            <div class="bg-gradient-to-br from-orange-600 to-amber-700 text-white p-6 rounded-2xl shadow-md border border-orange-500/20 space-y-5 relative overflow-hidden">
                                <div class="absolute -right-8 -bottom-8 w-24 h-24 bg-white/10 rounded-full blur-xl pointer-events-none"></div>
                                <div class="absolute -left-8 -top-8 w-24 h-24 bg-amber-500/20 rounded-full blur-xl pointer-events-none"></div>
                                <div class="relative space-y-4">
                                    <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-sm text-xs font-black uppercase tracking-wider">
                                        ${icon.sparkles('w-3.5 h-3.5 text-yellow-300 fill-yellow-300')}
                                        Fast &amp; Secure Booking
                                    </div>
                                    <div class="space-y-1">
                                        <h4 class="font-display text-lg font-black leading-tight">
                                            Ready to perform your puja?
                                        </h4>
                                        <p class="text-white/80 text-xs leading-relaxed font-medium">
                                            Select your preference and submit Sankalp details to secure your spot.
                                        </p>
                                    </div>
                                    <div class="space-y-2.5 pt-2">
                                        <div class="flex items-center gap-2.5 text-xs font-semibold">
                                            <div class="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                                                ✓
                                            </div>
                                            <span>Personalized Sankalp (Name &amp; Gotra)</span>
                                        </div>
                                        <div class="flex items-center gap-2.5 text-xs font-semibold">
                                            <div class="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                                                ✓
                                            </div>
                                            <span>Full Video Proof Provided</span>
                                        </div>
                                        <div class="flex items-center gap-2.5 text-xs font-semibold">
                                            <div class="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                                                ✓
                                            </div>
                                            <span>Blessed Prasad Home Delivery</span>
                                        </div>
                                    </div>
                                    ${button('Book Puja Now', {
                                      className:
                                        'w-full bg-white text-orange-700 hover:bg-orange-50 hover:text-orange-850 font-black py-5 rounded-xl shadow-lg transition-transform hover:scale-[1.02]',
                                    })}
                                </div>
                            </div>
                            <div class="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm space-y-6">
                                <h3 class="font-display text-xl font-bold text-stone-900 flex items-center gap-3">
                                    ${icon.sparkles('w-5 h-5 text-saffron shrink-0')}
                                    Explore Other Pujas
                                </h3>
                                <div class="space-y-4">
                                    ${mapJoin(
                                      related,
                                      (p) => `<a class="group flex gap-4 items-center p-3 rounded-xl hover:bg-stone-50 transition-colors border border-stone-100 bg-white" href="${attr(`/puja/${p.slug}`)}">
                                            <div class="w-16 h-16 rounded-lg overflow-hidden bg-gray-50 shrink-0">
                                                <img src="${attr(p.image)}" alt="${attr(p.title)}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                            </div>
                                            <div class="min-w-0 flex-1">
                                                <h4 class="font-bold text-stone-900 text-sm group-hover:text-orange-600 transition-colors leading-snug truncate">${esc(p.title)}</h4><span class="text-xs text-orange-600 font-semibold flex items-center gap-1 mt-1">Book Now →</span>
                                            </div>
                                        </a>`
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div id="related" class="container mx-auto px-4 max-w-7xl scroll-mt-48 lg:hidden">
                    <section class="py-12 border-t border-stone-200 mt-12">
                        <h2 class="font-display text-3xl font-bold text-stone-900 mb-8 text-center">Related Pujas</h2>
                        <div class="grid sm:grid-cols-2 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
                            ${mapJoin(
                              related,
                              (p) => `<a class="group block bg-white rounded-2xl overflow-hidden shadow-sm border border-stone-200 hover:shadow-md transition-all" href="${attr(`/puja/${p.slug}`)}">
                                    <div class="aspect-[4/3] overflow-hidden bg-gray-50">
                                        <img src="${attr(p.image)}" alt="${attr(p.title)}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                    </div>
                                    <div class="p-5 text-center">
                                        <h3 class="font-bold text-lg text-stone-900 group-hover:text-orange-600 transition-colors">${esc(p.title)}</h3>
                                    </div>
                                </a>`
                            )}
                        </div>
                    </section>
                </div>
                <div class="container mx-auto px-4 max-w-7xl mt-12 mb-16">
                    <h3 class="font-display text-2xl font-bold text-stone-900 mb-6 flex items-center gap-2">
                        <span>🕉</span> Suggested Temples to Explore
                    </h3>
                    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        ${mapJoin(suggestedTemples, (temple) => renderTempleCard(temple))}
                    </div>
                </div>
            </main>
            <div class="lg:hidden">
                <div class="fixed bottom-0 left-0 right-0 bg-stone-900 border-t border-stone-800 p-4 z-50 shadow-[0_-10px_40px_rgba(0,0,0,0.3)] animate-in slide-in-from-bottom duration-500">
                    <div class="container mx-auto max-w-5xl flex items-center justify-between gap-4">
                        <div class="flex items-center gap-4 flex-1 min-w-0">
                            <div class="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center shrink-0 hidden sm:flex">
                                ${icon.zap('w-5 h-5 text-yellow-400 fill-yellow-400')}
                            </div>
                            <div class="text-white min-w-0">
                                <p class="text-xs sm:text-sm text-stone-400 uppercase tracking-wider font-bold mb-0.5 sm:mb-1">Secure Your Slot</p>
                                <p class="font-bold text-sm sm:text-lg truncate">${esc(puja.title)}</p>
                            </div>
                        </div>
                        ${button('Book Now', {
                          className:
                            'bg-[#D77E1E] hover:bg-orange-600 text-white font-bold px-8 py-6 rounded-xl shadow-lg shrink-0 text-base sm:text-lg transition-transform hover:scale-105',
                        })}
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
      image: puja.image || puja.featuredImage,
      page: {
        pageType: 'pujaDetail',
        title: puja.title,
        service: {
          name: puja.title,
          description: puja.shortDescription || puja.description || undefined,
        },
        faqsVisible: Boolean(puja.faqs && puja.faqs.length),
        faqs: puja.faqs,
      },
    },
    body,
    debug: { apiCalls: 3, related: related.length, suggestedTemples: suggestedTemples.length },
  };
};
