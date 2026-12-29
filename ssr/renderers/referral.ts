// SSR for /referral
//   src/pages/Referral.tsx
//   src/components/referral/DevotionSlider.tsx
//
// All copy is hardcoded in the page. First-paint state reproduced here:
//   copied = false, generatedCode = "" (the success panel is absent),
//   isGenerating = false, both inputs empty, slider on slide 0.
// The page derives its share message from `window.location.origin`; the server
// uses the production origin, which is what a visitor on namandarshan.com sees.

import { attr, esc } from '../html.js';
import { icon } from '../icons.js';
import { renderFooter, renderHeader } from '../shell.js';
import { renderShareGuide } from '../components/shareGuide.js';
import { buttonClass, cn } from '../ui.js';
import { DEFAULT_SEO_DESCRIPTION, DEFAULT_SEO_TITLE } from '../components/layout.js';
import type { RenderResult } from '../types.js';
import { ssrAsset } from '../assetManifest.js';

const NAMAN_LOGO = ssrAsset('src/assets/naman-header.webp');
const BASE_URL = 'https://namandarshan.com';

const INPUT_BASE =
  'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm';
const LABEL_BASE = 'text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70';

/** With no generated code yet, the referral link is just the site origin. */
const SHARE_MESSAGE = `Namaste! 🙏 I am sharing a divine opportunity with you. Join Namandarshan to experience Guided Darshan Assistance and Puja services. Let's spread the light of Sanatan Dharma together. 🚩 Join here: ${BASE_URL}`;

const ADVANTAGE_POINTS: Array<{ iconSvg: string; title: string; desc: string }> = [
  {
    iconSvg: icon.clock('w-7 h-7'),
    title: 'Guided Darshan Assistance',
    desc: "A knowledgeable Pandit Ji will accompany you, guide you through the temple, and share insights about the temple's history and significance.",
  },
  {
    iconSvg: icon.shieldCheck('w-7 h-7'),
    title: 'Verified Pujas',
    desc: 'Authentic Vedic rituals performed by experienced priests at sacred Tirthas, with complete transparency.',
  },
  {
    iconSvg: icon.heart('w-7 h-7'),
    title: 'Elderly Support',
    desc: 'Dedicated assistance for senior citizens, making their dream pilgrimages comfortable and hassle-free.',
  },
  {
    iconSvg: icon.gift('w-7 h-7'),
    title: 'Sacred Prasadam',
    desc: 'Fresh, pure, and authentic prasadam from famous temples delivered directly to your doorstep.',
  },
];

const FEATURE_HIGHLIGHTS: Array<{ iconSvg: string; title: string; desc: string; path: string }> = [
  {
    iconSvg: icon.sparkles('w-10 h-10'),
    title: 'AI Kundali',
    desc: 'Get personalized astrological insights and spiritual guidance powered by advanced AI.',
    path: '/ai-kundali',
  },
  {
    iconSvg: icon.map('w-10 h-10'),
    title: 'AI Yatra Planner',
    desc: 'Customized pilgrimage itineraries that respect your time, budget, and spiritual needs.',
    path: '/ai-yatra-planner',
  },
  {
    iconSvg: icon.video('w-10 h-10'),
    title: 'Live Darshan',
    desc: 'Stay connected with your deity through high-quality live streaming of Aarti and Darshan.',
    path: '/live-darshan',
  },
  {
    iconSvg: icon.calendar('w-10 h-10'),
    title: 'Hindu Calendar',
    desc: 'A comprehensive guide to Tithis, Muhurats, and festivals to keep your spiritual life on track.',
    path: '/hindu-calendar',
  },
];

const VALUES: Array<{ iconSvg: string; title: string; desc: string }> = [
  {
    iconSvg: icon.heart('w-8 h-8 text-saffron group-hover:text-white transition-colors'),
    title: 'Devotion First',
    desc: 'Every referral helps someone connect more deeply with their faith through seamless divine experiences.',
  },
  {
    iconSvg: icon.shieldCheck('w-8 h-8 text-saffron group-hover:text-white transition-colors'),
    title: 'Authenticity',
    desc: 'We ensure genuine temple experiences, verified pujas, and sacred prasadam delivered with complete trust.',
  },
  {
    iconSvg: icon.flame('w-8 h-8 text-saffron group-hover:text-white transition-colors'),
    title: 'Spreading Dharma',
    desc: 'Sharing Namandarshan is a way to spread the values and traditions of Sanatan Dharma across communities.',
  },
  {
    iconSvg: icon.mapPin('w-8 h-8 text-saffron group-hover:text-white transition-colors'),
    title: 'Accessibility',
    desc: 'Making it easy for everyone, especially the elderly, to access sacred sites without physical or financial hurdles.',
  },
  {
    iconSvg: icon.users('w-8 h-8 text-saffron group-hover:text-white transition-colors'),
    title: 'Community',
    desc: 'Growing the Naman Parivar together, building a community united by faith and spiritual purpose.',
  },
];

