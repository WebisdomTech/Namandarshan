// SSR for the Prasadam listing.
//
// Source of truth:
//   listing  src/pages/Prasadam/index.tsx + src/pages/Prasadam/components/PrasadamCard.tsx
//   API      GET /api/prasadams and GET /api/temples (the card resolves temple slugs
//            against the real temple list, so both are needed to produce the same hrefs)

import { attr, esc, mapJoin } from '../html.js';
import { icon } from '../icons.js';
import { badge, button } from '../ui.js';
import { renderFilterBar } from '../components/filterBar.js';
import { renderFooter, renderHeader } from '../shell.js';
import { asArray, fetchApi } from '../data.js';
import type { RenderResult } from '../types.js';

interface Prasadam {
  id: string | number;
  _id?: string;
  slug?: string;
  title: string;
  image: string;
  description: string;
  templeName: string;
  location?: string;
  templeSlug?: string;
}

interface TempleRef {
  name?: string;
  slug?: string;
}

// Ports of the lookup tables in PrasadamCard.tsx. They drive the visible heading
// and the temple link, so they have to match exactly.
const TEMPLE_NAME_OVERRIDES: Record<string, string> = {
  'Shri Nathji': 'Chhapan Bhog Shri Nathji',
  'Divine Mahaprasadam': 'Divine Mahaprasadam Shri Krishna',
  'Ganga Maiya': 'Ganga Maiya Haridwar',
  'Jagannath Puri': 'Jagannath Puri',
  'Kashi Vishwanath': 'Kashi Vishwanath',
  'Iskcon Vrindavan': 'Iskcon Vrindavan',
  'Maa Kalka Ji': 'Maa Kalka Ji',
  Mahakaleshwar: 'Mahakaleshwar',
  'Mata Jhandewali': 'Mata Jhandewali',
  'Mata Vaishno Devi': 'Mata Vaishno Devi',
  Nageshwar: 'Nageshwar Jyotirlinga',
  'Prem Mandir': 'Prem Mandir Vrindavan',
  'Shri Krishna Janmabhoomi': 'Shri Krishna Janmabhoomi',
  Brihadeeswarar: 'Brihadeeswarar Temple',
  Brihadeswara: 'Brihadeeswarar Temple',
  'Ram Lalla': 'Ram Lalla Ayodhya',
  'Kanaji Laddu': 'Kanaji Laddu Shaktipeeth',
  'Golden Cave': 'Golden Cave Temple',
  'Sacred Laddu': 'Sacred Laddu & Pedha',
  Somnath: 'Somnath',
  'Sri Podalamma': 'Sri Podalamma Temple',
  'Sri Padmavathi': 'Tiruchanur Sri Padmavathi',
  Bhairava: 'Swarna Akarshana Bhairava',
  'Tirumala Tirupati': 'Tirumala Tirupati Balaji',
  Neelkanth: 'Shree Neelkanth Mahadev Temple',
  Dharmasthala: 'Shri Kshetra Dharmasthala Manjunatha Swamy Temple',
  'Ram Janmabhoomi': 'Shri Ram Janmabhoomi',
  Suchindram: 'Suchindram Temple',
  Meenakshi: 'Meenakshi Temple',
  Rameshwaram: 'Rameshwaram Temple',
  Kedarnath: 'Kedarnath Temple',
  Badrinath: 'Badrinath Temple',
  Srisailam: 'Srisailam Temple',
  Kukke: 'Kukke Subramanya',
  Mangalagiri: 'Mangalagiri Lakshmi Narasimha',
  Shirdi: 'Shirdi Sai Baba',
  Trimbakeshwar: 'Trimbakeshwar',
  Yadadri: 'Yadadri Lakshmi Narasimha',
  Malyadri: 'Sri Malyadri Lakshmi Narasimha Swamy Temple',
  Ekambaranathar: 'Arulmigu Ekambaranathar Temple',
  'Tirupati Balaji': 'Tirupati Balaji',
};

