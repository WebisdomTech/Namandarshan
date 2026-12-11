import { esc } from '../html.js';
import { container, layout } from '../components/layout.js';
import { icon } from '../icons.js';
import type { RenderResult } from '../types.js';
import { ssrAsset } from '../assetManifest.js';

const VOLUNTEER_IMG = ssrAsset('src/assets/Volunteerimg.webp');

export const renderVolunteer = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | null> => {
  const body = layout(
    pathname,
    search,
    `<main class="flex-grow relative flex flex-col">
      <div class="absolute inset-0 pointer-events-none">
        <div class="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-orange-500/5 rounded-full blur-[120px]"></div>
        <div class="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-yellow-500/5 rounded-full blur-[100px]"></div>
        <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[20rem] md:text-[35rem] opacity-[0.015] font-black select-none pointer-events-none">ॐ</div>
      </div>
      <section class="relative z-10 pt-40 md:pt-56 pb-24 max-w-7xl mx-auto px-6 text-center">
        <div class="animate-in fade-in slide-in-from-bottom-8 duration-1000 ease-out">
          <div class="flex items-center gap-3 justify-center mb-8">
            <div class="h-px w-10 bg-gradient-to-r from-transparent to-orange-500"></div>
            <span class="text-[10px] md:text-xs font-black uppercase tracking-[0.4em] text-orange-500">Sacred Service</span>
            <div class="h-px w-10 bg-gradient-to-r from-orange-500 to-transparent"></div>
          </div>
          <h1 class="font-display text-[clamp(2.5rem,8vw,4rem)] font-black text-gray-900 mb-8 tracking-tighter leading-[1.1]">
            Serve, Support <br class="hidden md:block" /> & <span class="bg-gradient-to-r from-orange-500 to-orange-400 bg-clip-text text-transparent">Spread Seva</span>
          </h1>
          <p class="max-w-4xl mx-auto mt-6 transition-all duration-700" style="font-family: 'Tangerine', sans-serif; font-size: clamp(28px, 5vw, 48px); font-weight: 800; color: #e0763f; line-height: 1.2;">
            Step into the spirit of selfless service, support communities with compassion, and spread kindness through meaningful acts of seva.
          </p>
          <div class="mt-20 flex flex-col items-center gap-6 animate-in fade-in slide-in-from-bottom-4 delay-500 duration-1000">
            <div class="h-1 w-24 bg-gradient-to-r from-transparent via-orange-500 to-transparent rounded-full opacity-30"></div>
            <p class="text-[10px] font-bold text-gray-400 uppercase tracking-[0.3em]">Naman Parivaar Mission</p>
          </div>
        </div>
      </section>
      <section class="pb-32 px-6">
        <div class="max-w-7xl mx-auto">
          <div class="bg-white rounded-[3rem] shadow-2xl shadow-orange-500/5 p-8 md:p-16 border border-orange-500/10 relative overflow-hidden group">
            <div class="absolute top-0 right-0 w-64 h-64 bg-orange-500/5 rounded-full -mr-32 -mt-32 blur-3xl group-hover:bg-orange-500/10 transition-colors duration-700"></div>
            <div class="flex flex-col lg:flex-row items-center gap-16 relative z-10">
              <div class="flex-1 space-y-10 text-left">
                <div class="inline-flex items-center gap-2 px-4 py-2 bg-orange-500/5 rounded-full border border-orange-500/10">
                  ${icon.heart('w-4 h-4 text-orange-500 fill-orange-500/20')}
                  <span class="text-xs font-bold uppercase tracking-wider text-orange-500">Community Seva</span>
                </div>
                <h2 class="font-display text-[clamp(2rem,6vw,3.5rem)] font-black text-gray-900 leading-[1.1]">
                  Volunteer for a <span class="text-orange-500">Divine Cause</span>
                </h2>
                <div class="space-y-6">
                  <p class="text-lg text-gray-600 leading-relaxed font-medium">
                    Our volunteers are the heart of our seva mission, helping us create a meaningful spiritual experience for devotees across temples.
                  </p>
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                    <div class="flex gap-4">
                      <div class="w-12 h-12 rounded-2xl bg-yellow-500/10 flex items-center justify-center flex-shrink-0">
                        ${icon.users('w-6 h-6 text-yellow-500')}
                      </div>
                      <div>
                        <h3 class="font-bold text-gray-900">Support Community</h3>
                        <p class="text-sm text-gray-500">Join a network of dedicated sevaks.</p>
                      </div>
                    </div>
                    <div class="flex gap-4">
                      <div class="w-12 h-12 rounded-2xl bg-orange-500/10 flex items-center justify-center flex-shrink-0">
                        ${icon.sparkles('w-6 h-6 text-orange-500')}
                      </div>
                      <div>
                        <h3 class="font-bold text-gray-900">Spiritual Growth</h3>
                        <p class="text-sm text-gray-500">Experience peace through service.</p>
                      </div>
                    </div>
                  </div>
                  <p class="text-gray-500 leading-relaxed border-l-2 border-orange-500/20 pl-6 italic">
                    "Every small effort contributes to bringing faith, blessings, and peace to countless lives. Volunteering is not just about helping others; it is also a journey of personal growth, devotion, and spiritual fulfillment through true seva."
                  </p>
                </div>
              </div>
              <div class="flex-1 w-full relative">
                <div class="relative rounded-[2.5rem] overflow-hidden shadow-2xl group/img">
                  <div class="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover/img:opacity-100 transition-opacity duration-500"></div>
                  <img src="${VOLUNTEER_IMG}" alt="Temple Volunteer Seva" class="w-full h-[500px] object-cover transform group-hover/img:scale-110 transition-transform duration-1000 ease-out" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section class="py-24 px-6 bg-gradient-to-b from-white to-[#FAFAFA] relative overflow-hidden">
        <div class="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-orange-500/20 to-transparent"></div>
        <div class="max-w-7xl mx-auto">
          <div class="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
            <a href="/referral" class="group relative bg-white rounded-3xl p-8 shadow-xl shadow-gray-200/50 border border-gray-100 hover:border-orange-500/30 transition-all duration-500 hover:-translate-y-2">
              <div class="absolute top-0 right-0 w-24 h-24 bg-orange-500/5 rounded-full -mr-12 -mt-12 group-hover:bg-orange-500/10 transition-colors duration-500"></div>
              <div class="w-16 h-16 rounded-2xl bg-orange-500/10 flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-500">
                ${icon.send('w-8 h-8 text-orange-500')}
              </div>
              <h3 class="font-display text-2xl font-bold text-gray-900 mb-4">Serve / Spread SD</h3>
              <p class="text-gray-500 leading-relaxed mb-6">Join our mission to spread the eternal wisdom of Sanatan Dharma to every corner of the world.</p>
              <div class="flex items-center text-orange-500 font-bold text-sm uppercase tracking-wider gap-2">
                Spread Seva ${icon.sparkles('w-4 h-4')}
              </div>
            </a>
            <a href="/temples" class="group relative bg-white rounded-3xl p-8 shadow-xl shadow-gray-200/50 border border-gray-100 hover:border-yellow-500/30 transition-all duration-500 hover:-translate-y-2">
              <div class="absolute top-0 right-0 w-24 h-24 bg-yellow-500/5 rounded-full -mr-12 -mt-12 group-hover:bg-yellow-500/10 transition-colors duration-500"></div>
              <div class="w-16 h-16 rounded-2xl bg-yellow-500/10 flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-500">
                ${icon.mapPin('w-8 h-8 text-yellow-500')}
              </div>
              <h3 class="font-display text-2xl font-bold text-gray-900 mb-4">Explore Temples</h3>
              <p class="text-gray-500 leading-relaxed mb-6">Discover sacred temples and divine destinations across the country and connect with your roots.</p>
              <div class="flex items-center text-yellow-500 font-bold text-sm uppercase tracking-wider gap-2">
                Start Exploring ${icon.search('w-4 h-4')}
              </div>
            </a>
            <div class="group relative bg-white rounded-3xl p-8 shadow-xl shadow-gray-200/50 border border-gray-100 hover:border-blue-500/30 transition-all duration-500 hover:-translate-y-2 cursor-pointer">
              <div class="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full -mr-12 -mt-12 group-hover:bg-blue-500/10 transition-colors duration-500"></div>
              <div class="w-16 h-16 rounded-2xl bg-blue-500/10 flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-500">
                ${icon.mail('w-8 h-8 text-blue-500')}
              </div>
              <h3 class="font-display text-2xl font-bold text-gray-900 mb-4">Connect-Form</h3>
              <p class="text-gray-500 leading-relaxed mb-6">Get in touch with our community and find ways to contribute to the divine cause of seva.</p>
              <div class="flex items-center text-blue-500 font-bold text-sm uppercase tracking-wider gap-2">
                Stay Connected ${icon.messageSquare('w-4 h-4')}
              </div>
            </div>
          </div>
        </div>
      </section>
      <section id="volunteer-form" class="pt-24 pb-12 px-6 relative">
        <div class="max-w-7xl mx-auto text-center space-y-6">
          <div class="flex items-center justify-center gap-3 mb-2">
            <div class="h-px w-8 bg-orange-500/20"></div>
            <span class="text-[10px] font-black uppercase tracking-[0.4em] text-orange-500/60">Seva Registration</span>
            <div class="h-px w-8 bg-orange-500/20"></div>
          </div>
          <h2 class="font-display text-[clamp(2rem,7vw,3.75rem)] font-black text-gray-900 tracking-tight">
            Namandarshan <span class="bg-gradient-to-r from-orange-500 to-orange-400 bg-clip-text text-transparent">Sevak Portal</span>
          </h2>
          <p class="max-w-2xl mx-auto text-gray-500 text-lg md:text-xl font-medium leading-relaxed">
            Join our global community of dedicated volunteers and contribute to the divine mission of preserving and promoting our sacred heritage.
          </p>
          <div class="flex justify-center pt-4">
            <div class="w-24 h-1 bg-gradient-to-r from-transparent via-orange-500/20 to-transparent rounded-full"></div>
          </div>
        </div>
      </section>
      <!-- Hydrated by client for form interaction -->
      <section class="pb-32 px-6 relative overflow-hidden" id="volunteer-hydration-container"></section>
    </main>`
  );

  return {
    head: {
      title: 'Volunteer | Serve, Support & Spread Seva',
      description: 'Join the spiritual mission of NamanDarshan. Step into the spirit of selfless service, support communities with compassion, and spread kindness through meaningful acts of seva.',
      canonical,
      keywords: 'Volunteer, Seva, Spiritual Community, Naman Darshan',
    },
    body,
  };
};
