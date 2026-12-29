import { esc } from '../html.js';
import { container, layout } from '../components/layout.js';
import type { RenderResult } from '../types.js';

export const renderHinduCalendar = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | null> => {
  const body = layout(
    pathname,
    search,
    `<div class="min-h-screen bg-gradient-to-b from-orange-50 via-white to-amber-50">
      <main class="pt-40 md:pt-48 pb-16">
        <section class="bg-gradient-to-b from-[#FFF8EC] to-[#FAF6EE] py-12 md:py-16">
          <div class="max-w-6xl mx-auto px-4 md:px-6">
            <div class="grid lg:grid-cols-[1.15fr_0.85fr] gap-10 items-start">
              <div>
                <div class="inline-flex items-center gap-2 bg-white border border-[#F2E9D8] rounded-full px-4 py-2 text-sm text-[#6B5A4D] mb-5">
                  <span class="w-4 h-4 rounded-full bg-gray-200 animate-pulse"></span>
                  <span class="w-48 h-4 bg-gray-200 rounded animate-pulse"></span>
                </div>
                <h1 class="text-3xl md:text-5xl font-bold text-[#7A1F2B] mb-4">Today's Hindu Panchang &amp; Aaj Ki Tithi</h1>
                <div class="h-12 w-1/2 bg-gray-200 rounded animate-pulse mb-6"></div>
                <p class="text-[#6B5A4D] text-base md:text-lg leading-relaxed max-w-xl mb-6">
                  पंचांग के अनुसार आज का दिन आराधना के लिए विशेष
                  फलदायी है। आज ही अपने घर या मंदिर में पूजा बुक करें, हमारे
                  सत्यापित पंडितों द्वारा।
                </p>
                <div class="inline-flex items-center gap-2 bg-[#E3EFE9] text-[#2F5D50] font-semibold text-sm px-4 py-2 rounded-lg mb-6">
                  ✓ आज शुभ मुहूर्त उपलब्ध — सीमित स्लॉट
                </div>
              </div>
              <div class="bg-white border border-[#F2E9D8] rounded-2xl p-6 shadow-[0_8px_24px_rgba(122,31,43,0.06)]">
                <div class="flex justify-between items-center mb-4">
                  <h3 class="text-[#7A1F2B] font-bold text-lg">
                    आज का पंचांग — एक नज़र में
                  </h3>
                </div>
                <div class="grid grid-cols-2 gap-3">
                  <div class="bg-[#FAF6EE] rounded-xl p-3 h-20 animate-pulse"></div>
                  <div class="bg-[#FAF6EE] rounded-xl p-3 h-20 animate-pulse"></div>
                  <div class="bg-[#FAF6EE] rounded-xl p-3 h-20 animate-pulse"></div>
                  <div class="bg-[#FAF6EE] rounded-xl p-3 h-20 animate-pulse"></div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>`
  );

  return {
    head: {
      title: 'Naman Calendar — Hindu Panchang Today | Aaj Ki Tithi',
      description: 'Naman Calendar — Your daily Hindu Panchang with Tithi, Nakshatra, Yoga, Karana, Sunrise/Sunset, Rahu Kalam, Shubh Muhurat and upcoming festivals. Powered by Namandarshan.',
      canonical,
      keywords: 'naman calendar, aaj ki tithi, hindu panchang today, tithi today, nakshatra today, shubh muhurat, hindu calendar',
    },
    body,
  };
};