const PRASADAM_NAME_MAP: Record<string, string> = {
  nathji: 'Chhappan Bhog',
  'divine mahaprasadam': 'Mathura Peda',
  'ganga maiya': 'Mishri Prasad',
  jagannath: 'Jagannath Khaja',
  'kashi vishwanath': 'Rabri Peda',
  vrindavan: 'Makhan Mishri',
  kalka: 'Boondi Ladoo',
  mahakaleshwar: 'Dry Fruit Laddu',
  jhandewali: 'Besan Ladoo',
  'vaishno devi': 'Mishri Prasad',
  nageshwar: 'Churma Ladoo',
  'krishna janmabhoomi': 'Makhan Mishri',
  'ram janmabhoomi': 'Besan Ladoo',
  'prem mandir': 'Mathura Peda',
  brihadeeswarar: 'Puliyodarai (Tamarind Rice)',
  brihadeswara: 'Puliyodarai (Tamarind Rice)',
  'ram lalla': 'Besan Ladoo',
  kanaji: 'Kanaji Laddu',
  'golden cave': 'Coconut Laddu',
  'sacred laddu': 'Temple Laddu',
  neelkanth: 'Bhang Prasad',
  dharmasthala: 'Anna Prasada (Free Meal / Bhojan)',
  ekambaranathar: 'Puliyodarai (Tamarind Rice)',
  malyadri: 'Sacred Laddu and Pulihora (Tamarind Rice)',
  somnath: 'Magas Laddu',
  podalamma: 'Pulihora',
  padmavathi: 'Laddu',
  bhairava: 'Laddu',
  tirumala: 'Tirupati Laddu',
  suchindram: 'Panchamrit',
  meenakshi: 'Laddu',
  rameshwaram: 'Panchamrit',
  kedarnath: 'Dry Fruits Prasad',
  badrinath: 'Mishri',
  srisailam: 'Laddu',
  kukke: 'Laddu',
  mangalagiri: 'Panakam',
  shirdi: 'Peda',
  trimbakeshwar: 'Panchamrit',
  yadadri: 'Laddu',
  'tirupati balaji': 'Tirupati Laddu',
};

export const cleanTempleName = (name: string): string => {
  if (!name) return '';
  for (const [key, value] of Object.entries(TEMPLE_NAME_OVERRIDES)) {
    if (name.includes(key)) return value;
  }
  const base = name.split('(')[0].trim();
  return base.replace(/[.]$/, '');
};

