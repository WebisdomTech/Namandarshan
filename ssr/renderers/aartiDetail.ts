// SSR for /bhajan-aarti/:slug
//   src/pages/Arti/ArtiDetails.tsx
//
// First-paint state reproduced exactly:
//   isHindi              = true  → every bilingual field resolves to its Hindi side
//   isLyricsExpanded     = false → the lyrics card keeps its clamp + "और पढ़ें" button
//   isRomanLyricsExpanded= false
//   loading              = false (data resolved server-side)
//
// Two CSR behaviours are reproduced rather than corrected, per the migration brief:
//
//   1. `hasContent()` returns false for a plain object, and getTranslatedAarti()
//      never flattens `englishMeaning` (it flattens about/spiritualSignificance/
//      bestTime/howToSing/deityWorshipped/teachings/benefits/festivals but not
//      that one). So the "अर्थ और अनुवाद" section never renders for any record
//      whose englishMeaning is a {hindi, english} object — which is all of them.
//      Reproduced here; see the report.
//
//   2. When a record has empty relatedAartis/relatedBhajans, the page fills the
//      sidebar with `[...allAartis].sort(() => 0.5 - Math.random()).slice(0, 3)`.
//      That is unreproducible by construction — the same defect class as
//      PujaDetails.tsx:62. 86 of 96 records carry explicit related lists and are
//      fully deterministic; the other 10 differ only in which three slugs the
//      sidebar links to. SSR picks the first three non-self records in API order.

import { attr, esc } from '../html';
import { icon } from '../icons';
import { renderFooter, renderHeader } from '../shell';
import { fetchApi, unwrap } from '../data';
import type { RenderResult } from '../types';

/** Port of hasContent() in ArtiDetails.tsx — note the object → false fallthrough. */
const hasContent = (content: any): boolean => {
  if (!content) return false;
  if (typeof content === 'string') {
    return content.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, '').trim().length > 0;
  }
  if (Array.isArray(content)) {
    return content.filter((item) => item && item.trim().length > 0).length > 0;
  }
  return false;
};

/** Port of getTranslatedAarti(raw, true) — the Hindi branch only. */
const translate = (raw: any): any => {
  if (!raw) return null;
  const t = { ...raw };

  if (Array.isArray(raw.faqs)) {
    t.faqs = raw.faqs.map((faq: any) => ({
      question:
        faq.question && typeof faq.question === 'object'
          ? faq.question.hindi || faq.question.english || ''
          : faq.question || '',
      answer:
        faq.answer && typeof faq.answer === 'object'
          ? faq.answer.hindi || faq.answer.english || ''
          : faq.answer || '',
    }));
  }

  if (t.title && typeof t.title === 'object' && t.title.hindi) {
    t.title = { ...t.title, hindi: t.title.hindi.replace(/\bLyrics\b/gi, 'लिरिक्स').trim() };
  }

  for (const field of [
    'about',
    'spiritualSignificance',
    'bestTime',
    'howToSing',
    'deityWorshipped',
    'teachings',
  ]) {
    if (raw[field] && typeof raw[field] === 'object') t[field] = raw[field].hindi || '';
  }

  for (const field of ['benefits', 'festivals']) {
    if (raw[field] && typeof raw[field] === 'object' && !Array.isArray(raw[field])) {
      t[field] = raw[field].hindi || [];
    }
  }

  return t;
};

/** Port of formatSlug(). */
const formatSlug = (s: string): string =>
  s
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

const getEmbedUrl = (url: string): string => {
  if (!url) return '';
  if (url.includes('youtube.com/embed/')) return url;
  if (url.includes('youtube.com/watch?v=')) return `https://www.youtube.com/embed/${url.split('v=')[1]?.split('&')[0]}`;
  if (url.includes('youtu.be/')) return `https://www.youtube.com/embed/${url.split('youtu.be/')[1]?.split('?')[0]}`;
  return url;
};

const isYouTubeUrl = (url: string): boolean =>
  !!url && (url.includes('youtube.com') || url.includes('youtu.be'));

const CARD_CLASS =
  'bg-white/90 backdrop-blur-md rounded-[32px] p-8 md:p-12 shadow-[0_8px_30px_rgb(0,0,0,0.015)] border border-orange-100/70 hover:shadow-[0_20px_50px_rgba(249,115,22,0.03)] hover:border-orange-200/50 transition-all duration-500';
