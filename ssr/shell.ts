 // Server-rendered equivalent of the shared app chrome.
//
// This mirrors, element for element, what these components render on first paint
// for an anonymous visitor:
//   src/components/layout/TopBar.tsx
//   src/components/layout/Header.tsx   (isMenuOpen=false, isSearchOpen=false, isAtTop=true, logged out)
//   src/components/layout/Footer.tsx
//
// Anything conditional on client state (mobile menu, mobile search, auth-dependent
// links, Radix portals) is rendered in its initial/closed form, exactly as React does.

import { attr, esc } from './html.js';
import { icon } from './icons.js';
import { pageSchemaFor } from './pageRecord.js';
import type { PageRecord } from '../src/seo/schema/buildPageSchema.js';
import {
  parseManualSchema,
  renderManualSchemaInvalidMarker,
  renderManualSchemaScripts,
} from '../src/seo/schema/manualSchema.js';
import {
  CSP,
  GTM_NOSCRIPT,
  GTM_SNIPPET,
  META_PIXEL_NOSCRIPT,
  META_PIXEL_SNIPPET,
  SITE_JSON_LD,
} from './indexSnippets.js';
import { ENTRY_JS, ENTRY_CSS } from './bundleAssets.js';
import { ssrAsset } from './assetManifest.js';
import { buttonClass } from './ui.js';

const LOGO_SRC = ssrAsset('src/assets/naman-header.webp');
const FOOTER_LOGO_SRC = ssrAsset('src/assets/naman.webp');

/** Mirrors getLoginUrl() from src/utils/authRouting.ts for the logged-out header link. */
export const loginHref = (pathname: string, search = ''): string => {
  if (pathname === '/login') return '/login';
  return `/login?redirect=${encodeURIComponent(pathname + search)}`;
};

export const NAV_LINKS: Array<{ name: string; href: string }> = [
  { name: 'Temples', href: '/temples' },
  { name: 'Darshan', href: '/darshan' },
  { name: 'Puja', href: '/puja' },
  { name: 'Yatra Packages', href: '/yatra' },
  { name: 'Prasadam', href: '/prasadam' },
  { name: 'Chadhava', href: '/chadhava' },
];

const LANGUAGES = ['English', 'Hindi', 'Marathi', 'Gujarati', 'Tamil', 'Telugu', 'Kannada', 'Bengali'];

const WHATSAPP_SVG =
  '<svg viewBox="0 0 24 24" class="w-3.5 h-3.5 md:w-4 md:h-4 fill-current text-white group-hover:scale-110 transition-transform" xmlns="http://www.w3.org/2000/svg"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.414 0 .004 5.412 0 12.048c0 2.12.554 4.189 1.605 6.006L0 24l6.117-1.605a11.803 11.803 0 005.925 1.585h.005c6.637 0 12.046-5.412 12.05-12.048a11.82 11.82 0 00-3.414-8.52z" /></svg>';

