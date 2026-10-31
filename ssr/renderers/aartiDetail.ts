import { attr, esc, sanitizeRichTextSsr, stripHtmlToText } from '../html.js';
import { icon } from '../icons.js';
import { renderShareGuide } from '../components/shareGuide.js';
import { renderFooter, renderHeader } from '../shell.js';
import { fetchApi } from '../data.js';
import { accordionItem } from './shared.js';
import type { RenderResult } from '../types.js';

export const renderAartiDetail = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | null> => {
  const match = pathname.match(/^\/bhajan-aarti\/([^/]+)/);
  if (!match) return null;
  const slug = match[1];

  const payload = await fetchApi<any>(`/api/aarti/${slug}`);
  if (!payload || !payload.data) return null;

  const aarti = payload.data;
  
  // Defaulting to Hindi for SSR
  const isHindi = true;
  
  const titleText = isHindi 
      ? (aarti.title?.hindi || aarti.title?.english || '').replace(/\bLyrics\b/gi, "लिरिक्स").trim()
      : (aarti.title?.english || aarti.title?.hindi || '');

  const aboutText = isHindi ? (aarti.about?.hindi || '') : (aarti.about?.english || '');

  const pageTitle = aarti.seoTitle || titleText;
  const pageDescription = aarti.seoDescription || (aboutText ? stripHtmlToText(aboutText) : '');

  const body = `<div class="min-h-screen bg-stone-50 font-sans">
    ${renderHeader(pathname, search)}

    <main class="pt-36 md:pt-48 lg:pt-52 pb-12">
      <div class="container mx-auto px-4 mb-6">
        <nav class="flex items-center text-sm font-medium text-stone-500 mb-8 whitespace-nowrap overflow-x-auto pb-2">
          <a href="/" class="hover:text-orange-600 transition-colors flex items-center gap-2">Home</a>
          ${icon.chevronRight('w-4 h-4 mx-2')}
          <a href="/bhajan-aarti" class="hover:text-orange-600 transition-colors">Bhajans & Aarti</a>
          ${icon.chevronRight('w-4 h-4 mx-2')}
          <span class="text-stone-900 truncate max-w-[200px] md:max-w-md">${esc(titleText)}</span>
        </nav>
      </div>

      <div class="container mx-auto px-4">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <article class="lg:col-span-8">
            <div class="bg-white rounded-[32px] overflow-hidden shadow-[0_8px_30px_rgb(0,0,0,0.04)] mb-8 border border-stone-100">
               <div class="relative h-64 md:h-96 w-full">
                  <img src="${attr(aarti.thumbnail)}" alt="${attr(titleText)}" class="w-full h-full object-cover" />
                  <div class="absolute inset-0 bg-gradient-to-t from-stone-900/80 to-transparent"></div>
                  <div class="absolute bottom-6 md:bottom-10 left-6 md:left-10 right-6">
                    <h1 class="text-3xl md:text-4xl lg:text-5xl font-black text-white leading-tight mb-4">${esc(titleText)}</h1>
                  </div>
               </div>
               
               <div class="p-6 md:p-10 text-stone-700 leading-relaxed font-serif text-lg">
                  ${sanitizeRichTextSsr(aboutText)}
               </div>
            </div>
            
            ${aarti.lyrics?.hindi ? `
            <div class="bg-orange-50 rounded-[32px] p-6 md:p-10 mb-8 border border-orange-100">
               <h2 class="text-2xl font-bold mb-6">${esc(titleText)} हिंदी लिरिक्स</h2>
               <div class="text-lg leading-loose font-serif whitespace-pre-wrap">${esc(aarti.lyrics.hindi)}</div>
            </div>` : ''}

            ${aarti.faqs?.length ? `
            <div class="bg-white rounded-[32px] p-6 md:p-10 shadow-sm border border-stone-100">
              <h2 class="text-2xl font-bold text-stone-900 mb-6 flex items-center gap-3">
                ${icon.circleHelp('w-8 h-8 text-orange-500')} Frequently Asked Questions
              </h2>
              <div class="divide-y divide-stone-100">
                ${aarti.faqs.map((f: any) => accordionItem(f.question?.hindi || f.question?.english || '', f.answer?.hindi || f.answer?.english || '', { isRichAnswer: true })).join('')}
              </div>
            </div>` : ''}
          </article>
        </div>
      </div>
    </main>

    ${renderFooter()}
  </div>`;

  return {
    head: {
      title: pageTitle,
      description: pageDescription,
      canonical,
      page: {
        pageType: 'article',
        title: titleText,
        image: aarti.thumbnail,
        // Omitted when unknown — never defaulted to a placeholder date.
        datePublished: aarti.createdAt || undefined,
        dateModified: aarti.updatedAt || undefined,
        author: { type: 'Organization', name: 'Naman Darshan' },
        faqsVisible: Boolean(aarti.faqs && aarti.faqs.length),
        faqs: aarti.faqs?.map((faq: any) => ({
          question: faq.question?.hindi || faq.question?.english || '',
          answer: faq.answer?.hindi || faq.answer?.english || '',
        })),
      },
    },
    body,
  };
};
