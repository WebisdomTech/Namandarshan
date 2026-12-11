import { esc } from '../html.js';
import { container, layout } from '../components/layout.js';
import { renderShareGuide } from '../components/shareGuide.js';
import { icon } from '../icons.js';
import type { RenderResult } from '../types.js';

export const renderAiYatraPlanner = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | null> => {
  const body = layout(
    pathname,
    search,
    `<main class="flex-grow pt-40 md:pt-48 lg:pt-52 pb-10 container mx-auto px-4">
      <div class="max-w-7xl mx-auto mb-8">
        <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-4 rounded-2xl shadow-sm border border-stone-100">
          <nav class="flex items-center space-x-2 text-sm text-stone-500">
            <a href="/" class="hover:text-primary transition-colors">Home</a>
            <span>/</span>
            <span class="text-primary font-medium">AI Yatra Planner</span>
          </nav>
          ${renderShareGuide()}
        </div>
      </div>
      <div class="max-w-7xl mx-auto">
        <div class="text-center mb-8">
          <div class="inline-flex items-center justify-center p-3 bg-primary/10 rounded-full mb-4">
            ${icon.sparkles('w-8 h-8 text-primary')}
          </div>
          <h1 class="font-display text-4xl md:text-5xl font-bold text-primary mb-2">AI Yatra Planner</h1>
          <p class="text-muted-foreground text-lg">Your personal assistant for crafting spiritual journeys.</p>
        </div>
        <div class="grid grid-cols-1 lg:grid-cols-4 gap-6 h-auto lg:h-[700px]">
          <div class="hidden lg:flex flex-col gap-4 lg:col-span-1">
            <div class="rounded-xl border shadow-lg border-primary/20 bg-white">
              <div class="p-4 space-y-2">
                <h3 class="font-semibold text-primary mb-3 flex items-center gap-2">
                  ${icon.map('w-4 h-4')} Explore More
                </h3>
                <nav class="flex flex-col space-y-1">
                  <a href="/yatra" class="px-3 py-2 rounded-lg text-sm text-stone-600 hover:bg-orange-50 hover:text-primary transition-colors flex items-center justify-between group">
                    Yatra Packages ${icon.arrowRight('w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity')}
                  </a>
                  <a href="/temples" class="px-3 py-2 rounded-lg text-sm text-stone-600 hover:bg-orange-50 hover:text-primary transition-colors flex items-center justify-between group">
                    Sacred Temples ${icon.arrowRight('w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity')}
                  </a>
                  <a href="/darshan" class="px-3 py-2 rounded-lg text-sm text-stone-600 hover:bg-orange-50 hover:text-primary transition-colors flex items-center justify-between group">
                    Request Darshan Assistasnce ${icon.arrowRight('w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity')}
                  </a>
                  <a href="/puja" class="px-3 py-2 rounded-lg text-sm text-stone-600 hover:bg-orange-50 hover:text-primary transition-colors flex items-center justify-between group">
                    Online Puja ${icon.arrowRight('w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity')}
                  </a>
                  <a href="/prasadam" class="px-3 py-2 rounded-lg text-sm text-stone-600 hover:bg-orange-50 hover:text-primary transition-colors flex items-center justify-between group">
                    Order Prasadam ${icon.arrowRight('w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity')}
                  </a>
                  <a href="/astro-naman" class="px-3 py-2 rounded-lg text-sm text-stone-600 hover:bg-orange-50 hover:text-primary transition-colors flex items-center justify-between group">
                    Astrology Services ${icon.arrowRight('w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity')}
                  </a>
                </nav>
              </div>
            </div>
            <div class="rounded-xl border shadow-md bg-orange-50/50 border-orange-100 flex-grow">
              <div class="p-6 flex flex-col items-center justify-center text-center h-full space-y-3">
                <div class="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm text-orange-500">
                  ${icon.sparkles('w-6 h-6')}
                </div>
                <h4 class="font-bold text-stone-800">Divine Wisdom</h4>
                <p class="text-xs text-stone-600 leading-relaxed">
                  "The journey to the divine is a journey to oneself." <br />
                  <span class="font-semibold mt-1 block">- Ancient Wisdom</span>
                </p>
              </div>
            </div>
          </div>
          <div class="rounded-xl border lg:col-span-2 shadow-xl border-primary/20 flex flex-col h-[600px] lg:h-full overflow-hidden">
            <div class="bg-primary/5 p-4 border-b border-primary/10 flex items-center gap-2">
              ${icon.bot('w-5 h-5 text-primary')}
              <span class="font-semibold text-primary">Naman AI Assistant</span>
            </div>
            <div class="flex-grow p-4 space-y-4 bg-stone-100/80 rounded-2xl shadow-inner border border-stone-200 overflow-hidden">
              <div class="flex flex-col gap-4 pb-4 min-h-[400px]">
                <div class="flex items-start gap-3 max-w-[85%] mr-auto">
                  <div class="w-8 h-8 rounded-full flex items-center justify-center shrink-0 bg-orange-100 text-orange-600">
                    ${icon.bot('w-5 h-5')}
                  </div>
                  <div class="p-4 rounded-2xl text-sm md:text-base whitespace-pre-wrap leading-relaxed shadow-sm bg-white border border-stone-200 text-stone-800 rounded-tl-none">
                    Hari Om! I am your AI Yatra Assistant. Tell me which spiritual destinations you wish to visit (e.g., Kedarnath, Kashi, Tirupati), how many days you have, and your starting point. I will plan the perfect divine itinerary for you.
                  </div>
                </div>
              </div>
            </div>
            <div class="p-4 bg-white border-t border-stone-200">
              <div class="flex gap-2">
                <input class="flex-h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm flex-grow bg-stone-50 border-stone-200 focus:ring-primary focus:border-primary" placeholder="Where do you want to go? (e.g., 5 days in Vrindavan)" />
                <button class="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 h-9 px-4 py-2 bg-primary text-primary-foreground shadow hover:bg-primary/90">
                  ${icon.send('w-5 h-5')}
                </button>
              </div>
            </div>
          </div>
          <div class="flex flex-col gap-6 lg:col-span-1">
            <div class="rounded-xl border shadow-lg border-primary/20 bg-gradient-to-br from-white to-orange-50/50">
              <div class="p-6 text-center space-y-4">
                <div class="w-16 h-16 bg-white rounded-full mx-auto shadow-md flex items-center justify-center border border-orange-100">
                  ${icon.map('w-8 h-8 text-primary')}
                </div>
                <h3 class="font-display text-xl font-bold text-stone-800">Ready to start your journey?</h3>
                <p class="text-sm text-muted-foreground">
                  Once you are happy with the AI-suggested plan, click below to send it to our Yatra experts. We will handle all logistics.
                </p>
                <button class="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 h-10 px-8 w-full bg-green-600 hover:bg-green-700 text-white font-semibold shadow-lg shadow-green-200 btn-glow">
                  Book This Yatra
                  ${icon.checkCircle('w-5 h-5 ml-2')}
                </button>
              </div>
            </div>
            <div class="rounded-xl border shadow-md bg-white">
              <div class="p-6 space-y-3">
                <h4 class="font-semibold text-stone-800">Why Use AI Planner?</h4>
                <ul class="space-y-2 text-sm text-stone-600">
                  <li class="flex gap-2">
                    ${icon.checkCircle('w-4 h-4 text-green-500 shrink-0 mt-0.5')}
                    <span>Instant, personalized itineraries.</span>
                  </li>
                  <li class="flex gap-2">
                    ${icon.checkCircle('w-4 h-4 text-green-500 shrink-0 mt-0.5')}
                    <span>Covers hidden gems & temples.</span>
                  </li>
                  <li class="flex gap-2">
                    ${icon.checkCircle('w-4 h-4 text-green-500 shrink-0 mt-0.5')}
                    <span>Optimized for travel time.</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>`
  );

  return {
    head: {
      title: 'AI Yatra Planner - Namandarshan',
      description: 'Plan your perfect divine journey across India with our AI Yatra Assistant. Get personalized itineraries, temple timings, and spiritual travel tips.',
      canonical,
      keywords: 'AI Yatra Planner, Pilgrimage Planning, Spiritual Journey, Temple Itinerary, Namandarshan, Hindu Temples',
    },
    body,
  };
};