/** src/components/layout/TopBar.tsx */
export const renderTopBar = (): string => `<div class="bg-primary text-primary-foreground py-1 border-b border-primary-foreground/10">
                <div class="container mx-auto px-2 md:px-4">
                    <div class="flex flex-col md:flex-row justify-between items-center gap-2 py-1 md:py-1 text-xs md:text-sm font-medium">
                    <div class="flex flex-wrap justify-center items-center gap-x-4 gap-y-1 lg:gap-x-6">
                        <a href="tel:+919311973199" class="flex items-center gap-1.5 hover:text-white/80 transition-colors whitespace-nowrap group">
                            ${icon.phone('w-3.5 h-3.5 md:w-4 md:h-4 text-white group-hover:scale-110 transition-transform')}
                            <span class="tabular-nums font-semibold tracking-tight">+91 93119 73199</span>
                        </a>
                        <div class="hidden xs:block w-[1px] h-3 bg-primary-foreground/20"></div>
                        <a href="https://wa.me/918796973199" target="_blank" rel="noopener noreferrer" class="flex items-center gap-1.5 hover:text-white/80 transition-colors whitespace-nowrap group">
                            ${WHATSAPP_SVG}
                            <span class="tabular-nums font-semibold tracking-tight">+91 93119 73199</span>
                        </a>
                        <div class="hidden lg:block w-[1px] h-3 bg-primary-foreground/20"></div>
                        <a href="mailto:support@namandarshan.com" class="flex items-center gap-1.5 hover:text-white/80 transition-colors group">
                        ${icon.mail('w-3.5 h-3.5 md:w-4 md:h-4 group-hover:scale-110 transition-transform')}
                        <span class="font-semibold">
                            For Grievance: support@namandarshan.com
                        </span>
                        </a>
                        <div class="hidden lg:block w-[1px] h-3 bg-primary-foreground/20"></div>
                        <a href="mailto:sales@namandarshan.com" class="flex items-center gap-1.5 hover:text-white/80 transition-colors group">
                            ${icon.mail('w-3.5 h-3.5 md:w-4 md:h-4 group-hover:scale-110 transition-transform')}
                            <span class="font-semibold">
                                For Sales: sales@namandarshan.com
                            </span>
                        </a>
                    </div>
                    <div class="flex items-center gap-4 border-t border-white/10 md:border-t-0 pt-1.5 md:pt-0 w-full md:w-auto justify-center">
                        <button type="button" aria-haspopup="menu" aria-expanded="false" data-state="closed" class="flex items-center gap-1 hover:text-white/80 transition-colors focus:outline-none bg-white/10 px-2 py-0.5 rounded-full">
                            <span class="text-[10px] md:text-xs">${LANGUAGES[0]}</span>
                            ${icon.chevronDown('w-3 h-3 md:w-4 md:h-4')}
                        </button>
                        <div class="w-[1px] h-4 bg-primary-foreground/20"></div>
                        <div class="flex items-center gap-3">
                            <a href="https://www.linkedin.com/company/naman-darshan/" target="_blank" rel="noopener noreferrer" class="hover:text-white/80 transition-colors p-1 hover:bg-white/10 rounded-full" aria-label="LinkedIn">${icon.linkedin('w-3.5 h-3.5 md:w-4 md:h-4')}</a>
                            <a href="https://www.instagram.com/namandarshanofficial/" target="_blank" rel="noopener noreferrer" class="hover:text-white/80 transition-colors p-1 hover:bg-white/10 rounded-full" aria-label="Instagram">${icon.instagram('w-3.5 h-3.5 md:w-4 md:h-4')}</a>
                            <a href="https://www.facebook.com/people/Naman-Darshan/61562897897801/" target="_blank" rel="noopener noreferrer" class="hover:text-white/80 transition-colors p-1 hover:bg-white/10 rounded-full" aria-label="Facebook">${icon.facebook('w-3.5 h-3.5 md:w-4 md:h-4')}</a>
                            <a href="https://www.youtube.com/@Naman.Darshan" target="_blank" rel="noopener noreferrer" class="hover:text-white/80 transition-colors p-1 hover:bg-white/10 rounded-full" aria-label="YouTube">${icon.youtube('w-3.5 h-3.5 md:w-4 md:h-4')}</a>
                        </div>
                    </div>
                    </div>
                </div>
            </div>`;

/** src/components/common/GlobalSearch.tsx, closed with an empty query. */
export const renderGlobalSearch = (placeholder: string): string => `<div class="relative ">
                <div class="relative w-full">
                    <input type="text" placeholder="${attr(placeholder)}" class="w-full h-11 pl-4 pr-12 rounded-full border border-border bg-secondary/50 focus:bg-white focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all" value="" />
                    <button class="absolute right-1 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary/90 transition-colors pointer-events-none">
                        ${icon.search('w-4 h-4')}
                    </button>
                </div>
            </div>`;

const marqueeSet = (): string => `<div class="flex items-center gap-2 pr-12">
              ${icon.creditCard('w-4 h-4')}
            </div>
            <div class="flex items-center gap-2 pr-12">
              ${icon.creditCard('w-4 h-4')}
              <span class="text-xs font-medium whitespace-nowrap">100% Darshan Guaranteed</span>
            </div>
            <div class="flex items-center gap-2 pr-12">
              ${icon.creditCard('w-4 h-4')}
              <span class="text-xs font-medium whitespace-nowrap">India’s Largest Community for Devotees</span>
            </div>`;

