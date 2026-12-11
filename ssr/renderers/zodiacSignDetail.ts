// SSR for /zodiac-signs/:slug — src/pages/ZodiacSigns/ZodiacSignDetail.tsx
//
// Records come from src/data/zodiacData.ts, imported directly (no asset imports
// in that module), so the page and the renderer share one source of truth.
//
// Client state on first paint: `activeTab` is 'overview', so only the overview
// panel is rendered — the other six tab panels are absent from the DOM, exactly
// as in the browser. An unknown slug returns null so the existing client-side
// "Zodiac Sign Not Found" view keeps handling it.

import { attr, esc } from '../html.js';
import { icon } from '../icons.js';
import { renderFooter, renderHeader } from '../shell.js';
import { renderShareGuide } from '../components/shareGuide.js';
import type { RenderResult } from '../types.js';
import { zodiacSigns } from '../../src/data/zodiacData.js';

type Sign = (typeof zodiacSigns)[number];

const TABS: Array<{ id: string; label: string; iconSvg: string }> = [
  { id: 'overview', label: 'Overview', iconSvg: icon.info('w-4 h-4') },
  { id: 'nature', label: 'Nature', iconSvg: icon.flame('w-4 h-4') },
  { id: 'love', label: 'Love', iconSvg: icon.heart('w-4 h-4') },
  { id: 'career', label: 'Career', iconSvg: icon.briefcase('w-4 h-4') },
  { id: 'health', label: 'Health', iconSvg: icon.activity('w-4 h-4') },
  { id: 'profiles', label: 'Profiles', iconSvg: icon.users('w-4 h-4') },
  { id: 'facts', label: 'Facts & FAQ', iconSvg: icon.circleHelp('w-4 h-4') },
];

