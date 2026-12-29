// SSR for blog detail pages (/blog/:slug, /blogs/:slug).
//
// Source of truth:
//   dynamic blog: src/pages/Blogs/BlogTemplate.tsx + GET /api/blogs/:slug
//   static blogs:  src/pages/Blogs/*.tsx + src/data/blogData.ts

import { attr, esc, jsonForScript, sanitizeRichTextSsr, stripHtmlToText } from '../html.js';
import { icon } from '../icons.js';
import { renderFooter, renderHeader } from '../shell.js';
import { fetchApi, fetchApiDetailed } from '../data.js';
import type { RenderResult } from '../types.js';

interface BlogData {
  _id?: string;
  title: string;
  slug: string;
  author?: string;
  publishDate?: string;
  readTime?: string;
  category?: string;
  tags?: string[];
  featuredImage?: string;
  excerpt?: string;
  content: string;
  faqs?: { question: string; answer: string }[];
  relatedBlogs?: { _id?: string; title: string; slug: string; featuredImage?: string; publishDate?: string }[];
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string[] | string;
  structuredData?: any;
}

const SIDEBAR_QUICK_SERVICES = [
  {
    title: 'Get Darshan Assistance',
    description: 'Guided & Seamless Entry',
    iconSvg: icon.userCheck('w-5 h-5'),
    link: '/darshan',
    color: 'bg-blue-50 text-blue-600 hover:bg-blue-100',
  },
  {
    title: 'Book a Puja',
    description: 'Perform rituals online',
    iconSvg: icon.flower2('w-5 h-5'),
    link: '/puja',
    color: 'bg-orange-50 text-orange-600 hover:bg-orange-100',
  },
  {
    title: 'Exclusive Packages',
    description: 'Complete Yatra planning',
    iconSvg: icon.gift('w-5 h-5'),
    link: '/exclusive-temple-darshan-packeges',
    color: 'bg-purple-50 text-purple-600 hover:bg-purple-100',
  },
  {
    title: 'Get Prasad',
    description: 'Delivered to your home',
    iconSvg: icon.gift('w-5 h-5'),
    link: '/prasadam',
    color: 'bg-amber-50 text-amber-600 hover:bg-amber-100',
  },
  {
    title: 'Offer Chadhava',
    description: 'offerings to deity',
    iconSvg: icon.handHeart('w-5 h-5'),
    link: '/chadhava',
    color: 'bg-rose-50 text-rose-600 hover:bg-rose-100',
  },
];

/** Processes dynamic HTML content: adds id="heading-X" to <h2> elements and collects TOC items. */
function extractTocAndProcessContent(htmlContent: string): { processedContent: string; toc: { id: string; text: string }[] } {
  const toc: { id: string; text: string }[] = [];
  let headingIndex = 0;

  const processedContent = htmlContent.replace(/<h2([^>]*)>([\s\S]*?)<\/h2>/gi, (match, attrs, innerText) => {
    const id = `heading-${headingIndex++}`;
    const cleanText = innerText.replace(/<[^>]+>/g, '').trim();
    toc.push({ id, text: cleanText });

    // Preserves existing id attribute if present, otherwise injects id
    if (/id=["'][^"']*["']/i.test(attrs)) {
      return `<h2${attrs}>${innerText}</h2>`;
    }
    return `<h2 id="${id}"${attrs}>${innerText}</h2>`;
  });

  return { processedContent, toc };
}

import staticBlogContents from '../data/staticBlogContents.json' with { type: 'json' };