/** src/components/layout/Header.tsx, in its anonymous / first-paint state. */
export const renderHeader = (pathname: string, search = ''): string => {
  const navItems = NAV_LINKS.map((link) => {
    const isActive = pathname === link.href;
    const cls = isActive
      ? 'text-divine-blue font-semibold'
      : 'text-primary-foreground hover:text-divine-blue';
    return `<a class="font-medium transition-colors ${cls}" href="${attr(link.href)}">${esc(link.name)}</a>`;
  }).join('\n            ');

  const astroActive = pathname === '/astro-naman' || pathname.startsWith('/astro-naman/');
  const astroCls = astroActive
    ? 'text-divine-blue font-semibold'
    : 'text-primary-foreground hover:text-divine-blue';
  const simpleCls = (href: string) =>
    pathname === href ? 'text-divine-blue font-semibold' : 'text-primary-foreground hover:text-divine-blue';

  return `<header class="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md shadow-sm safe-area-top">
      ${renderTopBar()}
      <div class="container mx-auto px-4">
        <div class="flex items-center justify-between h-16 md:h-20">
          <a class="flex flex-col items-center leading-none" href="/">
            <img src="${LOGO_SRC}" alt="Naman" class="h-10 md:h-14 w-auto object-contain" />
            <span class="text-[5.5px] md:text-[7.5px] font-bold text-primary uppercase tracking-[0.05em] mt-0.5 whitespace-nowrap opacity-80 scale-95 origin-center">
              Seva • Suvidha • Samarpan
            </span>
          </a>
          <div class="hidden lg:flex flex-1 justify-center px-8">
            <div class="w-full max-w-2xl">
              ${renderGlobalSearch('Search city, package, and pooja...')}
            </div>
          </div>
          <div class="flex items-center gap-3">
            <button class="lg:hidden p-2 rounded-full hover:bg-secondary transition-colors">
              ${icon.search('w-5 h-5')}
            </button>
            <div class="hidden md:flex items-center gap-2">
              <a class="bg-green-600 hover:bg-green-700 text-white font-extrabold py-2 px-6 rounded-full mr-4 transition-all shadow-md hover:shadow-lg animate-pulse" href="/referral">
                 Spread Sanatan Dharma
              </a>
              <a href="${attr(loginHref(pathname, search))}">
                <button class="inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-9 rounded-md px-3 rounded-full gap-2 font-medium">
                  ${icon.user('w-4 h-4')}
                  Login
                </button>
              </a>
            </div>
            <button class="lg:hidden p-2 rounded-full hover:bg-secondary transition-colors">
              ${icon.menu('w-5 h-5')}
            </button>
          </div>
        </div>
      </div>
      <div class="hidden lg:block bg-primary text-primary-foreground">
        <div class="container mx-auto px-4">
          <div class="flex items-center justify-center gap-8 h-12">
            ${navItems}
            <div class="relative group">
              <a class="font-medium transition-colors flex items-center gap-1 ${astroCls}" href="/astro-naman">
                Astro
                ${icon.chevronDown('w-4 h-4')}
              </a>
              <div class="absolute z-50 top-full left-1/2 -translate-x-1/2 pt-2 w-48 transition-all origin-top flex flex-col opacity-0 scale-95 invisible">
                <div class="bg-white rounded-xl shadow-xl border border-border py-2 px-1">
                  <a class="block px-4 py-2.5 text-sm font-medium text-slate-700 hover:text-primary hover:bg-slate-50 rounded-lg transition-colors" href="/ai-kundli">AI Kundli</a>
                  <a class="block px-4 py-2.5 text-sm font-medium text-slate-700 hover:text-primary hover:bg-slate-50 rounded-lg transition-colors" href="/vedic-consultants">Vedic Consultant</a>
                  <a class="block px-4 py-2.5 text-sm font-medium text-slate-700 hover:text-primary hover:bg-slate-50 rounded-lg transition-colors" href="/zodiac-signs">Zodiac Signs</a>
                </div>
              </div>
            </div>
            <a class="font-medium transition-colors ${simpleCls('/devotee-wall')}" href="/devotee-wall">Sanatan Wall</a>
            <a class="font-medium transition-colors ${simpleCls('/app-early-access')}" href="/app-early-access">App</a>
          </div>
        </div>
      </div>
      <div class="hidden lg:block bg-primary/10 border-t border-primary/20">
        <div class="container mx-auto px-4 overflow-hidden">
          <div class="flex items-center h-8 text-primary animate-marquee-continuous w-max">
            ${marqueeSet()}
            ${marqueeSet()}
            ${marqueeSet()}
            ${marqueeSet()}
          </div>
        </div>
      </div>
    </header>`;
};

const FOOTER_SUPPORT = [
  { name: 'About Us', href: '/about-us' },
  { name: 'News & Events', href: '/news-events' },
  { name: 'Blogs', href: '/blogs' },
  { name: 'Gallery', href: '/gallery' },
  { name: 'Media', href: '/media/aarti' },
  { name: 'Volunteer', href: '/volunteer' },
  { name: 'Privacy Policy', href: '/privacy-policy' },
  { name: 'Terms & Conditions', href: '/terms-conditions' },
  { name: 'Disclaimer', href: '/disclaimer' },
];