const tabNav = (): string =>
  `<div class="sticky top-24 z-20 bg-white/80 backdrop-blur-md border-b border-stone-100 mb-12 -mx-4 px-4 overflow-x-auto no-scrollbar">
                        <div class="container mx-auto">
                            <div class="flex gap-8 min-w-max">
                                ${TABS.map(
                                  (tab) =>
                                    `<button class="flex items-center gap-2 py-4 border-b-2 transition-all font-bold text-sm uppercase tracking-wider ${
                                      tab.id === 'overview'
                                        ? 'border-[#ce2127] text-[#ce2127]'
                                        : 'border-transparent text-stone-400 hover:text-stone-600'
                                    }">${tab.iconSvg}${esc(tab.label)}</button>`
                                ).join('')}
                            </div>
                        </div>
                    </div>`;

/** The gradient "lucky factor" tiles, rendered when the record carries luckyFactors. */
const luckyFactorTiles = (sign: Sign): string => {
  const lf: any = (sign as any).luckyFactors;
  const items: Array<{ label: string; value: string; iconSvg: string; color: string }> = [
    { label: 'Lucky Day', value: lf.day, iconSvg: icon.calendar('w-8 h-8'), color: 'from-blue-600 to-indigo-700' },
    { label: 'Lucky Numbers', value: lf.numbers, iconSvg: icon.zap('w-8 h-8'), color: 'from-purple-600 to-fuchsia-700' },
    { label: 'Lucky Colors', value: lf.colors, iconSvg: icon.palette('w-8 h-8'), color: 'from-pink-500 to-rose-600' },
    { label: 'Birthstones', value: (lf.birthstones || []).join(', '), iconSvg: icon.gem('w-8 h-8'), color: 'from-emerald-600 to-teal-700' },
    { label: 'Lucky Stones', value: (lf.stones || []).join(', '), iconSvg: icon.star('w-8 h-8'), color: 'from-orange-500 to-amber-600' },
    { label: 'Lucky Metals', value: (lf.metals || []).join(', '), iconSvg: icon.shieldCheck('w-8 h-8'), color: 'from-indigo-600 to-blue-800' },
  ];
  if (lf.exaltation) {
    items.push({ label: 'Exaltation', value: lf.exaltation, iconSvg: icon.sun('w-8 h-8'), color: 'from-yellow-500 to-amber-600' });
  }
  if (lf.debilitation) {
    items.push({ label: 'Debilitation', value: lf.debilitation, iconSvg: icon.moon('w-8 h-8'), color: 'from-blue-400 to-indigo-500' });
  }

  return `<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">${items
    .map(
      (item) => `<div class="flex flex-col gap-6 p-10 rounded-[3rem] bg-gradient-to-br ${item.color} text-white shadow-2xl transition-all relative overflow-hidden group min-h-[220px]"><div class="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-all duration-700"></div><div class="w-16 h-16 rounded-[1.5rem] bg-white/20 backdrop-blur-md flex items-center justify-center shrink-0 shadow-xl border border-white/30 relative z-10">${item.iconSvg}</div><div class="relative z-10 flex flex-col gap-2"><span class="text-[11px] font-black uppercase tracking-[0.3em] block opacity-80 leading-none">${esc(item.label)}</span><span class="font-black text-2xl md:text-2xl leading-tight break-words">${esc(item.value)}</span></div></div>`
    )
    .join('')}</div>`;
};

const quickFactRows = (sign: Sign): string => {
  const facts: Array<{ label: string; value: string }> = [
    { label: 'Sanskrit Name', value: sign.sanskritName },
    { label: 'Meaning', value: sign.meaning },
    { label: 'Date Range', value: sign.dates },
    { label: 'Element', value: sign.element },
    { label: 'Ruling Planet', value: sign.rulingPlanet },
    { label: 'Ruling House', value: sign.rulingHouse },
    { label: 'Nature', value: sign.nature },
    { label: 'Lucky Number', value: sign.luckyNumber },
    { label: 'Lucky Color', value: sign.luckyColor },
    { label: 'Lucky Stone', value: sign.luckyStone },
  ];
  return `<div class="grid grid-cols-1 md:grid-cols-2 gap-8">${facts
    .map(
      (fact) => `<div class="flex justify-between items-center py-6 border-b border-stone-100 last:border-0" style="opacity:0;transform:translateY(10px)"><span class="font-black text-stone-400 text-xs uppercase tracking-widest">${esc(fact.label)}</span><span class="font-black text-stone-800 text-2xl">${esc(fact.value)}</span></div>`
    )
    .join('')}</div>`;
};

const lifeInsightTiles = (sign: Sign): string => {
  const li: any = (sign as any).lifeInsights;
  const items = [
    { label: 'Inner Need', value: li.need, color: 'from-purple-600 to-purple-800 text-white', iconSvg: icon.zap('w-8 h-8') },
    { label: 'Life Goal', value: li.goal, color: 'from-blue-600 to-blue-800 text-white', iconSvg: icon.target('w-8 h-8') },
    { label: 'Motto', value: li.motto, color: 'from-emerald-600 to-emerald-800 text-white', iconSvg: icon.quote('w-8 h-8') },
    { label: 'Balance', value: li.balance, color: 'from-orange-500 to-orange-700 text-white', iconSvg: icon.scale('w-8 h-8') },
  ];
  return `<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 pt-8" style="opacity:0;transform:translateY(10px)">${items
    .map(
      (insight) => `<div class="bg-gradient-to-br ${insight.color} p-10 rounded-[3rem] shadow-2xl flex flex-col items-center text-center relative overflow-hidden group"><div class="absolute -bottom-10 -left-10 w-32 h-32 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-all duration-700"></div><div class="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center mb-8 shadow-xl border border-white/30">${insight.iconSvg}</div><span class="text-[10px] font-black uppercase tracking-[0.4em] mb-4 opacity-70">${esc(insight.label)}</span><span class="font-black text-xl leading-tight">${esc(`"${insight.value}"`)}</span></div>`
    )
    .join('')}</div>`;
};

const preferenceLists = (sign: Sign): string => {
  const p: any = (sign as any).preferences;
  const list = (items: string[], liClass: string, dotClass: string) =>
    items
      .map(
        (item) => `<li class="flex items-center gap-5 ${liClass}"><div class="w-4 h-4 rounded-full ${dotClass}"></div> ${esc(item)}</li>`
      )
      .join('');
  return `<div class="grid md:grid-cols-2 gap-12 pt-12" style="opacity:0;transform:translateY(10px)"><div class="bg-gradient-to-br from-emerald-50 to-white p-12 rounded-[4rem] border border-emerald-100 shadow-2xl relative overflow-hidden"><div class="absolute -top-20 -right-20 w-64 h-64 bg-emerald-500/5 rounded-full blur-[80px]"></div><h3 class="text-3xl font-black text-emerald-900 mb-10 flex items-center gap-4"><div class="w-12 h-12 rounded-2xl bg-emerald-100 flex items-center justify-center">${icon.heart('w-7 h-7 fill-emerald-500 text-emerald-500')}</div>${esc(sign.name)} Loves</h3><ul class="grid gap-6">${list(p.loves, 'text-emerald-800 text-xl font-black', 'bg-emerald-400 shadow-[0_0_15px_rgba(52,211,153,0.6)]')}</ul></div><div class="bg-gradient-to-br from-stone-50 to-white p-12 rounded-[4rem] border border-stone-200 shadow-2xl relative overflow-hidden"><div class="absolute -top-20 -right-20 w-64 h-64 bg-stone-500/5 rounded-full blur-[80px]"></div><h3 class="text-3xl font-black text-stone-700 mb-10 flex items-center gap-4"><div class="w-12 h-12 rounded-2xl bg-stone-200 flex items-center justify-center">${icon.circleX('w-7 h-7 text-stone-500')}</div>${esc(sign.name)} Dislikes</h3><ul class="grid gap-6">${list(p.dislikes, 'text-stone-600 text-xl font-black', 'bg-stone-400 shadow-[0_0_15px_rgba(120,113,108,0.3)]')}</ul></div></div>`;
};

const traitCards = (sign: Sign): string => {
  const td: any = (sign as any).traitsDetails;
  const cards = (
    entries: Array<{ title: string; text: string }>,
    borderCls: string,
    shadowCls: string,
    accentCls: string,
    titleCls: string,
    textCls: string
  ) =>
    entries
      .map(
        (t) => `<div class="bg-white p-8 rounded-[2.5rem] border ${borderCls} shadow-xl ${shadowCls} relative overflow-hidden group"><div class="absolute top-0 right-0 w-24 h-24 ${accentCls} rounded-full -mr-12 -mt-12 group-hover:scale-150 transition-all duration-500"></div><span class="block font-black ${titleCls} text-2xl mb-4 relative z-10">${esc(t.title)}</span><p class="${textCls} text-lg leading-relaxed font-medium relative z-10">${esc(t.text)}</p></div>`
      )
      .join('');

  return `<div class="grid md:grid-cols-2 gap-12 pt-12" style="opacity:0;transform:translateY(10px)"><div class="bg-gradient-to-b from-emerald-50 to-white p-12 rounded-[4rem] border border-emerald-100 shadow-3xl"><h3 class="text-3xl font-black text-emerald-900 mb-10 flex items-center gap-4"><div class="w-14 h-14 rounded-2xl bg-emerald-100 flex items-center justify-center shadow-lg">${icon.zap('w-8 h-8 text-emerald-600 fill-emerald-600')}</div>Positive Traits</h3><div class="grid gap-8">${cards(td.positive, 'border-emerald-50', 'shadow-emerald-900/5', 'bg-emerald-50', 'text-emerald-900', 'text-emerald-800/70')}</div></div><div class="bg-gradient-to-b from-rose-50 to-white p-12 rounded-[4rem] border border-rose-100 shadow-3xl"><h3 class="text-3xl font-black text-rose-900 mb-10 flex items-center gap-4"><div class="w-14 h-14 rounded-2xl bg-rose-100 flex items-center justify-center shadow-lg">${icon.circleAlert('w-8 h-8 text-rose-600')}</div>Negative Traits</h3><div class="grid gap-8">${cards(td.negative, 'border-rose-50', 'shadow-rose-900/5', 'bg-rose-50', 'text-rose-900', 'text-rose-800/70')}</div></div></div>`;
};

const sidebar = (sign: Sign): string =>
  `<div class="lg:col-span-4 space-y-8">
                            <div class="sticky top-40 space-y-8">
                                <div class="bg-white rounded-[2.5rem] p-10 border border-stone-100 shadow-2xl relative overflow-hidden group">
                                    <div class="absolute top-0 right-0 w-32 h-32 bg-stone-50 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-all duration-500"></div>
                                    <h3 class="text-2xl font-black text-[#4a1c1d] mb-10 flex items-center gap-3 relative z-10"><div class="w-10 h-10 rounded-xl bg-[#ce2127]/10 flex items-center justify-center">${icon.compass('w-6 h-6 text-[#ce2127]')}</div>Other Signs</h3>
                                    <div class="grid grid-cols-2 gap-4 relative z-10">
                                        ${zodiacSigns
                                          .filter((s) => s.id !== sign.id)
                                          .slice(0, 10)
                                          .map(
                                            (s) =>
                                              `<a href="/zodiac-signs/${attr(s.id)}" class="px-4 py-4 bg-stone-50 rounded-2xl border border-stone-100 text-[10px] font-black text-stone-500 hover:bg-[#ce2127] hover:text-white hover:border-[#ce2127] hover:shadow-lg hover:shadow-[#ce2127]/20 transition-all text-center uppercase tracking-[0.2em]">${esc(s.name)}</a>`
                                          )
                                          .join('')}
                                    </div>
                                    <a href="/zodiac-signs" class="mt-10 block text-center text-sm font-black text-[#ce2127] hover:underline uppercase tracking-widest">View All 12 Signs</a>
                                </div>

                                <div class="bg-gradient-to-br from-[#ce2127] to-[#8b161a] rounded-[3rem] p-12 text-white text-center shadow-3xl relative overflow-hidden group">
                                    <div class="absolute top-0 right-0 w-full h-full bg-[radial-gradient(circle_at_50%_0%,rgba(255,255,255,0.2),transparent)] pointer-events-none"></div>
                                    <div class="w-20 h-20 bg-white/20 backdrop-blur-md rounded-[2rem] flex items-center justify-center mx-auto mb-10 shadow-xl border border-white/30 group-hover:rotate-12 transition-all">${icon.sun('w-10 h-10 text-white')}</div>
                                    <h3 class="text-3xl font-black mb-6 tracking-tight">Detailed Birth Chart</h3>
                                    <p class="text-white/70 text-lg mb-10 leading-relaxed font-light">
                                        Get your personalized Vedic horoscope with detailed planetary positions and life predictions.
                                    </p>
                                    <a href="/ai-kundli" class="inline-block bg-white text-[#ce2127] px-10 py-5 rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl hover:scale-105 transition-all">Get Kundli Now</a>
                                </div>
                            </div>
                        </div>`;

export const renderZodiacSignDetail = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | null> => {
  const match = pathname.match(/^\/zodiac-signs\/([^/]+)$/);
  if (!match) return null;
  const sign = zodiacSigns.find((s) => s.id === match[1]);
  if (!sign) return null;

  const anySign = sign as any;
  const guideLead = `${(anySign.fullGuide || '').split('.')[0]}. ${(anySign.fullGuide || '').split('.')[1]}.`;

  const overview = `<div class="space-y-16" style="opacity:0;transform:translateY(20px)">
                                        <section class="space-y-8 relative" style="opacity:0;transform:translateY(10px)">
                                            <div class="absolute -top-24 -left-24 w-96 h-96 bg-[#ce2127]/5 rounded-full blur-[100px] pointer-events-none"></div>
                                            <h2 class="text-5xl md:text-6xl font-bold text-[#4a1c1d] tracking-tighter">About ${esc(sign.name)}</h2>
                                            <p class="text-stone-600 text-2xl md:text-3xl leading-[1.6] font-light italic border-l-8 border-[#ce2127] pl-10 py-6 bg-gradient-to-r from-[#ce2127]/10 to-transparent rounded-r-[3rem] shadow-sm">${esc(anySign.fullGuide || sign.traits)}</p>
                                        </section>

                                        <div class="bg-white rounded-[3.5rem] p-12 shadow-3xl shadow-stone-200/50 border border-stone-100 relative overflow-hidden" style="opacity:0;transform:translateY(10px)">
                                            <div class="absolute top-0 right-0 w-80 h-80 bg-[#ce2127]/5 rounded-full -mr-40 -mt-40 blur-[100px]"></div>
                                            <h3 class="text-3xl font-black font-serif text-[#4a1c1d] mb-12 flex items-center gap-4 relative z-10"><div class="w-14 h-14 rounded-2xl bg-yellow-50 flex items-center justify-center border border-yellow-100 shadow-sm">${icon.star('w-8 h-8 text-yellow-600 fill-yellow-600')}</div>Lucky Factors &amp; Quick Facts</h3>

                                            <div class="relative z-10">${anySign.luckyFactors ? luckyFactorTiles(sign) : quickFactRows(sign)}</div>
                                        </div>

                                        ${
                                          anySign.howToIdentify
                                            ? `<section class="bg-gradient-to-br from-stone-900 to-stone-800 rounded-[3.5rem] p-16 text-white shadow-3xl relative overflow-hidden group" style="opacity:0;transform:translateY(10px)">
                                            <div class="absolute top-0 right-0 w-full h-full bg-[radial-gradient(circle_at_50%_0%,rgba(59,130,246,0.1),transparent)] pointer-events-none"></div>
                                            <h3 class="text-4xl font-black mb-12 flex items-center gap-4"><div class="w-14 h-14 rounded-2xl bg-blue-500/20 flex items-center justify-center border border-blue-500/30 shadow-xl shadow-blue-500/10">${icon.eye('w-8 h-8 text-blue-400')}</div>How to Identify ${esc(sign.name)}?</h3>
                                            <p class="text-stone-300 text-2xl leading-[1.8] font-light italic border-l-4 border-blue-500/30 pl-12 py-2">${esc(anySign.howToIdentify)}</p>
                                        </section>`
                                            : ''
                                        }

                                        ${anySign.lifeInsights ? lifeInsightTiles(sign) : ''}

                                        ${anySign.preferences ? preferenceLists(sign) : ''}

                                        ${anySign.traitsDetails ? traitCards(sign) : ''}
                                    </div>`;

  const body = `<div class="min-h-screen flex flex-col bg-white">
    ${renderHeader(pathname, search)}

    <main class="flex-grow pt-48 md:pt-56 lg:pt-64 pb-20 bg-stone-50/30">
                <div class="container mx-auto px-4">
                    <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white/50 backdrop-blur-sm p-4 rounded-2xl border border-primary/10 mb-12">
                        <nav class="flex items-center space-x-2 text-sm text-muted-foreground ml-4">
                            <a href="/" class="hover:text-primary transition-colors">Home</a>
                            <span>/</span>
                            <a href="/astro-naman" class="hover:text-primary transition-colors">Astro</a>
                            <span>/</span>
                            <a href="/zodiac-signs" class="hover:text-primary transition-colors">Zodiac Signs</a>
                            <span>/</span>
                            <span class="text-primary font-medium">${esc(sign.name)}</span>
                        </nav>
                        ${renderShareGuide()}
                    </div>

                    <div class="mb-16">
                        <div class="flex flex-col md:flex-row gap-12 items-center md:items-start bg-white rounded-[3.5rem] p-10 md:p-16 border border-stone-100 shadow-3xl relative overflow-hidden group">
                            <div class="absolute top-0 right-0 w-[500px] h-[500px] bg-gradient-to-br from-[#ce2127]/10 to-transparent rounded-full -mr-64 -mt-64 blur-[120px] transition-all duration-1000 group-hover:scale-110"></div>
                            <div class="absolute bottom-0 left-0 w-[400px] h-[400px] bg-gradient-to-tr from-blue-500/5 to-transparent rounded-full -ml-48 -mb-48 blur-[100px]"></div>

                            <div class="w-72 h-72 bg-gradient-to-br from-white to-stone-50 rounded-[3rem] p-6 shadow-2xl border border-stone-100 flex items-center justify-center shrink-0 relative z-10" style="opacity:0;transform:translateY(20px) scale(0.9)">
                                <img src="${attr(sign.image)}" alt="${attr(sign.name)}" class="w-full h-full object-contain drop-shadow-[0_20px_50px_rgba(206,33,39,0.2)]" />
                                <div class="absolute -bottom-4 bg-white px-6 py-2 rounded-2xl shadow-xl border border-stone-50 text-[#ce2127] font-black text-xs uppercase tracking-[0.3em]">${esc(sign.element)} Sign</div>
                            </div>

                            <div class="text-center md:text-left space-y-8 relative z-10">
                                <div class="space-y-2">
                                    <div class="flex items-center justify-center md:justify-start gap-4" style="opacity:0;transform:translateX(-20px)"><h1 class="text-5xl md:text-8xl font-black text-[#4a1c1d] tracking-tighter leading-none">${esc(sign.name)}</h1><div class="bg-[#ce2127] text-white px-6 py-2 rounded-2xl font-black text-2xl md:text-3xl shadow-lg shadow-[#ce2127]/30 transform -rotate-2">${esc(sign.sanskritName)}</div></div>
                                    <p class="text-2xl md:text-3xl text-stone-400 font-serif italic">${esc(sign.meaning)}</p>
                                </div>

                                <p class="text-xl md:text-2xl text-stone-500 font-light max-w-3xl leading-relaxed">${esc(guideLead)}</p>

                                <div class="flex flex-wrap justify-center md:justify-start gap-5 pt-4">
                                    <div class="flex items-center gap-3 text-sm font-black bg-white text-[#ce2127] px-8 py-4 rounded-3xl shadow-lg border border-stone-100 uppercase tracking-widest hover:scale-105 transition-all cursor-default"><div class="w-8 h-8 rounded-xl bg-[#ce2127]/10 flex items-center justify-center">${icon.calendar('w-4 h-4')}</div>${esc(sign.dates)}</div>
                                    <div class="flex items-center gap-3 text-sm font-black bg-white text-blue-600 px-8 py-4 rounded-3xl shadow-lg border border-stone-100 uppercase tracking-widest hover:scale-105 transition-all cursor-default"><div class="w-8 h-8 rounded-xl bg-blue-50 flex items-center justify-center">${icon.sun('w-4 h-4')}</div>${esc(sign.rulingPlanet)}</div>
                                    <div class="flex items-center gap-3 text-sm font-black bg-white text-emerald-600 px-8 py-4 rounded-3xl shadow-lg border border-stone-100 uppercase tracking-widest hover:scale-105 transition-all cursor-default"><div class="w-8 h-8 rounded-xl bg-emerald-50 flex items-center justify-center">${icon.shieldCheck('w-4 h-4')}</div>${esc(sign.nature)}</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    ${tabNav()}

                    <div class="grid grid-cols-1 lg:grid-cols-12 gap-12">
                        <div class="lg:col-span-8">${overview}</div>

                        ${sidebar(sign)}
                    </div>
                </div>
    </main>
    ${renderFooter()}
  </div>`;

  return {
    head: {
      title: `${sign.name} Zodiac Sign - Traits, Nature & Compatibility`,
      description: `Everything you need to know about ${sign.name} (${sign.sanskritName}). Discover traits, love life, career prospects, and health insights.`,
      canonical,
      keywords: `${sign.name} zodiac, ${sign.sanskritName} rashi, astrology, horoscope`,
      image: sign.image,
    },
    body,
    debug: { sign: sign.id },
  };
};