const PROSE_CLASS =
  'text-stone-700 leading-relaxed text-lg prose prose-stone max-w-none [&_strong]:text-orange-950 [&_strong]:font-black [&_strong]:block [&_strong]:text-xl [&_strong]:mt-8 [&_strong]:mb-3 [&_strong]:border-l-4 [&_strong]:border-orange-500 [&_strong]:pl-3 [&_strong:first-of-type]:mt-2 [&_p]:mb-4';
const LYRICS_CARD_CLASS =
  'bg-gradient-to-br from-amber-50/60 via-orange-50/30 to-amber-50/50 rounded-[32px] p-8 md:p-12 shadow-[0_8px_30px_rgb(0,0,0,0.01)] border border-amber-200/50 relative group hover:shadow-[0_20px_50px_rgba(245,158,11,0.06)] hover:border-amber-300 transition-all duration-500';

const GOLD_CORNERS = `<div class="absolute top-4 left-4 w-6 h-6 border-t-2 border-l-2 border-amber-400 opacity-60 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
                    <div class="absolute top-4 right-4 w-6 h-6 border-t-2 border-r-2 border-amber-400 opacity-60 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
                    <div class="absolute bottom-4 left-4 w-6 h-6 border-b-2 border-l-2 border-amber-400 opacity-60 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
                    <div class="absolute bottom-4 right-4 w-6 h-6 border-b-2 border-r-2 border-amber-400 opacity-60 group-hover:opacity-100 transition-opacity pointer-events-none"></div>`;

/** A standard content card: gradient icon chip, H2, then raw CMS HTML. */
const htmlCard = (iconChipClass: string, iconSvg: string, heading: string, html: string): string =>
  `<div class="${attr(CARD_CLASS)}">
                    <div class="flex items-center gap-3 mb-6">
                      <div class="${attr(iconChipClass)}">
                        ${iconSvg}
                      </div>
                      <h2 class="text-2xl md:text-3xl font-black text-stone-900">
                        ${esc(heading)}
                      </h2>
                    </div>
                    <div class="${attr(PROSE_CLASS)}">${html}</div>
                  </div>`;

/** A bulleted card (benefits / festivals). */
const listCard = (iconChipClass: string, iconSvg: string, heading: string, items: string[]): string =>
  `<div class="${attr(CARD_CLASS)}">
                    <div class="flex items-center gap-3 mb-6">
                      <div class="${attr(iconChipClass)}">
                        ${iconSvg}
                      </div>
                      <h2 class="text-2xl md:text-3xl font-black text-stone-900">
                        ${esc(heading)}
                      </h2>
                    </div>
                    <ul class="space-y-4">
                      ${items
                        .map(
                          (item) =>
                            `<li class="flex items-start gap-3.5 text-stone-700 text-lg leading-relaxed group/li"><span class="w-2.5 h-2.5 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 mt-2.5 shrink-0 shadow-xs group-hover/li:scale-120 transition-transform"></span><span>${esc(item)}</span></li>`
                        )
                        .join('')}
                    </ul>
                  </div>`;

/** A lyrics card, rendered clamped with the "और पढ़ें" affordance. */
const lyricsCard = (heading: string, raw: string, variant: 'hindi' | 'roman'): string => {
  const isHtml = /<[a-z][\s\S]*>/i.test(raw);
  const innerClass =
    variant === 'hindi'
      ? 'text-stone-900 leading-relaxed text-xl md:text-2xl font-extrabold text-center prose prose-stone max-w-none [&_p]:text-center [&_p]:mb-4 [&_p]:font-extrabold [&_p]:text-stone-900 [&_p]:leading-loose [&_p]:tracking-wide'
      : 'text-stone-700 leading-relaxed text-lg md:text-xl font-semibold italic text-center prose prose-stone max-w-none [&_p]:text-center [&_p]:mb-4 [&_p]:font-semibold [&_p]:text-stone-800 [&_p]:leading-loose';
  const lineClass =
    variant === 'hindi'
      ? 'text-lg md:text-2xl font-extrabold text-stone-900 leading-loose tracking-wide'
      : 'text-lg md:text-xl font-semibold text-stone-800 leading-loose italic';

  const content = isHtml
    ? `<div class="${attr(innerClass)}">${raw}</div>`
    : `<div class="space-y-4 text-center">${raw
        .split('\n')
        .map((line) => `<p class="${attr(lineClass)}">${esc(line)}</p>`)
        .join('')}</div>`;

  return `<div class="${attr(LYRICS_CARD_CLASS)}">
                    ${GOLD_CORNERS}

                    <div class="flex items-center gap-3 mb-8">
                      <div class="w-12 h-12 rounded-2xl bg-gradient-to-br from-red-600 to-orange-500 flex items-center justify-center shadow-md shadow-orange-500/20">
                        ${icon.music('w-6 h-6 text-white')}
                      </div>
                      <h2 class="text-2xl md:text-3xl font-black text-stone-900">
                        ${esc(heading)}
                      </h2>
                    </div>

                    <div class="relative transition-all duration-500 overflow-hidden max-h-[380px]">
                      ${content}

                      <div class="absolute bottom-0 left-0 right-0 h-44 bg-gradient-to-t from-amber-50/95 via-amber-50/80 to-transparent pointer-events-none"></div>
                    </div>

                    <div class="mt-6 flex justify-center relative z-10">
                      <button class="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white font-bold text-base md:text-lg shadow-lg shadow-orange-500/25 hover:shadow-orange-500/40 transition-all duration-300 active:scale-95 cursor-pointer">
                        ${esc('और पढ़ें (Read More)')}
                        ${icon.chevronDown('w-5 h-5 animate-bounce')}
                      </button>
                    </div>
                  </div>`;
};