const FOOTER_YATRAS = [
  { name: 'Kedarnath Yatra', href: '/kedarnath-yatra' },
  { name: 'Vrindavan Yatra', href: '/vrindavan-yatra' },
  { name: 'Ayodhya Ram Mandir', href: '/ayodhya-yatra' },
  { name: 'Live Darshan', href: '/live-darshan' },
];

// "International Temple" is a <button> in Footer.tsx (it navigates imperatively),
// so it must NOT become an <a> here or the link sets stop matching.
const FOOTER_SERVICES = [
  { name: 'Temple Darshan', href: '/temples' },
  { name: 'Puja Services', href: '/puja' },
  { name: 'Chadhava Seva', href: '/chadhava' },
  { name: 'Prasadam Seva', href: '/prasadam' },
  { name: 'Astro Services', href: '/astro-naman' },
  { name: 'International Temple', href: 'international_temple_action' },
];

const footerList = (items: Array<{ name: string; href: string }>): string =>
  items
    .map(
      (link) =>
        `<li><a class="text-white/70 hover:text-primary transition-colors" href="${attr(link.href)}">${esc(link.name)}</a></li>`
    )
    .join('\n              ');

/** src/components/layout/Footer.tsx */
export const renderFooter = (): string => `<footer class="bg-foreground text-white">
      <div class="container mx-auto px-4 py-12 md:py-16">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          <div class="space-y-6">
            <a class="flex flex-col items-start leading-none" href="/">
              <img src="${LOGO_SRC}" alt="Naman" class="h-20 w-auto object-contain" />
              <span class="text-[7px] font-bold text-primary uppercase tracking-[0.05em] mt-1 whitespace-nowrap opacity-80">
                Seva • Suvidha • Samarpan
              </span>
            </a>
            <p class="text-white/70 leading-relaxed">
              Experience divine ease with Guided Darshan Assistance from Namandarshan. A knowledgeable Pandit Ji will accompany you, guide you through the temple, and share insights about the temple's history and significance, prioritizing tranquility and reverence.
            </p>
            <div class="flex gap-4">
              <a href="https://www.facebook.com/people/Naman-Darshan/61562897897801/" target="_blank" rel="noopener noreferrer" class="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-primary transition-colors">${icon.facebook('w-5 h-5')}</a>
              <a href="https://www.instagram.com/namandarshanofficial/" target="_blank" rel="noopener noreferrer" class="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-primary transition-colors">${icon.instagram('w-5 h-5')}</a>
              <a href="https://www.youtube.com/@Naman.Darshan" target="_blank" rel="noopener noreferrer" class="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-primary transition-colors">${icon.youtube('w-5 h-5')}</a>
              <a href="https://www.linkedin.com/company/naman-darshan/" target="_blank" rel="noopener noreferrer" class="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-primary transition-colors">${icon.linkedin('w-5 h-5')}</a>
            </div>
          </div>
          <div class="lg:pl-12">
            <h3 class="font-display text-xl font-semibold mb-6">Quick Links</h3>
            <ul class="space-y-3">
              ${footerList(FOOTER_SUPPORT)}
            </ul>
          </div>
          <div class="lg:pl-12">
            <h3 class="font-display text-xl font-semibold mb-6">Popular Yatras</h3>
            <ul class="space-y-3">
              ${footerList(FOOTER_YATRAS)}
            </ul>
          </div>
          <div class="lg:pl-12">
            <h3 class="font-display text-xl font-semibold mb-6">Our Services</h3>
            <ul class="space-y-3">
              ${FOOTER_SERVICES.map((link) =>
                link.name === 'International Temple'
                  ? `<li><button class="text-white/70 hover:text-primary transition-colors text-left">${esc(link.name)}</button></li>`
                  : `<li><a class="text-white/70 hover:text-primary transition-colors" href="${attr(link.href)}">${esc(link.name)}</a></li>`
              ).join('\n              ')}
            </ul>
          </div>
        </div>
      </div>
      <div class="border-t border-white/10">
        <div class="container mx-auto px-4 py-6">
          <div class="flex flex-col md:flex-row items-center justify-between gap-4">
            <p class="text-white/50 text-sm text-center">
              Copyright 2026 by NAMANDARSHAN (Namandarshan is an alliance of Traininglobe Consultancy Private Limited)
            </p>
            <p class="text-white/50 text-xs text-center max-w-xl">
              Guided Darshan Assistance is designed to provide dedicated guide and accompaniment services from local Pandit Jis for temple visits.
            </p>
          </div>
        </div>
      </div>
    </footer>`;

const FAB_WHATSAPP_URL =
  'https://api.whatsapp.com/send/?phone=918796973199&text=Namaste+%EF%BF%BD++%0D%0AI+want+to+know+more+about+your+NamanDarshan+service.+Please+guide+me.&type=phone_number&app_absent=0';

