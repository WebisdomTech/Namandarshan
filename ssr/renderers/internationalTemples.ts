// SSR for /international-temples and /international-temples/:slug
//   src/pages/InternationalTemple.tsx
//
// Data comes from the same endpoints the page calls: GET /api/darshan/:slug,
// falling back to /api/temples/:slug, and — when no slug is present — the first
// /api/darshan record whose seoKeywords mention "international".
//
// Two pieces of first-paint state are reproduced exactly:
//   BOOKING_GLOBALLY_DISABLED is true in the page, so every booking CTA and the
//   <BookingModal> are absent here too.
//   The FAQ accordion is closed, matching src/components/ui/accordion.tsx.
//
// One deliberate difference: the page wraps most sections in <RevealOnScroll>,
// which renders `{isVisible ? children : null}` — the content does not exist in
// the DOM until an IntersectionObserver fires on scroll. Server markup renders
// the revealed state so the page's real content is present for crawlers, which
// is the whole point of server-rendering it. See the note in the migration
// report; a non-scrolling parity check will report the below-fold headings as
// "extra" in SSR.

import { attr, esc, sanitizeRichTextSsr, stripHtmlToText } from '../html.js';
import { icon } from '../icons.js';
import { renderFooter, renderHeader } from '../shell.js';
import { renderShareGuide } from '../components/shareGuide.js';
import { accordionItem } from './shared.js';
import { fetchApi, unwrap } from '../data.js';
import type { RenderResult } from '../types.js';

/** src/pages/InternationalTemple.tsx — split on newlines, drop blanks. */
const parseList = (text?: string): string[] =>
  text ? text.split('\n').filter((l) => l.trim()) : [];

/** "Title : Description" lines, else a numbered fallback. */
const parseKeyVal = (text?: string): Array<{ title: string; text: string }> => {
  const lines = parseList(text);
  if (lines.length === 0) return [];
  if (lines.some((line) => line.includes(':'))) {
    return lines.map((line) => {
      const [title, ...desc] = line.split(':');
      return { title: title?.trim(), text: desc.join(':')?.trim() || '' };
    });
  }
  return lines.map((line, i) => ({ title: `Point ${i + 1}`, text: line }));
};

/** Enforces Jyotirlinga capitalisation, as the page does. */
const fixCase = (text?: string): string =>
  text ? text.replace(/jyotirlinga/gi, 'Jyotirlinga') : text || '';

/** The five icons the essence cards cycle through. */
const ESSENCE_ICONS = [
  () => icon.heart('w-5 h-5 text-red-500'),
  () => icon.users('w-5 h-5 text-orange-500'),
  () => icon.star('w-5 h-5 text-yellow-500'),
  () => icon.mapPin('w-5 h-5 text-blue-500'),
  () => icon.music('w-5 h-5 text-green-500'),
];

/** RevealOnScroll in its revealed state. */
const reveal = (children: string, delay = 0): string =>
  `<div class="duration-1000 ease-out animate-in fade-in slide-in-from-bottom-[50px] opacity-100" style="animation-duration:1000ms;animation-delay:${delay}ms;opacity:1">${children}</div>`;

const star = (cls: string): string => icon.star(cls);

const fetchTemple = async (slug: string | null): Promise<any | null> => {
  if (slug) {
    const darshan = unwrap<any>(await fetchApi<any>(`/api/darshan/${slug}`));
    if (darshan && darshan.name) return darshan;
    const temple = unwrap<any>(await fetchApi<any>(`/api/temples/${slug}`));
    if (temple && temple.name) return temple;
  }
  const all = await fetchApi<any>('/api/darshan');
  const list: any[] = Array.isArray(all) ? all : all?.data || [];
  if (!list.length) return null;
  return (
    list.find((t) => (t.seoKeywords || '').toLowerCase().includes('international')) ||
    list.find((t) => (t.name || '').includes('Haveli') || (t.location || '').includes('Dubai')) ||
    null
  );
};