export const cleanPrasadamName = (name: string, templeName: string): string => {
  if (!name) return '';
  const templeKey = Object.keys(PRASADAM_NAME_MAP).find((key) =>
    templeName.toLowerCase().includes(key)
  );
  if (templeKey) return PRASADAM_NAME_MAP[templeKey];

  const sentenceSplitters =
    /\b(is|are)\s+(?:the|primarily\s+known\s+as|primarily\s+offered\s+as|typically\s+featuring|featuring|typically\s+offering)\s*(?:the)?\s*/i;
  if (name.length > 45 && sentenceSplitters.test(name)) {
    const parts = name.split(sentenceSplitters);
    let clean = parts[parts.length - 1].trim();
    clean = clean.split(/[.!(]/)[0].trim();
    return clean;
  }
  return name.trim();
};

const getTempleSlug = (name: string, templeSlug: string | undefined, temples: TempleRef[]): string => {
  if (templeSlug) return templeSlug;
  if (!name) return '';

  const nameLower = name.toLowerCase();

  if (name.includes('Vaishno Devi')) return 'vaishno-devi';
  if (name.includes('Radha Raman') || name.includes('Shahji')) return 'radha-raman-temple';
  if (name.includes('Krishna Janmabhoomi')) return 'shree-krishna-janmabhoomi-temple';
  if (name.includes('Penusila')) return 'penchalakona-lakshmi-narasimha-swamy-temple';
  if (name.includes('Gangotri')) return 'gangotri-temple';
  if (name.includes('Ekambaranathar') || name.includes('Ekambareswarar'))
    return 'ekambareswarar-temple--temple';

  if (temples && temples.length > 0) {
    const exact = temples.find((t) => t.name?.toLowerCase() === nameLower);
    if (exact?.slug) return exact.slug;

    const coreKeywordStr = nameLower
      .replace(/shree|shri|sri|temple|mandir|shrine|dham|jyotirlinga|\(|\)/g, '')
      .trim();
    const keywords = coreKeywordStr.split(/\s+/).filter((w) => w.length > 3);

    if (keywords.length > 0) {
      let bestMatch = temples.find((t) => t.name?.toLowerCase().includes(keywords[0]));
      if (!bestMatch && keywords.length > 1) {
        bestMatch = temples.find((t) => t.name?.toLowerCase().includes(keywords[1]));
      }
      if (bestMatch?.slug) return bestMatch.slug;
    }
  }

  const clean = name.split('(')[0].replace(/temple/i, '').replace(/shrine/i, '').trim();
  return clean.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
};

/** src/pages/Prasadam/components/PrasadamCard.tsx */
export const renderPrasadamCard = (item: Prasadam, temples: TempleRef[], index = 0): string => {
  const displayPrasadamName = cleanPrasadamName(item.title, item.templeName);
  const displayTempleName = cleanTempleName(item.templeName);
  let fullHeading = `${displayTempleName} Prasadam Online – ${displayPrasadamName}`;
  if (displayPrasadamName.toLowerCase().includes("prasadam online") || displayPrasadamName.toLowerCase() === displayTempleName.toLowerCase()) {
      fullHeading = displayPrasadamName.toLowerCase() === displayTempleName.toLowerCase() 
          ? `${displayTempleName} Prasadam Online` 
          : displayPrasadamName;
  }
  const templeHref = `/temples/${getTempleSlug(item.templeName, item.templeSlug, temples)}`;
  const loadingAttr = index < 3 ? 'loading="eager"' : 'loading="lazy"';
  const priorityAttr = index === 0 ? ' fetchpriority="high"' : '';

  return `<div class="bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-stone-100 flex flex-col h-full group">
            <div class="relative h-64 overflow-hidden bg-stone-100">
                <img src="${attr(item.image)}" alt="${attr(item.title)}" width="400" height="256" ${loadingAttr} decoding="async"${priorityAttr} class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                <div class="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-60"></div>
                <div class="absolute top-4 left-4 right-4 flex justify-between items-start">
                    ${badge(`${icon.mapPin('w-3 h-3 mr-1')}${esc(item.location)}`, 'bg-white/90 text-stone-900 hover:bg-white backdrop-blur-sm')}
                </div>
            </div>
            <div class="p-6 flex flex-col flex-grow">
                <div class="mb-4">
                    <h3 class="font-display text-2xl font-bold text-stone-900 mb-2 leading-tight">
                        ${esc(fullHeading)}
                    </h3>
                    <a class="text-sm font-medium text-orange-600 mb-3 hover:text-orange-800 hover:underline inline-block transition-colors" href="${attr(templeHref)}">
                        ${esc(displayTempleName)}
                    </a>
                    <p class="text-stone-600 text-sm leading-relaxed line-clamp-3">
                        ${esc(item.description)}
                    </p>
                </div>
                <div class="mt-auto pt-4">
                    ${button('Order Prasadam', {
                      className:
                        'w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-6 rounded-full shadow-md hover:shadow-lg transition-all',
                    })}
                </div>
            </div>
        </div>`;
};

export const renderPrasadamListing = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | null> => {
  const [prasadamsRaw, templesRaw] = await Promise.all([
    fetchApi('/api/prasadams'),
    fetchApi('/api/temples'),
  ]);
  const prasadams = asArray<Prasadam>(prasadamsRaw);
  const temples = asArray<TempleRef>(templesRaw);
  if (prasadams.length === 0) return null;

  const body = `<div class="min-h-screen flex flex-col bg-stone-50">
    ${renderHeader(pathname, search)}
    <main class="flex-grow pt-44 md:pt-48 lg:pt-52 pb-16">
                <div class="bg-orange-50 py-16 mb-16">
                    <div class="container mx-auto px-4 text-center">
                        <h1 class="font-display text-4xl md:text-5xl font-bold text-stone-900 mb-6 text-center">
                            Divine Prasadam Home Delivery
                        </h1>
                        <p class="text-xl text-stone-600 max-w-2xl mx-auto leading-relaxed">
                            Sacred offerings from India’s holiest temples delivered to your doorstep. Experience the blessing of divine purity in every package.
                        </p>
                    </div>
                </div>
                <div class="container mx-auto px-4 mb-24">
                    ${renderFilterBar({
                      placeholder: 'Search prasadam...',
                      selectedState: 'all',
                      className: 'mb-10 max-w-4xl mx-auto',
                    })}
                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        ${mapJoin(prasadams, (item, index) => renderPrasadamCard(item, temples, index))}
                    </div>
                </div>
                <div class="bg-white py-24 border-t border-stone-100">
                    <div class="container mx-auto px-4 text-center">
                        <h2 class="font-display text-3xl font-bold text-stone-900 mb-12">Why Choose Naman Prasadam?</h2>
                        <div class="grid md:grid-cols-3 gap-12">
                            <div class="space-y-4">
                                <div class="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto text-orange-600 text-3xl">🌿</div>
                                <h3 class="font-bold text-xl text-stone-900">100% Authentic</h3>
                                <p class="text-stone-600">Sourced directly from the temple premises after offering.</p>
                            </div>
                            <div class="space-y-4">
                                <div class="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto text-orange-600 text-3xl">📦</div>
                                <h3 class="font-bold text-xl text-stone-900">Hygienic Packaging</h3>
                                <p class="text-stone-600">Packed with care to maintain freshness and sanctity during transit.</p>
                            </div>
                            <div class="space-y-4">
                                <div class="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto text-orange-600 text-3xl">🚚</div>
                                <h3 class="font-bold text-xl text-stone-900">Pan-India Delivery</h3>
                                <p class="text-stone-600">Reaching every corner of the country with divine blessings.</p>
                            </div>
                        </div>
                    </div>
                </div>
    </main>
    ${renderFooter()}
</div>`;

  return {
    head: {
      // Mirrors the <SEO> props on src/pages/Prasadam/index.tsx
      title: 'Temple Prasadam Online | Naman Darshan',
      description:
        'Receive authentic temple prasadam from sacred temples.',
      keywords:
        'Prasadam Online, Temple Prasad, Home Delivery Prasad, Sacred Offerings, Tirupati Laddu',
      canonical,
    },
    body,
    debug: { apiCalls: 2, records: prasadams.length },
  };
};