const FAB_WHATSAPP_ICON =
  '<svg viewBox="0 0 24 24" class="h-7 w-7 text-white" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" /></svg>';

/**
 * src/components/layout/FloatingActionButtons.tsx — rendered by App.tsx on every
 * page outside /crm, /ops, /admin, /astro-chat and /astro-call. The Pandit button
 * and quote bubbles are /astro-naman only, so they are absent here.
 */
export const renderFloatingActionButtons = (): string => `<div class="fixed bottom-6 right-6 z-50 flex flex-col gap-4 items-center md:items-center">
      <a data-state="closed" href="/referral">
        <button class="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium ring-offset-background transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&amp;_svg]:pointer-events-none [&amp;_svg]:size-4 [&amp;_svg]:shrink-0 bg-primary text-primary-foreground hover:bg-primary/90 shadow-md hover:shadow-lg h-14 w-14 rounded-full bg-gradient-sacred hover:shadow-glow hover:scale-110 transition-all duration-300 shadow-xl">
          ${icon.gift('h-7 w-7 text-white animate-pulse')}
        </button>
      </a>
      <div class="relative flex items-center justify-end">
        <a href="${attr(FAB_WHATSAPP_URL)}" target="_blank" rel="noopener noreferrer" data-state="closed">
          <button class="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium ring-offset-background transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&amp;_svg]:pointer-events-none [&amp;_svg]:size-4 [&amp;_svg]:shrink-0 bg-primary text-primary-foreground hover:bg-primary/90 shadow-md hover:shadow-lg h-14 w-14 rounded-full bg-[#25D366] hover:bg-[#128C7E] hover:shadow-xl hover:scale-110 transition-all duration-300 shadow-xl">
            ${FAB_WHATSAPP_ICON}
          </button>
        </a>
      </div>
    </div>`;

/**
 * App-level siblings that App.tsx renders alongside the routed page:
 * the toast viewport and the floating action buttons.
 */
export const renderAppChrome = (): string => `<ol tabindex="-1" class="fixed top-0 z-[100] flex max-h-screen w-full flex-col-reverse p-4 sm:bottom-0 sm:right-0 sm:top-auto sm:flex-col md:max-w-[420px]"></ol>
    ${renderFloatingActionButtons()}`;

const HOME_NAV_LINKS: Array<{ name: string; href: string }> = [
  { name: 'Temples', href: '/temples' },
  { name: 'Darshan', href: '/darshan' },
  { name: 'Occasions', href: '/occasions' },
  { name: 'Puja', href: '/puja' },
  { name: 'Yatra Packages', href: '/yatra' },
  { name: 'Prasadam', href: '/prasadam' },
  { name: 'Chadhava', href: '/chadhava' },
];

const compactHtml = (html: string): string => html.replace(/>\s+</g, '><').trim();