/** Port of getDynamicSectionHeading(section, true, aarti). */
const dynamicSectionHeading = (section: any, titleHindi: string): string => {
  const he = (section.heading?.english || '').toLowerCase();
  const hh = (section.heading?.hindi || '').toLowerCase();
  const type = (section.type || '').toLowerCase();

  if (type === 'introduction' || hh.includes('परिचय') || he.includes('introduction') || he.includes('about'))
    return `${titleHindi} के बारे में`;
  if (
    type === 'hinglish' ||
    he.includes('transliteration') ||
    he.includes('hinglish') ||
    he.includes('english lyrics')
  )
    return `${titleHindi} अंग्रेजी (Transliteration) में`;
  if (type === 'lyrics' || hh.includes('लिरिक्स') || he.includes('lyrics'))
    return `${titleHindi} हिंदी लिरिक्स`;
  if (type === 'meaning' || hh.includes('अर्थ') || he.includes('meaning') || he.includes('translation'))
    return `${titleHindi} का अर्थ और अनुवाद`;
  if (type === 'benefits' || hh.includes('लाभ') || he.includes('benefits'))
    return `${titleHindi} गाने के लाभ`;
  if (
    type === 'spiritual-message' ||
    type === 'spiritual' ||
    hh.includes('आध्यात्मिक') ||
    he.includes('spiritual') ||
    he.includes('significance')
  )
    return `${titleHindi} का आध्यात्मिक महत्व`;
  if (type === 'conclusion' || hh.includes('निष्कर्ष') || he.includes('conclusion'))
    return `${titleHindi} का निष्कर्ष`;

  return section.heading?.hindi || '';
};

/**
 * The pre-template layout, driven by `sections[]` instead of the flat fields.
 * The Hindi-mode filter drops sections without Hindi content and sections whose
 * heading points at the English/Roman side.
 */