const REWARDS: Array<{ iconSvg: string; title: string; desc: string; image: string }> = [
  {
    iconSvg: icon.gift('w-8 h-8'),
    title: 'Prasadam Seva',
    desc: 'Opt to receive sacred Prasadam from a temple of your choice as a divine blessing for your referral.',
    image: '/assets/referral/prasadam_joy.png',
  },
  {
    iconSvg: icon.heart('w-8 h-8'),
    title: 'Chadhava Seva',
    desc: 'Perform a Chadhava Seva in your name at a major temple, earning spiritual merit and blessings.',
    image: '/assets/referral/chadhava_seva.png',
  },
];

const STEPS = [
  { step: '01', title: 'Generate Code', desc: 'Share your email and name to get your unique spiritual referral code.' },
  { step: '02', title: 'Spread the Word', desc: 'Share your link via WhatsApp, Social Media, or Email with your loved ones.' },
  { step: '03', title: 'Earn Merits', desc: 'Watch the community grow and receive sacred Prasadam & Seva rewards.' },
];

const SLIDER_IMAGES = [
  '/assets/referral/slider/1.jpg',
  '/assets/referral/slider/2.png',
  '/assets/referral/slider/3.png',
  '/assets/referral/slider/4.png',
];

const WHATSAPP_ICON =
  '<svg viewBox="0 0 24 24" class="w-7 h-7 text-[#25D366] group-hover:text-white transition-colors duration-300" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" /></svg>';

const X_ICON =
  '<svg viewBox="0 0 24 24" class="w-7 h-7 text-black group-hover:text-white transition-colors duration-300" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932 6.064-6.932zm-1.292 19.49h2.039L6.486 3.24H4.298l13.311 17.403z" /></svg>';

/** RevealOnScroll in its revealed state; className is merged as the component does. */
const reveal = (children: string, className = ''): string =>
  `<div class="${attr(
    cn('duration-1000 ease-out animate-in fade-in slide-in-from-bottom-[50px] opacity-100', className)
  )}" style="animation-duration:1000ms;animation-delay:0ms;opacity:1">${children}</div>`;

const devotionSlider = (): string => `<div class="container mx-auto px-4 py-16">
            <div class="text-center mb-12">
                <h2 class="font-display text-4xl md:text-6xl font-bold text-primary mb-6">
                    Millions of Devotees, One Parivar
                </h2>
                <p class="text-stone-500 text-lg md:text-2xl max-w-3xl mx-auto">
                    Witness the sheer devotion and divine connection experienced by our community at sacred temples across India.
                </p>
            </div>

            <section class="relative flex flex-col items-center justify-center overflow-hidden min-h-[500px] md:min-h-[700px] w-full rounded-[40px] md:rounded-[60px] shadow-2xl border-4 border-white">
                ${SLIDER_IMAGES.map(
                  (img, index) => `<div class="absolute inset-0 w-full h-full transition-opacity duration-1000 z-0 ${
                    index === 0 ? 'opacity-100' : 'opacity-0'
                  }">
                        <img src="${attr(img)}" alt="Devotion Slide ${index + 1}" class="w-full h-full object-cover" />
                        <div class="absolute inset-0 bg-black/10 transition-opacity duration-1000"></div>
                    </div>`
                ).join('')}

                <button class="absolute left-4 md:left-8 z-30 w-12 h-12 rounded-full bg-white/30 backdrop-blur-md border border-white/50 flex items-center justify-center text-white hover:bg-white/80 hover:text-primary transition-all hover:scale-110 group top-1/2 -translate-y-1/2 shadow-lg" aria-label="Previous image">
                    ${icon.chevronLeft('w-8 h-8 group-hover:-translate-x-0.5 transition-transform')}
                </button>

                <button class="absolute right-4 md:right-8 z-30 w-12 h-12 rounded-full bg-white/30 backdrop-blur-md border border-white/50 flex items-center justify-center text-white hover:bg-white/80 hover:text-primary transition-all hover:scale-110 group top-1/2 -translate-y-1/2 shadow-lg" aria-label="Next image">
                    ${icon.chevronRight('w-8 h-8 group-hover:translate-x-0.5 transition-transform')}
                </button>
            </section>
        </div>`;