/** Mirrors Header.tsx 1:1 for the homepage so hydrateRoot keeps the SSR DOM intact. */
export const renderHomeHeader = (pathname: string, search = ''): string => {
  const navItems = HOME_NAV_LINKS.map((link) => {
    const isActive = pathname === link.href;
    const cls = isActive
      ? 'text-divine-blue font-semibold'
      : 'text-primary-foreground hover:text-divine-blue';
    return `<a class="font-medium transition-colors ${cls}" href="${attr(link.href)}">${esc(link.name)}</a>`;
  }).join('');

  const astroActive = pathname === '/astro-naman' || pathname.startsWith('/astro-naman/');
  const astroCls = astroActive
    ? 'text-divine-blue font-semibold'
    : 'text-primary-foreground hover:text-divine-blue';
  const simpleCls = (href: string) =>
    pathname === href ? 'text-divine-blue font-semibold' : 'text-primary-foreground hover:text-divine-blue';

  const topBar = compactHtml(renderTopBar()).replace(/>\s*\n\s*/g, '>').replace(/\s*\n\s*</g, '<');
  const marquee = compactHtml(marqueeSet());

  return `<header class="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md shadow-sm safe-area-top">${topBar}<div class="container mx-auto px-4"><div class="flex items-center justify-between h-16 md:h-20"><a class="flex flex-col items-center leading-none w-24 md:w-28 shrink-0" href="/"><img src="${LOGO_SRC}" alt="Naman" width="240" height="173" class="h-10 md:h-14 w-auto object-contain" /><span class="text-[5.5px] md:text-[7.5px] font-bold text-primary uppercase tracking-[0.05em] mt-0.5 whitespace-nowrap opacity-80 scale-95 origin-center">Seva • Suvidha • Samarpan</span></a><div class="hidden lg:flex flex-1 justify-center px-8"><div class="w-full max-w-2xl"><div class="relative undefined"><div class="relative w-full"><input type="text" placeholder="Search city, package, and pooja..." class="w-full h-11 pl-4 pr-12 rounded-full border border-border bg-secondary/50 focus:bg-white focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all" value="" /><button class="absolute right-1 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary/90 transition-colors pointer-events-none">${icon.search('w-4 h-4')}</button></div></div></div></div><div class="flex items-center gap-3 shrink-0"><button class="lg:hidden p-2 text-stone-900 rounded-full hover:bg-secondary transition-colors">${icon.search('w-5 h-5')}</button><a id="header-cart-icon" class="relative p-2 rounded-full hover:bg-secondary transition-colors mr-2" href="/cart">${icon.shoppingCart('w-5 h-5 text-stone-700')}</a><div class="hidden md:flex items-center gap-2"><a class="bg-green-600 hover:bg-green-700 text-white font-extrabold py-2 px-6 rounded-full mr-4 transition-all shadow-md hover:shadow-lg animate-pulse whitespace-nowrap inline-flex items-center justify-center md:w-[258px]" href="/referral"> Spread Sanatan Dharma</a><a href="${attr(loginHref(pathname, search))}"><button class="${buttonClass({ variant: 'outline', size: 'sm', className: 'text-stone-900 rounded-full gap-2' })}">${icon.user('w-4 h-4')}Login</button></a></div><button type="button" aria-label="Open menu" aria-expanded="false" class="lg:hidden p-2 rounded-full hover:bg-secondary text-stone-900 transition-colors">${icon.menu('w-5 h-5', ' aria-hidden="true"')}</button></div></div></div><div class="hidden lg:block bg-primary text-primary-foreground"><div class="container mx-auto px-4"><div class="flex items-center justify-center gap-8 h-12">${navItems}<div class="relative group"><a class="font-medium transition-colors flex items-center gap-1 ${astroCls}" href="/astro-naman">Astro${icon.chevronDown('w-4 h-4')}</a><div class="absolute z-50 top-full left-1/2 -translate-x-1/2 pt-2 w-48 transition-all origin-top flex flex-col opacity-0 scale-95 invisible"><div class="bg-white rounded-xl shadow-xl border border-border py-2 px-1"><a class="block px-4 py-2.5 text-sm font-medium text-slate-700 hover:text-primary hover:bg-slate-50 rounded-lg transition-colors" href="/ai-kundli">AI Kundli</a><a class="block px-4 py-2.5 text-sm font-medium text-slate-700 hover:text-primary hover:bg-slate-50 rounded-lg transition-colors" href="/vedic-consultants">Vedic Consultant</a><a class="block px-4 py-2.5 text-sm font-medium text-slate-700 hover:text-primary hover:bg-slate-50 rounded-lg transition-colors" href="/zodiac-signs">Zodiac Signs</a></div></div></div><a class="font-medium transition-colors ${simpleCls('/devotee-wall')}" href="/devotee-wall">Sanatan Wall</a></div></div></div><div class="hidden lg:block bg-primary/10 border-t border-primary/20"><div class="container mx-auto px-4 overflow-hidden"><div class="flex items-center h-8 text-primary animate-marquee-continuous w-max">${marquee}${marquee}${marquee}${marquee}</div></div></div></header>`;
};