export const renderInternationalTemple = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | null> => {
  const match = pathname.match(/^\/international-temples(?:\/([^/]+))?$/);
  if (!match) return null;
  const slug = match[1] || null;

  const temple = await fetchTemple(slug);
  if (!temple || !temple.name) return null;

  const heroImage = temple.image || '/IMG_3561.PNG';
  const heroSubtitle = temple.subTitle || 'A Spiritual Home for Devotees';

  const introText = parseList(temple.description);
  const introHighlights: string[] = Array.isArray(temple.introHighlights)
    ? temple.introHighlights
    : temple.introHighlights
      ? String(temple.introHighlights)
          .split(',')
          .map((h: string) => h.trim())
          .filter(Boolean)
      : [
          'Peaceful darshan atmosphere',
          'Cultural & devotional gatherings',
          'Family-friendly spiritual space',
        ];

  const essenceTitle = temple.structureTitle || 'Spiritual Essence';
  const essenceDesc =
    temple.structureDesc || 'Discover the unique spiritual significance and architecture.';
  const essencePoints: string[] =
    temple.structurePoints && temple.structurePoints.length > 0
      ? temple.structurePoints
      : parseList(temple.historyArchitectureDesc);
  const essenceFooter =
    temple.structureFooter ||
    'Devotees feel not like visitors — but like guests in the divine home.';

  const experienceTitle = temple.experienceTitle || 'Darshan Experience';
  const experienceDesc = temple.experienceDesc || 'A personal and soulful darshan experience.';
  const experienceSections: Array<{ title: string; text: string }> =
    temple.experienceSections && temple.experienceSections.length > 0
      ? temple.experienceSections
      : parseKeyVal(temple.religiousSignificanceDesc).length > 0
        ? parseKeyVal(temple.religiousSignificanceDesc)
        : [
            {
              title: 'Experience',
              text: temple.religiousSignificanceDesc || 'Experience divine peace.',
            },
          ];

  const whyVisitTitle = temple.whyVisitTitle || `Why Visit ${temple.name}?`;
  const whyVisitPoints = parseList(temple.surroundingsDesc);
  const whyVisitFooter =
    temple.whyVisitFooter || `${temple.name} stands as a bridge between devotion and modern life.`;

  const hasVisitorGuide = temple.visitorGuide && temple.visitorGuide.length > 0;

  // The fixed fallback list, used only when the record carries no visitorGuide.
  const visitorPoints: Array<{ label: string; text: string; iconSvg: string }> = [];
  if (temple.darshanTimings || (temple.schedule && temple.schedule.length > 0)) {
    visitorPoints.push({
      label: 'Darshan Timings',
      text:
        temple.darshanTimings ||
        (temple.schedule || [])
          .map((s: any) => `${s.label ? s.label.replace(/:+$/, '') : ''}: ${s.time}`)
          .join(', '),
      iconSvg: icon.clock('w-5 h-5 text-gray-400'),
    });
  }
  if (temple.entryFee) {
    visitorPoints.push({
      label: 'Entry Fee',
      text: temple.entryFee,
      iconSvg: icon.info('w-5 h-5 text-gray-400'),
    });
  }
  if (temple.connectivity) {
    visitorPoints.push({
      label: 'How to reach the temple',
      text: temple.connectivity,
      iconSvg: icon.mapPin('w-5 h-5 text-gray-400'),
    });
  }
  if (temple.notableEvents) {
    visitorPoints.push({
      label: 'Events',
      text: temple.notableEvents,
      iconSvg: icon.calendar('w-5 h-5 text-gray-400'),
    });
  }

  const faqs: Array<{ q: string; a: string }> =
    temple.faqs && temple.faqs.length > 0
      ? temple.faqs.map((f: any) => ({ q: f.question, a: f.answer }))
      : [
          {
            q: 'Is this temple open to all?',
            a: 'Yes, devotees from all backgrounds are welcome.',
          },
        ];

  const reviews: any[] = temple.reviews || [];
  const avgRating = reviews.length
    ? (
        reviews.reduce((acc: number, r: any) => acc + Number(r.rating), 0) / reviews.length || 5
      ).toFixed(1)
    : null;

  let pageTitle = `${temple.name || 'Temple'} Request Darshan Assistance Booking`;
  if (slug?.includes('ram-mandir')) {
    pageTitle = 'Ayodhya Ram Mandir Request Darshan Assistance Booking';
  } else if (slug?.includes('somnath-jyotirlinga')) {
    pageTitle = 'Somnath Temple Request Darshan Assistance Booking Jyotirlinga';
  } else if (temple.seoTitle && temple.seoTitle.includes('Booking')) {
    pageTitle = temple.seoTitle.replace(' | Guided Darshan Assistance', '');
  }

  const body = `<div class="min-h-screen bg-stone-50 pt-36 md:pt-48 lg:pt-52">
    ${renderHeader(pathname, search)}

    <main>
                <div class="container mx-auto px-4 mb-4">
                    <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-4 rounded-2xl shadow-sm border border-stone-100">
                        <nav class="flex items-center space-x-2 text-sm text-stone-500">
                            <a href="/" class="hover:text-primary transition-colors">Home</a>
                            <span>/</span>
                            <span class="text-primary font-medium">International Temple</span>
                        </nav>
                        ${renderShareGuide()}
                    </div>
                </div>

                <section class="relative h-[50vh] md:h-[70vh] flex items-center justify-center overflow-hidden bg-slate-900">
                    <div class="absolute inset-0">
                        <img src="${attr(heroImage)}" alt="${attr(temple.name)}" class="w-full h-full object-cover opacity-60" />
                        <div class="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent"></div>
                    </div>
                    <div class="relative z-10 container mx-auto px-4 text-center mt-28 md:mt-32">
                        ${reveal(`<div class="inline-flex items-center justify-center gap-2 bg-white/10 backdrop-blur-md px-4 py-2 rounded-full text-white/90 text-sm mb-6 border border-white/20">
                                ${icon.mapPin('w-4 h-4')}
                                ${esc(temple.location)}
                            </div>
                            <h1 class="text-3xl md:text-5xl lg:text-6xl font-serif font-bold text-white mb-4 md:mb-6 leading-tight">
                                ${esc(temple.name)}
                            </h1>
                            <p class="text-lg md:text-2xl text-stone-200 font-light max-w-3xl mx-auto mb-6 md:mb-8 px-4">
                                ${esc(fixCase(heroSubtitle))}
                            </p>`)}
                    </div>
                </section>

                <section class="py-12 md:py-24 container mx-auto px-6">
                    <div class="max-w-4xl mx-auto">
                        ${reveal(`<div class="space-y-6 text-lg text-stone-700 leading-relaxed">
                                ${introText.map((p) => `<p>${sanitizeRichTextSsr(p)}</p>`).join('')}
                            </div>

                            <div class="mt-10 grid md:grid-cols-3 gap-6">
                                ${introHighlights
                                  .map(
                                    (highlight) => `<div class="flex items-center gap-3 bg-white p-4 rounded-xl shadow-sm border border-stone-100">
                                        ${icon.circleCheck('w-5 h-5 text-amber-600 flex-shrink-0')}
                                        <span class="font-medium text-stone-800">${esc(highlight)}</span>
                                    </div>`
                                  )
                                  .join('')}
                            </div>`)}
                    </div>
                </section>

                <section class="py-12 md:py-20 bg-[#fff8f0] px-4">
                    <div class="container mx-auto px-4">
                        ${reveal(`<div class="text-center max-w-3xl mx-auto mb-16">
                                <h2 class="text-2xl md:text-4xl font-serif font-bold text-[#8B4513] mb-4 md:mb-6">
                                    ${esc(essenceTitle)}
                                </h2>
                                <p class="text-lg text-stone-600">
                                    ${esc(essenceDesc)}
                                </p>
                            </div>

                            <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
                                ${essencePoints
                                  .map(
                                    (text, idx) => `<div class="bg-white p-8 rounded-2xl shadow-md border-b-4 border-amber-500 hover:shadow-xl transition-shadow">
                                        <div class="bg-amber-50 w-12 h-12 rounded-full flex items-center justify-center mb-6">
                                            ${ESSENCE_ICONS[idx % 5]()}
                                        </div>
                                        <p class="text-stone-700 font-medium leading-relaxed">
                                            ${esc(text)}
                                        </p>
                                    </div>`
                                  )
                                  .join('')}
                            </div>

                            <p class="text-center mt-12 text-xl font-serif italic text-amber-700">
                                ${esc(`"${essenceFooter}"`)}
                            </p>`)}
                    </div>
                </section>

                <section class="py-12 md:py-20 container mx-auto px-6">
                    ${reveal(`<div class="text-center max-w-3xl mx-auto mb-16">
                            <h2 class="text-2xl md:text-4xl font-serif font-bold text-stone-900 mb-4 md:mb-6">
                                ${esc(experienceTitle)}
                            </h2>
                            <p class="text-lg text-stone-600">
                                ${esc(experienceDesc)}
                            </p>
                        </div>

                        <div class="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
                            ${experienceSections
                              .map(
                                (section, idx) => `<div class="flex gap-6 group">
                                    <div class="w-12 h-12 rounded-full bg-stone-100 flex items-center justify-center shrink-0 group-hover:bg-amber-100 transition-colors">
                                        <span class="text-xl font-serif font-bold text-stone-400 group-hover:text-amber-600">
                                            ${idx + 1}
                                        </span>
                                    </div>
                                    <div>
                                        <h3 class="text-xl font-bold text-stone-900 mb-3 group-hover:text-amber-700 transition-colors">
                                            ${esc(section.title)}
                                        </h3>
                                        <p class="text-stone-600 leading-relaxed">
                                            ${esc(section.text)}
                                        </p>
                                    </div>
                                </div>`
                              )
                              .join('')}
                        </div>`)}
                </section>

                <section class="py-12 md:py-20 bg-stone-900 text-stone-200 px-4">
                    <div class="container mx-auto">
                        <div class="grid lg:grid-cols-2 gap-10 md:gap-16 max-w-6xl mx-auto">
                            ${reveal(`<h3 class="text-2xl md:text-3xl font-serif font-bold text-amber-500 mb-8">
                                    ${esc(whyVisitTitle)}
                                </h3>
                                <ul class="space-y-6">
                                    ${whyVisitPoints
                                      .map(
                                        (point) => `<li class="flex items-start gap-4">
                                            <div class="w-2 h-2 rounded-full bg-amber-500 mt-2.5 shrink-0"></div>
                                            <span class="text-lg text-stone-300">${esc(point)}</span>
                                        </li>`
                                      )
                                      .join('')}
                                </ul>
                                <p class="mt-8 text-amber-500/80 italic font-serif text-lg border-l-2 border-amber-500/30 pl-4">
                                    ${esc(whyVisitFooter)}
                                </p>`)}

                            ${reveal(
                              `<div class="bg-stone-800/50 p-8 rounded-2xl border border-stone-700">
                                    <h3 class="text-2xl font-serif font-bold text-white mb-8">
                                        ${esc(
                                          hasVisitorGuide
                                            ? `Visiting ${temple.name} – What to Know`
                                            : 'Visiting Information'
                                        )}
                                    </h3>
${
  hasVisitorGuide
    ? `                                    <ul class="space-y-4">
                                        ${temple.visitorGuide
                                          .map(
                                            (item: any) => `<li class="flex gap-3 items-start text-stone-300">
                                                <div class="w-2 h-2 rounded-full bg-stone-500 mt-2 shrink-0"></div>
                                                <span><strong class="text-stone-100">${esc(item.title)}:</strong> ${esc(item.text)}</span>
                                            </li>`
                                          )
                                          .join('')}
                                    </ul>${
                                      temple.visitorGuideFooter
                                        ? `
                                    <p class="mt-8 text-sm text-stone-500 italic border-t border-stone-700 pt-4">
                                        ${esc(temple.visitorGuideFooter)}
                                    </p>`
                                        : ''
                                    }`
    : `                                    <div class="space-y-6">
                                        ${visitorPoints
                                          .map(
                                            (item) => `<div class="flex items-start gap-4">
                                                <div class="mt-1">${item.iconSvg}</div>
                                                <div>
                                                    <span class="block font-bold text-stone-200 text-sm uppercase tracking-wide mb-1">
                                                        ${esc(item.label)}
                                                    </span>
                                                    <span class="text-stone-400">
                                                        ${esc(item.text)}
                                                    </span>
                                                </div>
                                            </div>`
                                          )
                                          .join('')}
                                    </div>
                                    <p class="mt-8 text-sm text-stone-500 italic border-t border-stone-700 pt-4">
                                        * Timings and events may vary during festivals.
                                    </p>`
}
                                </div>`,
                              200
                            )}
                        </div>
                    </div>
                </section>



                ${
                  reviews.length > 0
                    ? `<section class="py-12 md:py-20 bg-stone-50">
                        <div class="container mx-auto px-4 max-w-5xl">
                            <div class="text-center mb-12">
                                <h2 class="text-3xl md:text-4xl font-serif font-bold text-stone-900 mb-4">
                                    Devotee Experiences
                                </h2>
                                <div class="flex justify-center items-center gap-2">
                                    <div class="flex text-amber-500">
                                        ${Array.from({ length: 5 }, () => star('w-5 h-5 fill-current')).join('')}
                                    </div>
                                    <span class="text-stone-600 font-medium">
                                        ${esc(avgRating)}/5
                                    </span>
                                </div>
                            </div>

                            <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                                ${reviews
                                  .map(
                                    (review: any) => `<div class="bg-white p-6 rounded-xl shadow-sm border border-stone-100 hover:shadow-md transition-shadow">
                                        <div class="flex justify-between items-start mb-4">
                                            <div>
                                                <h4 class="font-bold text-stone-900">${esc(review.name)}</h4>
                                                <p class="text-xs text-stone-500">${esc(review.date)}</p>
                                            </div>
                                            <div class="flex text-amber-400">
                                                ${Array.from({ length: 5 }, (_, i) =>
                                                  star(`w-4 h-4 ${i < review.rating ? 'fill-current' : 'text-stone-200'}`)
                                                ).join('')}
                                            </div>
                                        </div>
                                        <p class="text-stone-600 text-sm leading-relaxed italic">
                                            ${esc(`"${review.comment}"`)}
                                        </p>
                                    </div>`
                                  )
                                  .join('')}
                            </div>
                        </div>
                    </section>`
                    : ''
                }

                <section class="py-12 md:py-20 bg-white">
                    <div class="container mx-auto px-4 max-w-3xl">
                        <h2 class="text-3xl md:text-4xl font-serif text-center text-stone-900 mb-12">
                            Common Questions
                        </h2>
                        <div class="w-full">
                            ${faqs
                              .map((faq) =>
                                accordionItem(faq.q, faq.a, {
                                  itemClass: 'border-b-stone-200',
                                  triggerClass:
                                    'text-left text-lg font-medium text-stone-800 hover:text-amber-600',
                                  contentClass: 'text-stone-600 text-base leading-relaxed',
                                  isRichAnswer: true,
                                })
                              )
                              .join('')}
                        </div>
                    </div>
                </section>


    </main>

    ${renderFooter()}
  </div>`;

  return {
    head: {
      title: pageTitle,
      description: fixCase(temple.seoDescription || (temple.description ? stripHtmlToText(temple.description) : '')),
      canonical,
      keywords: temple.seoKeywords || `${temple.name}, International Temple`,
      image: heroImage,
    },
    body,
    debug: { slug: temple.slug || '(default)', reviews: reviews.length, faqs: faqs.length },
  };
};
