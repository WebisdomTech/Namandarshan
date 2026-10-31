// SSR for /app-early-access — src/pages/EarlyAccess/index.tsx
//
// A public marketing/waitlist page. On first paint `success` is false and the
// email field is empty, so the server renders the signup form (not the success
// panel). The submit button is disabled because `!email` is true. Sharing is all
// imperative (navigator.share / window.open), so it contributes no links.

import { attr, esc } from '../html.js';
import { icon } from '../icons.js';
import { layout } from '../components/layout.js';
import { buttonClass, cn } from '../ui.js';
import type { RenderResult } from '../types.js';

// Vite asset import, pinned to the built content-hashed filename. Vite emits the
// URL percent-encoded because the source filename contains spaces.
const HERO_IMAGE = '/assets/ChatGPT%20Image%20Aug%2010_%202026_%2006_47_12%20PM-CY7D7QYW.png';

const INPUT_BASE =
  'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm';

const PERKS: Array<{ emoji: string; label: string }> = [
  { emoji: '✨', label: 'Priority Darshan Bookings' },
  { emoji: '🪔', label: 'Personalized Live Aartis' },
  { emoji: '🎁', label: 'Authentic Prasad Delivery' },
];

export const renderEarlyAccess = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | null> => {
  const body = layout(
    pathname,
    search,
    `<div class="min-h-[90vh] bg-gradient-to-br from-orange-50 to-white flex flex-col pt-8 sm:pt-10">
        <div class="flex-grow flex items-start justify-center p-4 sm:p-6 md:p-8">

          <div class="w-full max-w-6xl bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col-reverse lg:flex-row border border-orange-100">

            <div class="w-full lg:w-1/2 p-6 sm:p-10 md:p-12 lg:p-16 flex flex-col justify-center bg-white relative z-10">

              <div class="space-y-6 max-w-lg mx-auto w-full animate-fade-in-up">
                <div class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-orange-100/80 text-orange-800 text-sm font-bold tracking-wide border border-orange-200 shadow-sm">
                  <span class="relative flex h-3 w-3">
                    <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
                    <span class="relative inline-flex rounded-full h-3 w-3 bg-orange-500"></span>
                  </span>
                  COMING SOON
                </div>

                <h1 class="font-display text-4xl sm:text-5xl font-extrabold text-gray-900 leading-[1.15] tracking-tight">
                  Be Among the <span class="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-amber-500">First to Experience</span> NamanDarshan
                </h1>

                <p class="text-base sm:text-lg text-gray-600 leading-relaxed font-medium">
                  We are building the future of digital spirituality. Get exclusive early access to the NamanDarshan app before anyone else.
                </p>

                <div class="flex flex-col gap-3 py-2">
                  ${PERKS.map(
                    (perk) => `<div class="flex items-center gap-3">
                    <div class="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 font-bold shrink-0">${perk.emoji}</div>
                    <p class="text-gray-700 font-medium">${esc(perk.label)}</p>
                  </div>`
                  ).join('')}
                </div>

                <div class="pt-2">
                    <form class="space-y-4 relative z-20">
                      <div class="relative group">
                        <input type="email" id="email" placeholder="Enter your email address" class="${attr(
                          cn(
                            INPUT_BASE,
                            'w-full text-base sm:text-lg py-6 sm:py-7 pl-5 sm:pl-6 pr-24 sm:pr-32 rounded-2xl border-2 border-gray-200 focus:border-orange-500 focus:ring-orange-500/20 shadow-sm transition-all bg-gray-50/50 hover:bg-white focus:bg-white'
                          )
                        )}" required value="" />
                        <button type="submit" disabled class="${attr(
                          buttonClass({
                            className:
                              'absolute right-2 top-2 bottom-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold px-4 sm:px-6 shadow-md shadow-orange-600/20 transition-all flex items-center justify-center',
                          })
                        )}"><span class="hidden sm:inline mr-2">Join</span>${icon.arrowRight('w-5 h-5')}</button>
                      </div>
                      <p class="text-xs text-gray-400 pl-2 font-medium">
                        * No spam. Just important launch updates.
                      </p>
                    </form>
                </div>

                <div class="pt-6 sm:pt-8 mt-6 border-t border-gray-100">
                  <p class="text-xs sm:text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">
                    Share with family &amp; friends
                  </p>
                  <div class="flex flex-wrap items-center gap-2 sm:gap-3">
                    <button class="${attr(
                      buttonClass({
                        variant: 'outline',
                        size: 'sm',
                        className:
                          'rounded-full bg-[#25D366]/10 text-[#25D366] hover:bg-[#25D366] hover:text-white border-transparent font-semibold shadow-sm transition-all hover:-translate-y-0.5',
                      })
                    )}">WhatsApp</button>
                    <button class="${attr(
                      buttonClass({
                        variant: 'outline',
                        size: 'icon',
                        className:
                          'w-9 h-9 rounded-full bg-[#1877F2]/10 text-[#1877F2] hover:bg-[#1877F2] hover:text-white border-transparent shadow-sm transition-all hover:-translate-y-0.5',
                      })
                    )}">${icon.facebook('w-4 h-4')}</button>
                    <button class="${attr(
                      buttonClass({
                        variant: 'outline',
                        size: 'icon',
                        className:
                          'w-9 h-9 rounded-full bg-[#1DA1F2]/10 text-[#1DA1F2] hover:bg-[#1DA1F2] hover:text-white border-transparent shadow-sm transition-all hover:-translate-y-0.5',
                      })
                    )}">${icon.twitter('w-4 h-4')}</button>
                    <button class="${attr(
                      buttonClass({
                        variant: 'outline',
                        size: 'sm',
                        className:
                          'rounded-full border-gray-200 text-gray-600 hover:bg-gray-100 font-semibold shadow-sm transition-all hover:-translate-y-0.5 ml-auto',
                      })
                    )}">${icon.copy('w-3.5 h-3.5 mr-1.5')}Copy Link</button>
                  </div>
                </div>

              </div>
            </div>

            <div class="w-full lg:w-1/2 relative bg-[#F9861B] overflow-hidden min-h-[400px] sm:min-h-[500px] lg:min-h-auto">
              <img src="${attr(HERO_IMAGE)}" alt="NamanDarshan Early Access" class="absolute inset-0 w-full h-full object-cover object-center scale-105 hover:scale-100 transition-transform duration-1000" />
            </div>

          </div>

        </div>
      </div>`
  );

  return {
    head: {
      title: 'NamanDarshan App — Get Early Access',
      description:
        'Join the NamanDarshan App early-access list and be among the first to experience a better way to discover and connect with temples, spiritual experiences, and devotional services.',
      canonical,
    },
    body,
  };
};