/** Mirrors Footer.tsx 1:1 for the homepage. */
export const renderHomeFooter = (): string => `<footer class="bg-foreground text-white"><div class="container mx-auto px-4 py-12 md:py-16"><div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12"><div class="space-y-6"><a class="flex flex-col items-start leading-none" href="/"><img src="${FOOTER_LOGO_SRC}" alt="Naman" width="600" height="433" loading="lazy" class="h-20 w-auto object-contain" /><span class="text-[7px] font-bold text-primary uppercase tracking-[0.05em] mt-1 whitespace-nowrap opacity-80">Seva • Suvidha • Samarpan</span></a><p class="text-white/70 leading-relaxed">Experience divine ease with Guided Darshan Assistance from Namandarshan. A knowledgeable Pandit Ji will accompany you, guide you through the temple, and share insights about the temple's history and significance, prioritizing tranquility and reverence.</p><div class="flex gap-4"><a href="https://www.facebook.com/people/Naman-Darshan/61562897897801/" target="_blank" rel="noopener noreferrer" class="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-primary transition-colors">${icon.facebook('w-5 h-5')}</a><a href="https://www.instagram.com/namandarshanofficial/" target="_blank" rel="noopener noreferrer" class="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-primary transition-colors">${icon.instagram('w-5 h-5')}</a><a href="https://www.youtube.com/@Naman.Darshan" target="_blank" rel="noopener noreferrer" class="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-primary transition-colors">${icon.youtube('w-5 h-5')}</a><a href="https://www.linkedin.com/company/naman-darshan/" target="_blank" rel="noopener noreferrer" class="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-primary transition-colors">${icon.linkedin('w-5 h-5')}</a></div></div><div class="lg:pl-12"><h3 class="font-display text-xl font-semibold mb-6">Quick Links</h3><ul class="space-y-3">${compactHtml(footerList(FOOTER_SUPPORT))}</ul></div><div class="lg:pl-12"><h3 class="font-display text-xl font-semibold mb-6">Popular Yatras</h3><ul class="space-y-3">${compactHtml(footerList(FOOTER_YATRAS))}</ul><div class="mt-8"><h3 class="font-display text-xl font-semibold mb-4">Our App</h3><ul class="space-y-3"><li><a class="text-white/70 hover:text-primary transition-colors" href="/namandarshan-app">App</a></li></ul></div></div><div class="lg:pl-12"><h3 class="font-display text-xl font-semibold mb-6">Our Services</h3><ul class="space-y-3">${FOOTER_SERVICES.map((link) => link.name === 'International Temple' ? `<li><button class="text-white/70 hover:text-primary transition-colors text-left">${esc(link.name)}</button></li>` : `<li><a class="text-white/70 hover:text-primary transition-colors" href="${attr(link.href)}">${esc(link.name)}</a></li>`).join('')}</ul></div></div></div><div class="border-t border-white/10"><div class="container mx-auto px-4 py-6"><div class="flex flex-col md:flex-row items-center justify-between gap-4"><p class="text-white/50 text-sm text-center">Copyright 2026 by NAMANDARSHAN (Namandarshan is an alliance of Traininglobe Consultancy Private Limited)</p><p class="text-white/50 text-xs text-center max-w-xl">Guided Darshan Assistance is designed to provide dedicated guide and accompaniment services from local Pandit Jis for temple visits.</p></div></div></div></footer>`;

/** Mirrors Toaster + Sonner + FloatingActionButtons 1:1 for the homepage. */
export const renderHomeAppChrome = (): string => `<div role="region" aria-label="Notifications (F8)" tabindex="-1" style="pointer-events:none"><ol tabindex="-1" class="fixed top-0 z-[100] flex max-h-screen w-full flex-col-reverse p-4 sm:bottom-0 sm:right-0 sm:top-auto sm:flex-col md:max-w-[420px]"></ol></div><section aria-label="Notifications alt+T" tabindex="-1" aria-live="polite" aria-relevant="additions text" aria-atomic="false"></section><div class="fixed bottom-6 right-6 z-50 flex flex-col gap-4 items-center md:items-center"><a aria-label="Refer a friend and spread Sanatan Dharma" class="inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&amp;_svg]:pointer-events-none [&amp;_svg]:size-4 [&amp;_svg]:shrink-0 text-primary-foreground hover:bg-primary/90 hover:shadow-lg h-14 w-14 rounded-full bg-gradient-sacred hover:shadow-glow hover:scale-110 transition-all duration-300 shadow-xl" data-state="closed" href="/referral">${icon.gift('h-7 w-7 text-white animate-pulse', ' aria-hidden="true"')}</a><div class="relative flex items-center justify-end"><a href="${attr(FAB_WHATSAPP_URL)}" target="_blank" rel="noopener noreferrer" aria-label="Chat with Naman Darshan on WhatsApp (opens in a new tab)" class="inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&amp;_svg]:pointer-events-none [&amp;_svg]:size-4 [&amp;_svg]:shrink-0 text-primary-foreground h-14 w-14 rounded-full bg-[#25D366] hover:bg-[#128C7E] hover:shadow-xl hover:scale-110 transition-all duration-300 shadow-xl" data-state="closed"><svg viewBox="0 0 24 24" class="h-7 w-7 text-white" fill="currentColor" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" /></svg></a></div></div>`;