export const renderBlogDetail = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | { status: 404 } | null> => {
  const match = pathname.match(/^\/(?:blog|blogs)\/(.+)$/);
  if (!match) return null;
  const slug = match[1].replace(/^\/?blogs?\//i, "").replace(/^\/+|\/+$/g, "");
  if (!slug) return null;

  let blog: BlogData | null = null;
  let isDynamic = false;
  let apiConfirmedNotFound = false;

  // 1. Try fetching dynamic blog from API
  try {
    const rawData = await fetchApiDetailed<any>(`/api/blogs/${slug}`);
    if (rawData.data && rawData.data.success && rawData.data.data && rawData.data.data.title) {
      blog = rawData.data.data;
      isDynamic = true;
    } else if (rawData.status === 404 || (rawData.data && rawData.data.success === false)) {
      apiConfirmedNotFound = true;
    }
  } catch (err) {
    console.warn(`API fetch error in blog detail SSR for ${slug}:`, err);
  }

  // 2. Fallback to static blog content dictionary if dynamic API returned 404
  if (!blog && (staticBlogContents as any)[slug]) {
    const staticData = (staticBlogContents as any)[slug];
    // Some entries carry the template placeholders "Blog" / "Blog Description" instead of
    // real SEO fields; treat those as unset so the title and content are used instead.
    const placeholder = (v: unknown) => (typeof v === 'string' && /^blog( description)?$/i.test(v.trim()) ? undefined : v);
    blog = {
      title: staticData.title,
      slug,
      content: staticData.content,
      seoTitle: placeholder(staticData.seoTitle) as string | undefined,
      seoDescription: placeholder(staticData.seoDescription) as string | undefined,
      // Only feeds the meta description fallback below: the first real paragraph (the
      // content opens with table-of-contents markup).
      excerpt: ([...String(staticData.content).matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)]
        .map((m) => stripHtmlToText(m[1]).trim())
        .find((t) => t.length > 60) || '').slice(0, 160),
      author: 'Naman Darshan Team',
      publishDate: '2026-02-01',
      readTime: '10 min read',
      category: 'Spiritual',
    };
  }

  // 3. Fallback to API recent blogs for sidebar if needed
  let recentBlogs: any[] = [];
  try {
    const recentRes = await fetchApi<any>('/api/blogs?limit=3');
    if (recentRes && recentRes.success && Array.isArray(recentRes.data)) {
      recentBlogs = recentRes.data;
    }
  } catch {
    // optional sidebar data
  }

  // 3. Return 404 if API confirmed not found, or null on network error (falls back to CSR)
  if (!blog) {
    if (apiConfirmedNotFound && !(staticBlogContents as any)[slug]) {
      return { status: 404 };
    }
    return null;
  }

  const { processedContent, toc } = extractTocAndProcessContent(blog.content || '');

  const rawTitle = blog.seoTitle || blog.title || 'Naman Darshan Blog';
  const pageTitle =
    blog.title && rawTitle.trim().toLowerCase() === blog.title.trim().toLowerCase()
      ? `${rawTitle.trim()} | Naman Darshan`
      : rawTitle;
  const pageDescription = blog.seoDescription || (blog.excerpt ? stripHtmlToText(blog.excerpt) : '') || `Read about ${blog.title} on Naman Darshan.`;
  const keywords = Array.isArray(blog.seoKeywords)
    ? blog.seoKeywords.join(', ')
    : blog.seoKeywords || `${blog.title}, Temple Blog, Naman Darshan`;
  const featuredImg = blog.featuredImage || 'https://namandarshan.com/assets/logo.png';

  const formattedDate = blog.publishDate
    ? new Date(blog.publishDate).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : 'Recently Published';

  const body = `<div class="min-h-screen flex flex-col bg-background">
    ${renderHeader(pathname, search)}
    <main class="flex-grow pt-36 md:pt-48 lg:pt-52 pb-16">
      <div class="container mx-auto px-4 max-w-7xl">
        <nav class="flex items-center gap-2 text-sm text-stone-500 overflow-x-auto py-2 whitespace-nowrap scrollbar-none mb-6">
          <a href="/" class="hover:text-orange-600 transition-colors flex items-center gap-1">
            ${icon.home('w-3.5 h-3.5')} Home
          </a>
          <span class="text-stone-300">/</span>
          <a href="/blogs" class="hover:text-orange-600 transition-colors">Blogs</a>
          <span class="text-stone-300">/</span>
          <span class="text-stone-900 font-medium truncate max-w-[200px] md:max-w-[400px]">${esc(blog.title)}</span>
        </nav>

        <div class="mb-8">
          <div class="flex flex-wrap items-center gap-2 md:gap-3 mb-4">
            <span class="px-3 py-1 bg-orange-100 text-orange-700 font-medium text-xs md:text-sm rounded-full flex items-center gap-1.5 shadow-sm">
              ${icon.sparkles('w-3.5 h-3.5 text-orange-600')}
              ${esc(blog.category || 'Spiritual')}
            </span>
          </div>

          <h1 class="font-display text-3xl md:text-5xl lg:text-6xl font-bold text-stone-900 leading-tight md:leading-tight mb-6">
            ${esc(blog.title)}
          </h1>

          <div class="flex flex-wrap items-center justify-between gap-4 py-4 border-y border-stone-200 text-xs md:text-sm text-stone-600">
            <div class="flex items-center gap-6">
              <div class="flex items-center gap-2">
                ${icon.user('w-4 h-4 text-orange-600')}
                <span class="font-medium text-stone-900">${esc(blog.author || 'Naman Darshan Team')}</span>
              </div>
              <div class="flex items-center gap-2">
                ${icon.calendar('w-4 h-4 text-orange-600')}
                <span>${esc(formattedDate)}</span>
              </div>
              <div class="flex items-center gap-2">
                ${icon.clock('w-4 h-4 text-orange-600')}
                <span>${esc(blog.readTime || '5 min read')}</span>
              </div>
            </div>
          </div>
        </div>

        ${
          blog.featuredImage
            ? `<div class="mb-10 rounded-2xl overflow-hidden shadow-lg border border-stone-100 max-h-[500px]">
                <img src="${attr(blog.featuredImage)}" alt="${attr(blog.title)}" class="w-full h-full object-cover" />
              </div>`
            : ''
        }

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div class="lg:col-span-8 flex flex-col">
            ${
              toc.length > 0
                ? `<div class="lg:hidden mb-8 bg-orange-50/60 rounded-xl p-5 border border-orange-100">
                    <h3 class="font-bold text-stone-900 text-base mb-3 flex items-center gap-2">
                      ${icon.compass('w-4 h-4 text-orange-600')} Table of Contents
                    </h3>
                    <nav class="space-y-1.5">
                      ${toc
                        .map(
                          (item) => `<a href="#${attr(item.id)}" class="block text-sm text-stone-700 hover:text-orange-600 transition-colors py-1">
                            ${esc(item.text)}
                          </a>`
                        )
                        .join('')}
                    </nav>
                  </div>`
                : ''
            }

            <div class="prose prose-stone max-w-none prose-headings:font-display prose-headings:font-bold prose-h2:text-2xl md:prose-h2:text-3xl prose-h2:text-stone-900 prose-h2:mt-10 prose-h2:mb-4 prose-p:text-stone-700 prose-p:leading-relaxed prose-p:mb-6 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mb-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:mb-6 [&_li]:mb-2 [&_li]:text-stone-700 prose-li:text-stone-700 prose-img:rounded-xl prose-a:text-orange-600 hover:prose-a:underline font-serif text-base md:text-lg">
              ${sanitizeRichTextSsr(processedContent)}
            </div>

            ${
              blog.tags && blog.tags.length > 0
                ? `<div class="mt-10 pt-6 border-t border-stone-200 flex flex-wrap items-center gap-2">
                    <span class="text-sm font-semibold text-stone-700 flex items-center gap-1.5 mr-2">
                      ${icon.tag('w-4 h-4 text-orange-600')} Tags:
                    </span>
                    ${blog.tags
                      .map(
                        (tag) => `<span class="px-3 py-1 bg-stone-100 text-stone-600 text-xs rounded-full hover:bg-stone-200 transition-colors">
                          #${esc(tag)}
                        </span>`
                      )
                      .join('')}
                  </div>`
                : ''
            }

            <div class="mt-10 p-6 bg-stone-100 rounded-2xl flex flex-col md:flex-row items-center md:items-start gap-4 text-center md:text-left">
              <div class="w-14 h-14 bg-orange-600 text-white rounded-full flex items-center justify-center font-bold text-xl flex-shrink-0">
                ${esc((blog.author || 'Naman Darshan Team').charAt(0))}
              </div>
              <div>
                <h4 class="font-bold text-stone-900 text-lg mb-1">${esc(blog.author || 'Naman Darshan Team')}</h4>
                <p class="text-stone-600 text-sm leading-relaxed">
                  Dedicated to sharing authentic spiritual knowledge, temple heritage, and Vedic traditions across India.
                </p>
              </div>
            </div>

            ${
              blog.faqs && blog.faqs.length > 0
                ? `<div class="mt-12 pt-8 border-t border-stone-200">
                    <h2 class="font-display text-2xl font-bold text-stone-900 mb-6">Frequently Asked Questions</h2>
                    <div class="space-y-4">
                      ${blog.faqs
                        .map(
                          (faq) => `<div class="bg-stone-50 rounded-xl p-5 border border-stone-200/60">
                            <h3 class="font-bold text-stone-900 text-base mb-2">${esc(faq.question)}</h3>
                            <div class="text-stone-600 text-sm leading-relaxed">${sanitizeRichTextSsr(faq.answer)}</div>
                          </div>`
                        )
                        .join('')}
                    </div>
                  </div>`
                : ''
            }
          </div>

          <aside class="lg:col-span-4">
            <div class="sticky top-32 space-y-8">
              ${
                toc.length > 0
                  ? `<div class="bg-white rounded-2xl p-6 border border-stone-200/80 shadow-sm space-y-6">
                      <h3 class="font-bold text-stone-900 text-lg flex items-center gap-2 border-b border-stone-100 pb-3">
                        ${icon.compass('w-5 h-5 text-orange-600')} Table of Contents
                      </h3>
                      <nav class="space-y-2 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
                        ${toc
                          .map(
                            (item) => `<a href="#${attr(item.id)}" class="block text-sm text-stone-600 hover:text-orange-600 hover:translate-x-1 transition-all py-1.5 border-b border-stone-50 last:border-0 truncate font-sans">
                              ${esc(item.text)}
                            </a>`
                          )
                          .join('')}
                      </nav>
                    </div>`
                  : ''
              }

              <div class="bg-white rounded-2xl shadow-sm p-6 border border-stone-100">
                <h3 class="font-display text-xl font-bold text-stone-900 mb-6 pb-2 border-b border-stone-100">
                  Quick Services
                </h3>
                <div class="space-y-3">
                  ${SIDEBAR_QUICK_SERVICES.map(
                    (item) => `<a href="${attr(item.link)}" class="flex items-center gap-4 p-4 rounded-xl transition-all duration-300 group hover:shadow-md ${item.color}">
                      <div class="bg-white p-2 rounded-lg shadow-sm group-hover:scale-110 transition-transform">
                        ${item.iconSvg}
                      </div>
                      <div class="flex flex-col"><span class="font-bold text-stone-900 group-hover:text-stone-700 transition-colors">${esc(item.title)}</span><span class="text-xs text-stone-600">${esc(item.description)}</span></div>
                      ${icon.chevronRight('w-4 h-4 ml-auto text-stone-400 group-hover:translate-x-1 transition-transform')}
                    </a>`
                  ).join('')}
                </div>
              </div>

              ${
                recentBlogs.length > 0
                  ? `<div class="bg-white rounded-2xl shadow-sm p-6 border border-stone-100">
                      <h3 class="font-display text-xl font-bold text-stone-900 mb-6 pb-2 border-b border-stone-100">
                        Recent Blogs
                      </h3>
                      <div class="space-y-4">
                        ${recentBlogs
                          .filter((rb) => rb.slug !== slug)
                          .slice(0, 3)
                          .map(
                            (rb) => `<a href="/blog/${attr(rb.slug)}" class="flex gap-3 group">
                              ${
                                rb.featuredImage
                                  ? `<img src="${attr(rb.featuredImage)}" alt="${attr(rb.title)}" class="w-16 h-16 rounded-lg object-cover flex-shrink-0" />`
                                  : ''
                              }
                              <div class="flex flex-col justify-center">
                                <h4 class="font-bold text-sm text-stone-900 group-hover:text-orange-600 transition-colors line-clamp-2">
                                  ${esc(rb.title)}
                                </h4>
                              </div>
                            </a>`
                          )
                          .join('')}
                      </div>
                    </div>`
                  : ''
              }
            </div>
          </aside>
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
      keywords,
      image: featuredImg,
      page: {
        pageType: 'article',
        // The article headline must match the visible H1, not the SEO title.
        title: blog.title,
        datePublished: blog.publishDate || undefined,
        author: { type: 'Person', name: blog.author || 'Naman Darshan Team' },
        faqsVisible: Boolean(blog.faqs && blog.faqs.length),
        faqs: blog.faqs,
      },
      // Admin CMS JSON-LD. When valid it is the page's only structured data.
      manualSchema: isDynamic ? blog.structuredData : undefined,
    },
    body,
    // jsonForScript: CMS fields (structuredData holds a whole "<script>…</script>")
    // must not be able to close this bootstrap tag early.
    bootstrap: isDynamic ? `window.__INITIAL_BLOG_DATA__ = ${jsonForScript(blog)};` : undefined,
  };
};
