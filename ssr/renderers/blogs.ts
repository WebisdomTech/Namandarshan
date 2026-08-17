// SSR for the Blogs listing (/blogs, /blog).
//
// Source of truth: src/pages/Blogs/index.tsx
// API: GET /api/blogs?limit=1000, combined with src/data/blogData.ts

import { attr, esc } from '../html';
import { icon } from '../icons';
import { renderFooter, renderHeader } from '../shell';
import { fetchApi } from '../data';
import { staticBlogsSsr } from '../data/blogDataSsr';
import type { RenderResult } from '../types';

const SIDEBAR_LINKS = [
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

export const renderBlogsListing = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | null> => {
  let dynamicBlogsMapped: any[] = [];
  try {
    const rawData = await fetchApi<any>('/api/blogs?limit=1000');
    if (rawData && rawData.success && Array.isArray(rawData.data)) {
      dynamicBlogsMapped = rawData.data
        .filter((b: any) => b && b.title && b.slug)
        .map((b: any) => ({
          title: b.title,
          excerpt: b.excerpt,
          image: b.featuredImage,
          date: new Date(b.publishDate || b.createdAt).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          }),
          link: `/blog/${b.slug}`,
          readTime: b.readTime,
        }));
    }
  } catch (err) {
    console.warn('API fetch error in blogs listing SSR:', err);
  }

  const allBlogs = [...dynamicBlogsMapped, ...staticBlogsSsr];
  const sortedBlogs = [...allBlogs].sort((a, b) => {
    return new Date(b.date).getTime() - new Date(a.date).getTime();
  });

  const renderBlogCard = (blog: any, index: number): string => {
    const isSpecialImageClass = /(hanuman|krishna-janmashtami|chaitra-navratri|pink-moon|satyanarayan|vastu-shanti|graha-shanti)/.test(
      blog.link
    );
    const containerBgClass = isSpecialImageClass
      ? 'bg-[#FFF8F0] flex items-center justify-center p-4'
      : '';
    const imgObjClass = isSpecialImageClass ? 'object-contain shadow-sm' : 'object-cover';

    return `<a href="${attr(blog.link)}" class="group block bg-white rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-300 overflow-hidden border border-stone-100">
          <div class="grid md:grid-cols-3 gap-0">
            <div class="h-48 md:h-full w-full overflow-hidden ${containerBgClass}">
              <img src="${attr(blog.image)}" alt="${attr(blog.title)}" class="w-full h-full transform group-hover:scale-105 transition-transform duration-500 rounded-xl ${imgObjClass}" />
            </div>
            <div class="p-6 md:p-8 md:col-span-2 flex flex-col justify-center">
              <div class="flex items-center gap-3 text-xs md:text-sm text-stone-500 mb-3">
                <span>${esc(blog.date)}</span>
                <span class="w-1 h-1 bg-stone-300 rounded-full"></span>
                <span>${esc(blog.readTime)}</span>
              </div>
              <h2 class="font-display text-2xl font-bold text-stone-900 mb-3 group-hover:text-orange-600 transition-colors">
                ${esc(blog.title)}
              </h2>
              <p class="text-stone-600 mb-4 line-clamp-2 md:line-clamp-3 leading-relaxed">
                ${esc(blog.excerpt)}
              </p>
              <div class="mt-auto pt-4 flex items-center text-orange-600 font-medium">
                Read Full Story ${icon.arrowRight('w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform')}
              </div>
            </div>
          </div>
        </a>`;
  };

  const body = `<div class="min-h-screen flex flex-col bg-background">
    ${renderHeader(pathname, search)}
    <div class="container mx-auto px-4 py-12" style="padding-top: calc(var(--header-height, 140px) + 24px)">
      <div class="text-center mb-8">
        <h1 class="font-display text-4xl md:text-5xl font-bold text-stone-900 mb-4">
          Our Blogs
        </h1>
        <p class="text-lg text-stone-600 max-w-2xl mx-auto">
          Explore the divine history, legends, and mysteries of India's most sacred temples.
        </p>
        <div class="h-1 w-24 bg-gradient-to-r from-orange-400 to-red-500 mx-auto mt-6 rounded-full"></div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div class="lg:col-span-8 flex flex-col gap-8">
          ${sortedBlogs.map((b, idx) => renderBlogCard(b, idx)).join('')}
        </div>

        <aside class="lg:col-span-4">
          <div class="sticky top-32 space-y-8">
            <div class="bg-white rounded-2xl shadow-sm p-6 border border-stone-100">
              <h3 class="font-display text-xl font-bold text-stone-900 mb-6 pb-2 border-b border-stone-100">
                Quick Services
              </h3>
              <div class="space-y-3">
                ${SIDEBAR_LINKS.map(
                  (item) => `<a href="${attr(item.link)}" class="flex items-center gap-4 p-4 rounded-xl transition-all duration-300 group hover:shadow-md ${item.color}">
                    <div class="bg-white p-2 rounded-lg shadow-sm group-hover:scale-110 transition-transform">
                      ${item.iconSvg}
                    </div>
                    <div class="flex flex-col">
                      <span class="font-bold text-stone-900 group-hover:text-stone-700 transition-colors">${esc(item.title)}</span>
                      <span class="text-xs text-stone-600">${esc(item.description)}</span>
                    </div>
                    ${icon.chevronRight('w-4 h-4 ml-auto text-stone-400 group-hover:translate-x-1 transition-transform')}
                  </a>`
                ).join('')}
              </div>
            </div>

            <div class="bg-gradient-to-br from-orange-600 to-red-700 rounded-2xl p-8 text-white shadow-xl relative overflow-hidden group">
              <div class="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 bg-white opacity-10 rounded-full transform rotate-12 transition-transform group-hover:scale-150 duration-700"></div>
              <h3 class="font-display text-2xl font-bold mb-4 relative z-10 italic">Personalized Consultation</h3>
              <p class="text-orange-50 mb-6 relative z-10 text-sm leading-relaxed">
                Connect with our expert consultants for a detailed analysis of your spiritual journey.
              </p>
              <a href="/consultation">
                <button class="inline-flex items-center justify-center whitespace-nowrap text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 h-10 px-4 py-2 w-full bg-white text-orange-600 hover:bg-orange-50 font-bold py-6 rounded-xl shadow-lg transition-all relative z-10">
                  Book Consultation
                </button>
              </a>
            </div>
          </div>
        </aside>
      </div>
    </div>
    ${renderFooter()}
  </div>`;

  return {
    head: {
      title: 'Spiritual Blogs & Temple Stories',
      description:
        'Explore temples, darshan guides, puja services, prasad offerings, and spiritual blogs in one place.',
      canonical,
      keywords: 'Temple Blogs, Spiritual Stories, Hindu Mythology, Vedic Wisdom, Pilgrimage Guide',
    },
    body,
    bootstrap: `window.__INITIAL_BLOGS_LIST__ = ${JSON.stringify(dynamicBlogsMapped)};`,
  };
};