const legacySections = (aarti: any, titleHindi: string, videoCard: string): string => {
  const filtered = (aarti.sections || []).filter((section: any) => {
    const he = (section.heading?.english || '').toLowerCase();
    const hh = (section.heading?.hindi || '').toLowerCase();
    const hasHindi =
      section.content?.hindi &&
      section.content.hindi.filter((l: string) => l && l.trim() !== '').length > 0;
    if (!hasHindi) return false;
    if (
      he.includes('english') ||
      he.includes('roman') ||
      he.includes('transliteration') ||
      hh.includes('अंग्रेजी') ||
      hh.includes('इंग्लिश')
    ) {
      return false;
    }
    return true;
  });

  let firstLyricsIndex = -1;
  filtered.forEach((section: any, idx: number) => {
    if ((section.type === 'lyrics' || section.type === 'hinglish') && firstLyricsIndex === -1) {
      firstLyricsIndex = idx;
    }
  });

  const cards = filtered
    .map((section: any, index: number) => {
      const isLyrics = section.type === 'lyrics' || section.type === 'hinglish';
      const lead = index === firstLyricsIndex ? videoCard : '';
      const lineClass = isLyrics
        ? section.type === 'lyrics'
          ? 'text-lg md:text-2xl font-extrabold text-stone-900 leading-loose tracking-wide'
          : 'text-lg md:text-xl font-semibold text-stone-800 leading-loose italic'
        : 'text-stone-700 leading-relaxed text-lg';

      const lines = (section.content?.hindi || [])
        .map((line: string) => `<p class="${attr(lineClass)}">${esc(line)}</p>`)
        .join('');

      return `${lead}<div class="${attr(
        isLyrics
          ? 'bg-gradient-to-br from-amber-50/60 via-orange-50/30 to-amber-50/50 rounded-[32px] p-8 md:p-12 shadow-[0_8px_30px_rgb(0,0,0,0.01)] border border-amber-200/50 relative overflow-hidden group hover:shadow-[0_20px_50px_rgba(245,158,11,0.06)] hover:border-amber-300 transition-all duration-500'
          : CARD_CLASS
      )}">${isLyrics ? GOLD_CORNERS : ''}
                              <div class="flex items-center gap-3 mb-8">
                                <div class="${attr(
                                  `w-12 h-12 rounded-2xl flex items-center justify-center shadow-md ${
                                    isLyrics
                                      ? 'bg-gradient-to-br from-red-600 to-orange-500 shadow-orange-500/20'
                                      : 'bg-gradient-to-br from-orange-500 to-amber-500 shadow-orange-500/20'
                                  }`
                                )}">
                                  ${isLyrics ? icon.music('w-6 h-6 text-white') : icon.sparkles('w-6 h-6 text-white')}
                                </div>

                                <div>
                                  <h2 class="text-2xl md:text-3xl font-black text-stone-900">
                                    ${esc(dynamicSectionHeading(section, titleHindi))}
                                  </h2>
                                </div>
                              </div>

                              <div class="${attr(
                                isLyrics
                                  ? 'space-y-4 text-center'
                                  : `space-y-5 text-left ${PROSE_CLASS}`
                              )}">${lines}</div>
                            </div>`;
    })
    .join('');

  return `${firstLyricsIndex === -1 ? videoCard : ''}${cards}`;
};

/** One sidebar card list (Related Aartis / Related Bhajans). */
const relatedAartiCards = (
  heading: string,
  items: any[],
  bySlug: Map<string, any>
): string => {
  if (items.length === 0) return '';
  return `<div class="bg-white rounded-[32px] p-6 shadow-sm border border-orange-100">
                <h2 class="text-xl font-black text-stone-900 mb-6 border-b pb-2">
                  ${esc(heading)}
                </h2>
                <div class="flex flex-col gap-6">
                  ${items
                    .map((item) => {
                      const isString = typeof item === 'string';
                      const slug = isString ? item : item.slug;
                      const foundRaw = isString ? bySlug.get(slug) : null;
                      const found = foundRaw ? translate(foundRaw) : null;

                      const title = found
                        ? found.title?.hindi || found.title?.english || found.title?.hindi || ''
                        : isString
                          ? formatSlug(item)
                          : typeof item.title === 'string'
                            ? item.title
                            : item.title?.english || '';
                      const deity = found
                        ? found.deity?.hindi || found.deity?.english || found.deity?.hindi || ''
                        : isString
                          ? ''
                          : typeof item.deity === 'string'
                            ? item.deity
                            : item.deity?.english || '';
                      const thumbnail = found ? found.thumbnail : isString ? '' : item.thumbnail;

                      const media = thumbnail
                        ? `<img src="${attr(thumbnail)}" alt="${attr(title)}" class="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500" />`
                        : `<div class="w-full h-full flex items-center justify-center">${icon.flame('w-10 h-10 text-orange-400')}</div>`;

                      return `<div class="bg-[#FCF8F2] rounded-3xl overflow-hidden border border-orange-100 shadow-sm flex flex-col group hover:shadow-md transition-all duration-300"><div class="h-40 overflow-hidden relative bg-amber-50">${media}</div><div class="p-5 flex-grow flex flex-col justify-between"><div><h3 class="text-base font-bold text-stone-900 mb-1 leading-snug">${esc(title)}</h3>${
                        deity
                          ? `<p class="text-orange-600 text-[10px] font-semibold mb-4 uppercase tracking-wider">${esc(deity)}</p>`
                          : ''
                      }</div><a href="${attr(`/bhajan-aarti/${slug}`)}" class="inline-flex items-center justify-center w-full py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm transition-colors duration-300">${esc('लिरिक्स पढ़ें')}</a></div></div>`;
                    })
                    .join('')}
                </div>
              </div>`;
};