export interface DocumentHead {
  title: string;
  description: string;
  canonical: string;
  keywords?: string;
  image?: string;
  robots?: string;
  /**
   * @deprecated Superseded by `page`. Structured data is now generated from the
   * route's own content record rather than stored as a second, schema-only copy.
   * Still declared so renderers that have not been converted keep type-checking;
   * the value is no longer emitted.
   */
  structuredData?: string;
  /**
   * Route-specific content for the JSON-LD graph. Anything omitted is derived from
   * the head itself (canonical, title, description, image) and from the URL
   * hierarchy, so most routes need to supply nothing at all.
   */
  page?: Partial<PageRecord>;
  /**
   * The record's manually authored JSON-LD (Admin CMS `structuredData`), passed
   * through untouched. When it is valid it replaces the generated graph entirely;
   * when it is present but invalid the page ships no JSON-LD at all. Leave it
   * undefined for routes that have no manual schema field.
   */
  manualSchema?: unknown;
  /**
   * @deprecated No longer read. <SEO> no longer emits a per-page Organization
   * block, so there is nothing left for a page to opt out of. Kept so existing
   * renderers that still pass it keep type-checking.
   */
  organizationSchema?: boolean;
  preloadImages?: Array<{ href: string; media?: string; fetchPriority?: string }>;
}

/**
 * One JSON-LD graph per indexable URL. The generated page graph already contains
 * the Organization + WebSite identity, so it replaces the site-wide block rather
 * than sitting alongside it. Routes with no record (noindex, or no canonical) fall
 * back to the identity alone.
 */
const pageJsonLd = (head: DocumentHead): string => {
  const manual = parseManualSchema(head.manualSchema);
  if (manual.status === 'valid') return renderManualSchemaScripts(manual.blocks);
  if (manual.status === 'invalid') {
    // Never substitute the generated graph for a broken manual one.
    console.warn(`[schema] invalid manual JSON-LD for ${head.canonical}: ${manual.error}`);
    return renderManualSchemaInvalidMarker();
  }
  return pageSchemaFor(head) || SITE_JSON_LD;
};

export interface DocumentOptions {
  head: DocumentHead;
  body: string;
  /** `window.__INITIAL_*__` bootstrap assignments, already serialised. */
  bootstrap?: string;
  /** Optional route-specific app chrome override (used by homepage). */
  chrome?: string;
}

/**
 * Wraps rendered markup in the same document shell the SPA ships (index.html):
 * same charset/viewport, same stylesheet and entry bundle, same #root container,
 * so React hydrates the server markup instead of booting a fresh client render.
 */
export const renderDocument = ({ head, body, bootstrap, chrome }: DocumentOptions): string => `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <meta http-equiv="Content-Security-Policy" content="${CSP}" />
    <title data-rh="true">${esc(head.title)}</title>
    <meta data-rh="true" name="description" content="${attr(head.description)}" />${head.keywords ? `
    <meta data-rh="true" name="keywords" content="${attr(head.keywords)}" />` : ''}${head.robots ? `
    <meta data-rh="true" name="robots" content="${attr(head.robots)}" />` : ''}
    <meta data-rh="true" property="og:type" content="website" />
    <meta data-rh="true" property="og:title" content="${attr(head.title)}" />
    <meta data-rh="true" property="og:description" content="${attr(head.description)}" />
    <meta data-rh="true" property="og:url" content="${attr(head.canonical)}" />${head.image ? `
    <meta data-rh="true" property="og:image" content="${attr(head.image)}" />` : ''}
    <meta data-rh="true" name="twitter:card" content="summary_large_image" />
    <meta data-rh="true" name="twitter:title" content="${attr(head.title)}" />
    <meta data-rh="true" name="twitter:description" content="${attr(head.description)}" />${head.image ? `
    <meta data-rh="true" name="twitter:image" content="${attr(head.image)}" />` : ''}
    <link data-rh="true" rel="canonical" href="${attr(head.canonical)}" />
    <link rel="icon" type="image/webp" href="/naman.webp" />${(head.preloadImages || []).map((p) => `
    <link data-rh="true" rel="preload" as="image" href="${attr(p.href)}"${p.media ? ` media="${attr(p.media)}"` : ''}${p.fetchPriority ? ` fetchpriority="${attr(p.fetchPriority)}"` : ''} />`).join('')}
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link rel="stylesheet" crossorigin href="${ENTRY_CSS}" />
    ${GTM_SNIPPET}
    ${META_PIXEL_SNIPPET}
    ${pageJsonLd(head)}
</head>
<body>
    ${META_PIXEL_NOSCRIPT}
    ${GTM_NOSCRIPT}
    <div id="google_translate_element"></div>${bootstrap ? `
    <script>${bootstrap}</script>` : ''}
    <div id="root">${chrome ?? renderAppChrome()}${body}</div>
    <script type="module" crossorigin src="${ENTRY_JS}"></script>
</body>
</html>`;