export const renderReferral = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | null> => {
  const body = `<div class="min-h-screen bg-background flex flex-col">
    ${renderHeader(pathname, search)}

    <main class="flex-grow pt-40 md:pt-48 lg:pt-52 pb-16">
                <div class="container mx-auto px-4 mb-8">
                    <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-4 rounded-2xl shadow-sm border border-primary/10">
                        <nav class="flex items-center space-x-2 text-sm text-muted-foreground">
                            <a href="/" class="hover:text-primary transition-colors">Home</a>
                            <span>/</span>
                            <span class="text-primary font-medium">Referral</span>
                        </nav>
                        ${renderShareGuide()}
                    </div>
                </div>
                <div class="relative overflow-hidden bg-gradient-to-br from-stone-50 via-orange-50/30 to-saffron-light/10 py-16 md:py-24">
                    <div class="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 animate-pulse"></div>
                    <div class="absolute bottom-0 left-0 w-96 h-96 bg-gold/10 rounded-full blur-[100px] translate-y-1/2 -translate-x-1/2 animate-pulse delay-1000"></div>
                    <div class="container mx-auto px-4 relative z-10">
                        <div class="flex flex-col lg:flex-row items-center gap-12 text-center lg:text-left">
                            <div class="flex-1">
                                ${reveal(`<span class="inline-block px-4 py-2 rounded-full bg-orange-100 text-[#E8530A] font-bold text-xs uppercase tracking-widest mb-8 border border-orange-200">
                                        Becoming Part of a Divine Movement
                                    </span>
                                    <h1 class="font-display text-5xl md:text-7xl lg:text-8xl font-bold text-primary mb-10 tracking-tight leading-none">
                                        Spread <span class="text-transparent bg-clip-text bg-gradient-to-r from-primary via-[#E8530A] to-gold">Sanatan Dharma</span>
                                        <img src="${NAMAN_LOGO}" alt="🕉️" class="h-16 md:h-24 inline-block ml-6 animate-divine-bob" />
                                    </h1>
                                    <p class="text-stone-700 text-lg md:text-2xl max-w-4xl mx-auto lg:mx-0 leading-relaxed mb-12 font-medium">
                                        Welcome to Naman Parivar. Our vision goes beyond just a platform; it is a spiritual movement. By the grace of the Almighty, we provide free Darshan to devotees, especially our respected elderly.
                                    </p>
                                    <div class="flex flex-wrap justify-center lg:justify-start gap-6">
                                        <button class="${attr(
                                          buttonClass({
                                            size: 'lg',
                                            className:
                                              'bg-gradient-to-r from-[#FF7A45] to-[#FF9D6C] hover:scale-105 px-12 py-8 text-2xl h-auto rounded-[32px] shadow-[0_20px_50px_rgba(232,83,10,0.3)] transition-all duration-500 group font-bold border-none text-white relative overflow-hidden btn-glow',
                                          })
                                        )}"><span class="relative z-10 flex items-center">
                                                Invite &amp; Share Dharma
                                                ${icon.arrowRight('ml-3 w-8 h-8 transition-transform duration-300 group-hover:translate-x-3 stroke-[3]')}
                                            </span></button>
                                    </div>`)}
                            </div>
                            <div class="flex-1 w-full max-w-xl hidden lg:block">
                                <div class="relative rounded-[2.5rem] overflow-hidden shadow-2xl border-8 border-white animate-fade-in-up">
                                    <img src="/assets/referral/family_puja.png" alt="Family performing Puja" class="w-full h-auto object-cover transform transition-transform duration-1000 hover:scale-105" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>


                ${devotionSlider()}
                <div class="py-24 bg-gradient-to-br from-orange-50 via-white to-gold/10 relative">
                    <div class="absolute inset-0 opacity-[0.05] pointer-events-none" style="background-image:url(&quot;/pattern.svg&quot;)"></div>
                    <div class="container mx-auto px-4 relative">
                        <div class="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center max-w-6xl mx-auto">
                            ${reveal(
                              `<div class="inline-flex items-center gap-3 px-5 py-2.5 rounded-full bg-saffron/10 text-saffron-dark text-sm font-black border-2 border-saffron/20 uppercase tracking-widest">
                                    ${icon.star('w-5 h-5 fill-saffron animate-star-twinkle')}
                                    The Namandarshan Advantage
                                </div>
                                <h2 class="font-display text-5xl md:text-6xl font-bold text-primary leading-[1.1]">
                                    Experience the <span class="text-gradient-sacred bg-[length:200%_200%] animate-gradient-xy">Divine Difference</span>
                                </h2>
                                <p class="text-stone-600 text-xl leading-relaxed italic border-l-8 border-saffron pl-8 py-2 bg-saffron/5 rounded-r-2xl shadow-sm shadow-saffron/10">
                                    ${esc('"Our mission is to simplify devotion, making it accessible, authentic, and deeply meaningful for every devotee."')}
                                </p>

                                <div class="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-6">
                                    ${ADVANTAGE_POINTS.map(
                                      (point, idx) => `<div class="flex gap-5 p-6 rounded-[24px] bg-white shadow-sm border border-stone-100 hover:border-saffron hover:shadow-xl hover:shadow-saffron/10 transition-all duration-500 group animate-divine-bob relative overflow-hidden" style="animation-delay: ${idx * 150}ms">${
                                        point.title === 'Elderly Support'
                                          ? `<div class="absolute inset-0 opacity-5 group-hover:opacity-10 transition-opacity"><img src="/assets/referral/elderly_couple.png" alt="" class="w-full h-full object-cover" /></div>`
                                          : ''
                                      }<div class="shrink-0 w-14 h-14 rounded-2xl bg-gradient-to-br from-saffron to-gold shadow-lg shadow-saffron/30 flex items-center justify-center text-white group-hover:scale-110 transition-transform duration-500 relative z-10">${point.iconSvg}</div><div class="relative z-10"><h4 class="font-bold text-primary text-lg mb-2 group-hover:text-saffron-dark transition-colors">${esc(point.title)}</h4><p class="text-stone-500 text-sm leading-relaxed">${esc(point.desc)}</p></div></div>`
                                    ).join('')}
                                </div>`,
                              'space-y-10'
                            )}

                            ${reveal(
                              `<div class="aspect-square bg-gradient-to-br from-saffron/5 via-gold/10 to-saffron/5 rounded-[40px] md:rounded-[80px] overflow-hidden shadow-inner flex items-center justify-center p-8 md:p-16 border-2 border-white/50 backdrop-blur-sm">
                                    <div class="relative w-full h-full flex items-center justify-center">
                                        <div class="absolute inset-0 overflow-hidden">
                                            <img src="/assets/referral/young_devotee.png" alt="Devotees" class="w-full h-full object-cover" />
                                        </div>

                                    </div>
                                </div>
                                <div class="absolute -bottom-16 -left-4 md:-bottom-20 md:-left-10 bg-white p-5 md:p-8 rounded-[24px] md:rounded-[32px] shadow-2xl border-4 border-gold/20 max-w-[180px] md:max-w-[240px] animate-divine-bob group">
                                    <p class="text-[10px] md:text-xs text-stone-400 font-black uppercase tracking-tighter mb-2">Helping Devotees</p>
                                    <p class="text-3xl md:text-5xl font-display font-black text-saffron mb-2 group-hover:scale-110 transition-transform duration-500">50,000+</p>
                                    <div class="h-1.5 w-12 bg-saffron rounded-full mb-3"></div>
                                    <p class="text-[10px] md:text-xs text-stone-500 font-medium leading-relaxed">Smiles brought through divine experiences.</p>
                                </div>`,
                              'relative order-first lg:order-last'
                            )}
                        </div>
                    </div>
                </div>

                <div class="py-24 bg-gradient-to-b from-white via-orange-50/20 to-stone-50 relative overflow-hidden">
                    <div class="absolute top-0 left-0 w-full h-24 bg-gradient-to-b from-gold/5 to-transparent"></div>
                    <div class="container mx-auto px-4 relative">
                        ${reveal(
                          `<div class="inline-block px-4 py-1.5 rounded-full bg-sacred-orange/10 text-sacred-orange font-black text-xs tracking-widest uppercase mb-6 border border-sacred-orange/20">
                                Digital Spiritual Oasis
                            </div>
                            <h2 class="font-display text-5xl md:text-6xl font-bold text-primary mb-6">Divine Technology for <span class="text-gradient-sacred">Spiritual Ease</span></h2>
                            <p class="text-stone-500 max-w-3xl mx-auto text-xl leading-relaxed">
                                We bridge ancient traditions with future tech, creating a comprehensive spiritual ecosystem for modern devotees.
                            </p>`,
                          'text-center mb-20 px-4'
                        )}

                        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 max-w-7xl mx-auto">
                            ${FEATURE_HIGHLIGHTS.map((feature) =>
                              reveal(
                                `<a href="${attr(feature.path)}" class="block h-full group"><div class="h-full p-10 rounded-[40px] bg-white border-2 border-stone-100 shadow-[0_15px_40px_rgba(0,0,0,0.03)] hover:border-saffron hover:shadow-2xl hover:shadow-saffron/20 transition-all duration-700 flex flex-col items-center text-center relative overflow-hidden group"><div class="absolute inset-0 bg-gradient-to-br from-saffron/0 via-saffron/[0.03] to-gold/0 opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div><div class="w-20 h-20 rounded-3xl bg-gradient-to-br from-orange-50 to-orange-100/50 shadow-inner flex items-center justify-center text-saffron group-hover:scale-110 group-hover:bg-saffron group-hover:text-white transition-all duration-700 mb-10 border border-orange-100 relative z-10">${feature.iconSvg}</div><h3 class="text-2xl font-bold text-primary mb-5 group-hover:text-saffron-dark transition-colors relative z-10">${esc(feature.title)}</h3><p class="text-stone-500 text-base leading-relaxed mb-8 line-clamp-3 relative z-10">${esc(feature.desc)}</p><div class="mt-auto pt-6 relative z-10"><span class="text-sm font-black text-saffron flex items-center gap-2 group-hover:translate-x-2 transition-all duration-500 opacity-80 group-hover:opacity-100">EXPLORE FEATURE ${icon.arrowRight('w-5 h-5')}</span></div><div class="absolute -bottom-4 -right-4 w-20 h-20 bg-saffron/5 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700"></div></div></a>`,
                                'group relative'
                              )
                            ).join('')}
                        </div>
                    </div>
                </div>

                <div class="py-32 bg-gradient-to-br from-primary via-saffron-dark to-orange-950 text-white relative overflow-hidden">
                    <div class="absolute inset-0 opacity-[0.07] pointer-events-none" style="background-image:url(&quot;/pattern.svg&quot;)"></div>
                    <div class="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white/10 via-transparent to-transparent"></div>
                    <div class="container mx-auto px-4 relative z-10 text-center">
                        ${reveal(
                          `${icon.quote('w-24 h-24 text-gold/30 mx-auto mb-10 animate-pulse')}
                            <h2 class="text-4xl md:text-6xl font-display font-medium leading-[1.2] mb-12 italic">
                                ${esc('"Our vision is to see a world where every devotee can experience the divine without barriers, where ')}<span class="text-gold font-bold">traditions</span>${esc(' are preserved through ')}<span class="text-gold font-bold">technology</span>${esc(', and where every pilgrimage is a journey of ')}<span class="text-gold font-black underline decoration-gold/50 underline-offset-8">pure joy.</span>${esc('"')}
                            </h2>
                            <div class="flex items-center justify-center gap-6">
                                <div class="w-16 h-1 bg-gold/50 rounded-full"></div>
                                <p class="text-gold text-lg font-black tracking-[0.3em] uppercase">Grow the Naman Parivar</p>
                                <div class="w-16 h-1 bg-gold/50 rounded-full"></div>
                            </div>`,
                          'max-w-5xl mx-auto'
                        )}
                    </div>
                    <div class="absolute -top-24 -left-24 w-64 h-64 bg-gold/20 rounded-full blur-[100px] animate-pulse"></div>
                    <div class="absolute -bottom-24 -right-24 w-80 h-80 bg-saffron/20 rounded-full blur-[120px] animate-pulse delay-700"></div>
                </div>

                <div class="py-24 bg-sacred-yellow-light">
                    <div class="container mx-auto px-4">
                        ${reveal(
                          `<div class="inline-block px-4 py-1.5 rounded-full bg-saffron/10 text-saffron-dark font-black text-xs tracking-widest uppercase mb-4 border border-saffron/20">
                                Guided by Faith
                            </div>
                            <h2 class="font-display text-4xl md:text-5xl font-bold text-primary mb-6">Why Share Namandarshan?</h2>
                            <p class="text-stone-500 max-w-2xl mx-auto text-lg">By inviting your loved ones, you are helping us grow a community dedicated to faith, authenticity, and spiritual growth.</p>`,
                          'text-center mb-20'
                        )}
                        <div class="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-8">
                            ${VALUES.map((value) =>
                              reveal(
                                `<div class="absolute top-0 right-0 w-24 h-24 bg-saffron/5 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:scale-150 transition-transform duration-700"></div>
                                    <div class="w-16 h-16 rounded-2xl bg-orange-50 flex items-center justify-center mb-8 group-hover:bg-saffron group-hover:text-white transition-all duration-500 border border-orange-100 group-hover:rotate-12">
                                        ${value.iconSvg}
                                    </div>
                                    <h3 class="font-bold text-xl text-primary mb-4 group-hover:text-saffron transition-colors">${esc(value.title)}</h3>
                                    <p class="text-stone-500 text-base leading-relaxed">${esc(value.desc)}</p>`,
                                'group p-8 rounded-[32px] bg-white border-2 border-stone-100 hover:bg-white hover:border-saffron hover:shadow-[0_20px_50px_rgba(232,83,10,0.12)] hover:-translate-y-3 transition-all duration-500 transform-gpu cursor-default relative overflow-hidden'
                              )
                            ).join('')}
                        </div>
                    </div>
                </div>

                <div class="py-24 bg-gradient-to-b from-sacred-yellow-light to-white relative overflow-hidden">
                    <div class="absolute top-0 right-0 w-64 h-64 bg-saffron/10 rounded-full blur-[80px] animate-pulse"></div>
                    <div class="container mx-auto px-4 relative">
                        <div class="max-w-7xl mx-auto">
                            ${reveal(
                              `<div class="inline-block px-4 py-1.5 rounded-full bg-vermillion/10 text-vermillion font-black text-xs tracking-widest uppercase mb-4 border border-vermillion/20">
                                    Divine Gratitude
                                </div>
                                <h2 class="font-display text-4xl md:text-5xl font-bold text-primary mb-6">Earn Rewards &amp; <span class="text-gradient-sacred">Blessings</span></h2>
                                <p class="text-stone-500 text-lg max-w-2xl mx-auto">Every successful referral brings both material benefits and spiritual merit to your life.</p>`,
                              'text-center mb-20'
                            )}
                            <div class="flex flex-wrap justify-center gap-10 max-w-6xl mx-auto">
                                ${REWARDS.map((reward) =>
                                  reveal(
                                    `<div class="h-48 overflow-hidden relative">
                                            <img src="${attr(reward.image)}" alt="${attr(reward.title)}" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                                            <div class="absolute inset-0 bg-gradient-to-t from-white to-transparent"></div>
                                            <div class="absolute bottom-4 left-1/2 -translate-x-1/2 w-16 h-16 rounded-2xl bg-white shadow-xl flex items-center justify-center text-saffron group-hover:bg-saffron group-hover:text-white transition-all duration-500 border border-orange-50">
                                                ${reward.iconSvg}
                                            </div>
                                        </div>
                                        <div class="p-10 pt-4 text-center">
                                            <h3 class="text-3xl font-bold text-primary mb-5 font-display group-hover:text-saffron-dark transition-colors">${esc(reward.title)}</h3>
                                            <p class="text-stone-600 leading-relaxed text-lg mb-8">${esc(reward.desc)}</p>
                                            <div class="w-16 h-1 bg-saffron/20 mx-auto group-hover:w-32 group-hover:bg-saffron transition-all duration-700"></div>
                                        </div>`,
                                    'flex-1 min-w-[320px] max-w-[450px] bg-white rounded-[48px] shadow-[0_20px_60px_rgba(0,0,0,0.05)] border-2 border-stone-100 hover:border-saffron hover:shadow-2xl hover:shadow-saffron/15 hover:-translate-y-4 transition-all duration-700 transform-gpu group relative overflow-hidden'
                                  )
                                ).join('')}
                            </div>
                        </div>
                    </div>
                </div>

                <div class="py-24 bg-white">
                    <div class="container mx-auto px-4">
                        ${reveal(
                          `<h2 class="font-display text-4xl md:text-5xl font-bold text-primary mb-6">Simple Steps to Share Dharma</h2>
                            <p class="text-stone-500 text-lg">Joining the movement is easier than you think.</p>`,
                          'text-center mb-20'
                        )}
                        <div class="max-w-5xl mx-auto relative">
                            <div class="hidden md:block absolute top-10 left-0 w-full h-0.5 bg-gradient-to-r from-transparent via-saffron/40 to-transparent -translate-y-1/2 z-0"></div>

                            <div class="grid grid-cols-1 md:grid-cols-3 gap-12">
                                ${STEPS.map((item) =>
                                  reveal(
                                    `<div class="flex flex-col items-center text-center group">
                                            <div class="w-20 h-20 rounded-full bg-saffron text-white flex items-center justify-center text-2xl font-black mb-8 shadow-xl shadow-saffron/30 group-hover:scale-125 group-hover:bg-primary transition-all duration-500 relative">
                                                ${esc(item.step)}
                                                <div class="absolute inset-0 rounded-full bg-saffron animate-ping opacity-20"></div>
                                            </div>
                                            <h4 class="font-bold text-2xl text-primary mb-4 group-hover:text-saffron transition-colors">${esc(item.title)}</h4>
                                            <p class="text-stone-500 text-base leading-relaxed">${esc(item.desc)}</p>
                                        </div>`,
                                    'relative z-10'
                                  )
                                ).join('')}
                            </div>
                        </div>
                    </div>
                </div>

                <div class="py-24 bg-gradient-to-b from-stone-50 to-white relative overflow-hidden">
                    <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-[500px] bg-saffron/5 rounded-full blur-[120px] pointer-events-none"></div>
                    <div class="container mx-auto px-4 relative">
                        <div class="max-w-4xl mx-auto">
                            ${reveal(
                              `<div class="absolute top-0 left-0 w-full h-3 bg-gradient-to-r from-saffron via-gold to-saffron"></div>

                                <div class="text-center mb-16 px-4">
                                    <div class="inline-block p-4 rounded-full bg-saffron/10 mb-8 border border-saffron/20 shadow-inner">
                                        ${icon.user('w-10 h-10 text-saffron')}
                                    </div>
                                    <h2 class="font-display text-4xl md:text-5xl font-bold text-primary mb-4 leading-tight">Join the Naman Parivar</h2>
                                    <p class="text-stone-500 text-xl font-medium">Generate your unique code and start spreading the light of Dharma.</p>
                                </div>

                                <div class="space-y-10 max-w-2xl mx-auto">
                                    <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        <div class="space-y-4">
                                            <label for="referrerName" class="${attr(cn(LABEL_BASE, 'text-stone-700 font-black text-sm uppercase tracking-widest pl-2'))}">Full Name</label>
                                            <div class="relative group">
                                                ${icon.user('absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 text-stone-300 group-focus-within:text-saffron transition-colors')}
                                                <input type="text" id="referrerName" placeholder="Enter your name" class="${attr(
                                                  cn(
                                                    INPUT_BASE,
                                                    'pl-14 h-16 rounded-2xl border-2 border-stone-100 focus:border-saffron focus:ring-4 focus:ring-saffron/10 text-lg font-medium transition-all shadow-sm'
                                                  )
                                                )}" value="" />
                                            </div>
                                        </div>
                                        <div class="space-y-4">
                                            <label for="userEmail" class="${attr(cn(LABEL_BASE, 'text-stone-700 font-black text-sm uppercase tracking-widest pl-2'))}">Email Address</label>
                                            <div class="relative group">
                                                ${icon.mail('absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 text-stone-300 group-focus-within:text-saffron transition-colors')}
                                                <input type="email" id="userEmail" placeholder="Enter your email" class="${attr(
                                                  cn(
                                                    INPUT_BASE,
                                                    'pl-14 h-16 rounded-2xl border-2 border-stone-100 focus:border-saffron focus:ring-4 focus:ring-saffron/10 text-lg font-medium transition-all shadow-sm'
                                                  )
                                                )}" value="" />
                                            </div>
                                        </div>
                                    </div>

                                    <button class="${attr(
                                      buttonClass({
                                        className:
                                          'w-full h-auto py-5 md:h-20 bg-gradient-to-r from-saffron via-sacred-orange to-saffron bg-[length:200%_200%] animate-gradient-xy text-white text-lg md:text-2xl font-black rounded-3xl shadow-[0_20px_50px_rgba(232,83,10,0.25)] hover:shadow-[0_25px_60px_rgba(232,83,10,0.4)] transition-all transform hover:-translate-y-1 active:scale-95 disabled:opacity-70 group',
                                      })
                                    )}">GENERATE CODE${icon.arrowRight('ml-3 w-6 h-6 md:w-8 md:h-8 group-hover:translate-x-2 transition-transform')}</button>

                                </div>`,
                              'bg-white p-10 md:p-16 rounded-[60px] shadow-[0_30px_100px_rgba(232,83,10,0.1)] border-2 border-orange-50 relative overflow-hidden'
                            )}
                        </div>
                    </div>
                </div>

                <div class="py-24 bg-gradient-to-b from-white to-stone-50 relative overflow-hidden">
                    <div class="container mx-auto px-4 relative">
                        ${reveal(
                          `<h2 class="font-display text-4xl md:text-5xl font-bold text-primary mb-12">Invite the Dharma Parivar</h2>
                                                    <div class="bg-white p-6 md:p-16 rounded-[40px] md:rounded-[60px] shadow-[0_35px_80px_rgba(0,0,0,0.06)] border border-stone-100 relative mb-16">
                                <div class="max-w-2xl mx-auto">
                                    <div class="text-left p-6 md:p-10 rounded-[24px] md:rounded-[32px] bg-stone-50/50 border-2 border-dashed border-stone-200 mb-12 relative group hover:border-saffron transition-colors duration-500">
                                        ${icon.quote('absolute top-4 left-4 w-6 h-6 md:w-10 md:h-10 text-stone-200')}
                                        <p class="text-stone-700 italic text-base md:text-2xl leading-relaxed font-medium break-words">
                                            ${esc(SHARE_MESSAGE)}
                                        </p>
                                    </div>

                                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 mb-12">
                                        <button class="${attr(
                                          buttonClass({
                                            variant: 'outline',
                                            className:
                                              'h-auto py-5 md:h-20 text-base md:text-xl font-black rounded-2xl border-2 border-stone-200 hover:border-saffron hover:bg-saffron hover:text-white transition-all shadow-md flex items-center justify-center gap-4 group',
                                          })
                                        )}"><span class="flex items-center gap-3">${icon.copy('w-6 h-6 md:w-8 md:h-8 group-hover:scale-110 transition-transform')} COPY MESSAGE</span></button>
                                        <button class="${attr(
                                          buttonClass({
                                            variant: 'outline',
                                            className:
                                              'h-auto py-5 md:h-20 text-base md:text-xl font-black rounded-2xl border-2 border-stone-200 hover:border-gold hover:bg-gold hover:text-white transition-all shadow-md flex items-center justify-center gap-4 group',
                                          })
                                        )}">${icon.arrowRight('w-6 h-6 md:w-8 md:h-8 group-hover:translate-x-2 transition-transform')} COPY LINK</button>
                                    </div>

                                    <div class="flex flex-wrap justify-center gap-6">
                                        <button class="${attr(
                                          buttonClass({
                                            variant: 'outline',
                                            size: 'icon',
                                            className:
                                              'w-16 h-16 rounded-2xl border-primary/10 hover:border-[#25D366] hover:bg-[#25D366] group transition-all duration-300 hover:-translate-y-1 hover:shadow-lg',
                                          })
                                        )}">${WHATSAPP_ICON}</button>
                                        <button class="${attr(
                                          buttonClass({
                                            variant: 'outline',
                                            size: 'icon',
                                            className:
                                              'w-16 h-16 rounded-2xl border-primary/10 hover:border-[#1877F2] hover:bg-[#1877F2] group transition-all duration-300 hover:-translate-y-1 hover:shadow-lg',
                                          })
                                        )}">${icon.facebook('w-7 h-7 text-[#1877F2] group-hover:text-white transition-colors duration-300')}</button>
                                        <button class="${attr(
                                          buttonClass({
                                            variant: 'outline',
                                            size: 'icon',
                                            className:
                                              'w-16 h-16 rounded-2xl border-primary/10 hover:border-black hover:bg-black group transition-all duration-300 hover:-translate-y-1 hover:shadow-lg',
                                          })
                                        )}">${X_ICON}</button>
                                        <button class="${attr(
                                          buttonClass({
                                            variant: 'outline',
                                            size: 'icon',
                                            className:
                                              'w-16 h-16 rounded-2xl border-primary/10 hover:border-[#0A66C2] hover:bg-[#0A66C2] group transition-all duration-300 hover:-translate-y-1 hover:shadow-lg',
                                          })
                                        )}">${icon.linkedin('w-7 h-7 text-[#0A66C2] group-hover:text-white transition-colors duration-300')}</button>
                                    </div>
                                </div>
                            </div>`,
                          'max-w-4xl mx-auto text-center'
                        )}
                    </div>
                </div>

    </main>

    ${renderFooter()}
  </div>`;

  return {
    head: {
      title: 'Spread Sanatan Dharma - Refer & Earn Blessings | Naman Darshan',
      description:
        'Invite friends and family to Naman Darshan, spread Sanatan Dharma, and earn sacred Prasadam and Chadhava Seva blessings.',
      canonical,
    },
    body,
  };
};