/**
 * relatedTemples/relatedPujas/relatedPrasadam/relatedChadhava are empty on every
 * one of the 96 live records, so only the plain-anchor fallback branch is
 * reachable; the card branch needs the four listing endpoints the page also
 * fetches and is left out until data actually exercises it.
 */
const relatedSlugLinks = (heading: string, slugs: string[], prefix: string): string => {
  if (!slugs || slugs.length === 0) return '';
  return `<div class="bg-white rounded-[32px] p-6 shadow-sm border border-orange-100">
                <h2 class="text-xl font-black text-stone-900 mb-6 border-b pb-2">
                  ${esc(heading)}
                </h2>
                <div class="flex flex-col gap-6">
                  ${slugs
                    .map(
                      (s) =>
                        `<div class="h-full flex items-center"><a href="${attr(`${prefix}/${s}`)}" class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-orange-50 hover:bg-orange-100 text-orange-700 font-bold border border-orange-100 text-sm transition-all duration-300 shadow-xs"><span>${esc(formatSlug(s))}</span>${icon.arrowRight('w-3.5 h-3.5')}</a></div>`
                    )
                    .join('')}
                </div>
              </div>`;
};

export const renderAartiDetail = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | null> => {
  const match = pathname.match(/^\/bhajan-aarti\/([^/]+)/);
  if (!match) return null;
  // The path arrives percent-encoded, exactly as the edge sees it. Two records
  // carry Devanagari slugs, so decode before hitting the API.
  const slug = decodeURIComponent(match[1]);

  // The page redirects these two slugs before rendering anything.
  if (slug === 'maa-saraswati-aarti-om-jai-veene-wali' || slug === 'solah-shukrawar-vidhi-anusar-lyrics') {
    return null;
  }

  const [detailPayload, listPayload] = await Promise.all([
    fetchApi<any>(`/api/aarti/${slug}`),
    fetchApi<any>('/api/aarti'),
  ]);

  const raw = detailPayload && detailPayload.success ? detailPayload.data : null;
  if (!raw) return null;

  const allAartis: any[] = unwrap<any[]>(listPayload) || [];
  const bySlug = new Map<string, any>(allAartis.map((a) => [a.slug, a]));

  const aarti = translate(raw);
  const titleHindi = aarti.title?.hindi || aarti.title?.english || '';
  const titleEnglish = aarti.title?.english || '';

  // suggestedAartis / suggestedBhajans, mirroring the page's effect.
  const fallback = allAartis.filter((a) => a.slug !== raw.slug).slice(0, 3).map((a) => a.slug);
  const suggestedAartis: any[] =
    raw.relatedAartis && raw.relatedAartis.length > 0 ? raw.relatedAartis : fallback;
  const suggestedBhajans: any[] =
    raw.relatedBhajans && raw.relatedBhajans.length > 0 ? raw.relatedBhajans : fallback;

  const hasSidebarContent =
    suggestedAartis.length > 0 ||
    suggestedBhajans.length > 0 ||
    (aarti.relatedTemples || []).length > 0 ||
    (aarti.relatedPujas || []).length > 0 ||
    (aarti.relatedPrasadam || []).length > 0 ||
    (aarti.relatedChadhava || []).length > 0;

  const videoCard = aarti.videoUrl
    ? `<div class="${attr(`${CARD_CLASS} block mb-12`)}">
                    <div class="flex items-center gap-3 mb-6">
                      <div class="w-12 h-12 rounded-2xl bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center shadow-md shadow-orange-500/20">
                        ${icon.video('w-6 h-6 text-white')}
                      </div>
                      <h2 class="text-2xl md:text-3xl font-black text-stone-900">
                        ${esc(`${titleHindi} का वीडियो देखें`)}
                      </h2>
                    </div>
                    <div class="relative rounded-3xl overflow-hidden shadow-lg aspect-video w-full border border-orange-100 bg-black">
                      ${
                        isYouTubeUrl(aarti.videoUrl)
                          ? `<iframe src="${attr(getEmbedUrl(aarti.videoUrl))}" title="${attr(titleEnglish)}" class="absolute inset-0 w-full h-full" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`
                          : `<video src="${attr(aarti.videoUrl)}" controls playsinline preload="auto" class="absolute inset-0 w-full h-full object-contain"></video>`
                      }
                    </div>
                  </div>`
    : '';

  const sections: string[] = [];

  if (hasContent(aarti.about)) {
    sections.push(
      htmlCard(
        'w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center shadow-md shadow-orange-500/20',
        icon.sparkles('w-6 h-6 text-white'),
        `${titleHindi} के बारे में`,
        aarti.about
      )
    );
  }

  if (videoCard) sections.push(videoCard);

  // isHindi === true, so the Hindi card shows whenever there are Hindi lyrics and
  // the Roman card only shows when there are none.
  if (hasContent(aarti.lyricsHindi)) {
    sections.push(lyricsCard(`${titleHindi} हिंदी लिरिक्स`, aarti.lyricsHindi, 'hindi'));
  }
  if (hasContent(aarti.lyricsRoman) && !aarti.lyricsHindi) {
    sections.push(
      lyricsCard(`${titleHindi} अंग्रेजी (Transliteration) में`, aarti.lyricsRoman, 'roman')
    );
  }

  // englishMeaning is never flattened by getTranslatedAarti, so hasContent() sees
  // an object and returns false. Reproduced, not fixed — see the header note.
  if (hasContent(aarti.englishMeaning)) {
    sections.push(
      htmlCard(
        'w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center shadow-md shadow-indigo-500/20',
        icon.languages('w-6 h-6 text-white'),
        `${titleHindi} का अर्थ और अनुवाद`,
        aarti.englishMeaning
      )
    );
  }

  if (hasContent(aarti.spiritualSignificance)) {
    sections.push(
      htmlCard(
        'w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-red-500 flex items-center justify-center shadow-md shadow-orange-500/20',
        icon.flame('w-6 h-6 text-white'),
        `${titleHindi} का आध्यात्मिक महत्व`,
        aarti.spiritualSignificance
      )
    );
  }

  if (hasContent(aarti.benefits)) {
    sections.push(
      listCard(
        'w-12 h-12 rounded-2xl bg-gradient-to-br from-rose-500 to-pink-500 flex items-center justify-center shadow-md shadow-rose-500/20',
        icon.heart('w-6 h-6 text-white'),
        `${titleHindi} गाने के लाभ`,
        aarti.benefits
      )
    );
  }

  if (hasContent(aarti.bestTime)) {
    sections.push(
      htmlCard(
        'w-12 h-12 rounded-2xl bg-gradient-to-br from-sky-500 to-blue-500 flex items-center justify-center shadow-md shadow-blue-500/20',
        icon.clock('w-6 h-6 text-white'),
        `${titleHindi} गाने का सबसे अच्छा समय`,
        aarti.bestTime
      )
    );
  }

  if (hasContent(aarti.howToSing)) {
    sections.push(
      htmlCard(
        'w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center shadow-md shadow-violet-500/20',
        icon.music('w-6 h-6 text-white'),
        `${titleHindi} कैसे गाएं`,
        aarti.howToSing
      )
    );
  }

  if (hasContent(aarti.deityWorshipped)) {
    sections.push(
      htmlCard(
        'w-12 h-12 rounded-2xl bg-gradient-to-br from-teal-500 to-emerald-500 flex items-center justify-center shadow-md shadow-teal-500/20',
        icon.flame('w-6 h-6 text-white'),
        'इस भजन के माध्यम से किस देवता की पूजा की जाती है?',
        aarti.deityWorshipped
      )
    );
  }

  if (hasContent(aarti.festivals)) {
    sections.push(
      listCard(
        'w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center shadow-md shadow-teal-500/20',
        icon.calendar('w-6 h-6 text-white'),
        'इस भजन को गाने के त्यौहार और अवसर',
        aarti.festivals
      )
    );
  }

  if (hasContent(aarti.teachings)) {
    sections.push(
      htmlCard(
        'w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-yellow-500 flex items-center justify-center shadow-md shadow-orange-500/20',
        icon.award('w-6 h-6 text-white'),
        'यह भजन हमें क्या सिखाता है',
        aarti.teachings
      )
    );
  }

  if (aarti.faqs && aarti.faqs.length > 0) {
    sections.push(`<div class="${attr(CARD_CLASS)}">
                    <div class="flex items-center gap-3 mb-8">
                      <div class="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-md shadow-blue-500/20">
                        ${icon.circleHelp('w-6 h-6 text-white')}
                      </div>
                      <h2 class="text-2xl md:text-3xl font-black text-stone-900">
                        ${esc('अक्सर पूछे जाने वाले प्रश्न (FAQs)')}
                      </h2>
                    </div>
                    <div class="space-y-4">
                      ${aarti.faqs
                        .map(
                          (faq: any) =>
                            `<div class="border border-orange-100/70 rounded-2xl bg-stone-50/20 overflow-hidden shadow-xs hover:border-orange-200/60 transition-all duration-300"><h3 class="text-lg font-black text-stone-900 p-5 bg-stone-50/40 flex justify-between items-center select-none leading-snug">${esc(faq.question)}</h3><div class="p-5 border-t border-orange-50/40 text-stone-600 leading-relaxed text-base bg-white/40">${esc(faq.answer || 'Answer not available.')}</div></div>`
                        )
                        .join('')}
                    </div>
                  </div>`);
  }

  const sidebar = hasSidebarContent
    ? `<div class="w-full lg:w-[400px] shrink-0 space-y-8 lg:sticky lg:top-56">
            ${relatedAartiCards('संबंधित आरती', suggestedAartis, bySlug)}
            ${relatedAartiCards('संबंधित भजन', suggestedBhajans, bySlug)}
            ${relatedSlugLinks('Related Temples', aarti.relatedTemples || [], '/temples')}
            ${relatedSlugLinks('Related Pujas', aarti.relatedPujas || [], '/puja')}
            ${relatedSlugLinks('Related Prasadam', aarti.relatedPrasadam || [], '/prasadam')}
            ${relatedSlugLinks('Related Chadhava', aarti.relatedChadhava || [], '/chadhava')}
          </div>`
    : '';

  const audioBlock = aarti.audioUrl
    ? `<div class="flex flex-col gap-4 max-w-3xl">
                  <div class="flex items-center gap-4">
                    <button class="w-14 h-14 flex-shrink-0 bg-orange-500 hover:bg-orange-600 text-white rounded-full flex items-center justify-center transition-transform hover:scale-105 shadow-lg">
                      ${icon.play('w-6 h-6 ml-1')}
                    </button>

                    <div class="flex-grow flex items-center gap-3">
                      <span class="text-xs font-medium w-10 text-right">0:00</span>
                      <input type="range" min="0" max="100" class="w-full h-2 bg-white/30 rounded-lg appearance-none cursor-pointer accent-orange-500" value="0" />
                      <span class="text-xs font-medium w-10">0:00</span>
                    </div>
                  </div>

                  <audio src="${attr(aarti.audioUrl)}" class="hidden"></audio>
                </div>`
    : '';

  const body = `<div class="min-h-screen flex flex-col bg-[#F9F5EB] relative overflow-x-clip">
    <div class="fixed top-0 left-0 w-[500px] h-[500px] bg-gradient-to-br from-orange-200/20 to-amber-100/0 rounded-full blur-[140px] pointer-events-none"></div>
    <div class="fixed top-0 right-0 w-[600px] h-[600px] bg-gradient-to-br from-amber-200/25 to-orange-200/0 rounded-full blur-[140px] pointer-events-none"></div>
    <div class="fixed top-[40%] left-0 w-[600px] h-[600px] bg-gradient-to-tr from-orange-200/15 to-amber-100/0 rounded-full blur-[140px] pointer-events-none"></div>
    <div class="fixed bottom-0 right-0 w-[500px] h-[500px] bg-gradient-to-br from-rose-100/20 to-orange-100/0 rounded-full blur-[120px] pointer-events-none"></div>
    ${renderHeader(pathname, search)}

    <main class="flex-grow pt-40 md:pt-48 lg:pt-52 pb-16">
        <section class="container mx-auto px-4 mb-12">
          <div class="relative rounded-[40px] overflow-hidden shadow-2xl">
            <img src="${attr(aarti.thumbnail || '')}" alt="${attr(titleEnglish)}" class="w-full h-[500px] object-contain bg-stone-900" />

            <div class="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/20"></div>

            <div class="absolute bottom-0 left-0 right-0 p-8 md:p-14 text-white">
              <div class="inline-flex items-center gap-2 bg-orange-500/90 backdrop-blur-md px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.25em] mb-5">
                ${icon.flame('w-4 h-4')}

                ${esc(aarti.deity?.hindi || '')}
              </div>

              <h1 class="text-2xl md:text-4xl lg:text-5xl font-black tracking-tight leading-tight mb-4">
                ${esc(`${titleHindi} अर्थ, लाभ और आध्यात्मिक महत्व`)}
              </h1>

              <p class="text-orange-100 text-lg max-w-2xl mb-8">
                ${esc('भक्ति, श्रद्धा और आध्यात्मिक ऊर्जा से भरपूर आरती')}
              </p>

              ${audioBlock}
            </div>
          </div>
        </section>

        <section class="container mx-auto px-4 mb-10">
          <div class="flex justify-center">
            <div class="bg-white p-2 rounded-full shadow-md border border-orange-100 inline-flex items-center gap-2">
              <button class="px-6 py-3 rounded-full text-sm font-bold transition-all duration-300 bg-orange-500 text-white">
                ${esc('हिंदी')}
              </button>

              <button class="px-6 py-3 rounded-full text-sm font-bold transition-all duration-300 text-stone-600 hover:bg-orange-50">
                English
              </button>
            </div>
          </div>
        </section>

        <div class="${attr(`container mx-auto px-4 flex flex-col lg:flex-row gap-8 items-start${hasSidebarContent ? '' : ' justify-center'}`)}">
          <div class="${attr(`flex-1 w-full min-w-0${hasSidebarContent ? '' : ' max-w-4xl mx-auto'}`)}">
            ${
              aarti.isTemplate
                ? `<div class="space-y-12">
                ${sections.join('\n\n                ')}
              </div>`
                : `<div class="space-y-10">
                <div class="space-y-12">
                      ${legacySections(aarti, titleHindi, videoCard)}
                    </div>
              </div>`
            }
          </div>

          ${sidebar}
        </div>


      </main>

    ${renderFooter()}
  </div>`;

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://namandarshan.com' },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Bhajans & Aartis',
        item: 'https://namandarshan.com/bhajan-aarti',
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: aarti.title?.hindi,
        item: `https://namandarshan.com/bhajan-aarti/${aarti.slug}`,
      },
    ],
  };

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: aarti.title?.hindi,
    image: [aarti.thumbnail],
    datePublished: aarti.createdAt,
    dateModified: aarti.updatedAt,
    author: { '@type': 'Organization', name: 'Namandarshan', url: 'https://namandarshan.com' },
    publisher: {
      '@type': 'Organization',
      name: 'Namandarshan',
      logo: { '@type': 'ImageObject', url: 'https://namandarshan.com/logo.png' },
    },
    description: `${aarti.title?.hindi} के लिरिक्स, हिंदी और अंग्रेजी में, अंग्रेजी अर्थ, लाभ और आध्यात्मिक महत्व।`,
  };

  const schemas: any[] = [breadcrumbSchema, articleSchema];
  if (aarti.faqs && aarti.faqs.length > 0) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: aarti.faqs.map((faq: any) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: { '@type': 'Answer', text: faq.answer },
      })),
    });
  }
  if (aarti.audioUrl) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'AudioObject',
      name: `${aarti.title?.hindi} ऑडियो`,
      contentUrl: aarti.audioUrl,
      description: `${aarti.title?.hindi} सुनने के लिए ऑडियो ट्रैक`,
      encodingFormat: 'audio/mpeg',
    });
  }
  if (aarti.videoUrl) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'VideoObject',
      name: `${aarti.title?.hindi} वीडियो`,
      description: `${aarti.title?.hindi} वीडियो ट्रैक`,
      thumbnailUrl: [aarti.thumbnail],
      uploadDate: aarti.createdAt,
      contentUrl: aarti.videoUrl,
      embedUrl: getEmbedUrl(aarti.videoUrl),
    });
  }

  // <SEO> emits `schemas` then `structuredData`; the record ships the latter as a
  // JSON string, which the component passes through verbatim.
  const structuredData = [
    ...schemas.map((s) => `<script type="application/ld+json">${JSON.stringify(s)}</script>`),
    ...(aarti.structuredData
      ? [
          `<script type="application/ld+json">${
            typeof aarti.structuredData === 'string'
              ? aarti.structuredData
              : JSON.stringify(aarti.structuredData)
          }</script>`,
        ]
      : []),
  ].join('\n    ');

  return {
    head: {
      title: aarti.seoTitle || titleHindi,
      description: aarti.seoDescription || aarti.deity?.hindi || '',
      canonical,
      keywords: Array.isArray(aarti.seoKeywords)
        ? aarti.seoKeywords.join(', ')
        : aarti.seoKeywords || undefined,
      structuredData,
    },
    body,
    debug: { slug, related: suggestedAartis.length, sections: sections.length },
  };
};
