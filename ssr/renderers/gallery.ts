// SSR for /gallery — src/pages/Gallery.tsx
//
// The image list is hardcoded in the page (absolute S3 URLs, so nothing to
// resolve against the build) and is transcribed here in the same order.

import { attr, esc } from '../html.js';
import { container, layout, DEFAULT_SEO_DESCRIPTION, DEFAULT_SEO_TITLE } from '../components/layout.js';
import { renderShareGuide } from '../components/shareGuide.js';
import type { RenderResult } from '../types.js';

const S3 = 'https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images';

const GALLERY_IMAGES: Array<{ url: string; alt: string }> = [
  { url: `${S3}/neelkanth-3_gg9djt.jpg`, alt: 'Neelkanth Mahadev' },
  { url: `${S3}/o_yux8jp.jpg`, alt: 'Temple Darshan' },
  { url: `${S3}/n_c16tqe.jpg`, alt: 'Pilgrimage Site' },
  { url: `${S3}/m_l3axkh.jpg`, alt: 'Devotees' },
  { url: `${S3}/l_syn8d5.jpg`, alt: 'Holy Shrine' },
  { url: `${S3}/j_o3tyts.jpg`, alt: 'Ganga Aarti' },
  { url: `${S3}/k_o5a6cu.jpg`, alt: 'Mountain Temple' },
  { url: `${S3}/ste_atxo2b.jpg`, alt: 'Spiritual Journey' },
  { url: `${S3}/lmn_rjlith.jpg`, alt: 'Sacred Rituals' },
  { url: `${S3}/bd_xphbyb.jpg`, alt: 'Temple Architecture' },
  { url: `${S3}/mn_tyawm2.jpg`, alt: 'Divine Blessings' },
  { url: `${S3}/nl_zytrga.jpg`, alt: 'Yatra Experience' },
];

export const renderGallery = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | null> => {
  const body = layout(
    pathname,
    search,
    container(
      `<div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-4 rounded-2xl shadow-sm border border-stone-100 mb-12">
                    <nav class="flex items-center space-x-2 text-sm text-stone-500">
                        <a href="/" class="hover:text-primary transition-colors">Home</a>
                        <span>/</span>
                        <span class="text-primary font-medium">Gallery</span>
                    </nav>
                    ${renderShareGuide()}
                </div>
                <div class="text-center mb-12">
                    <h1 class="font-display text-4xl md:text-5xl font-bold text-stone-900 mb-4">Gallery</h1>
                    <p class="text-xl text-stone-600">Glimpses of spiritual journeys with Naman</p>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    ${GALLERY_IMAGES.map(
                      (image) => `<div class="relative group overflow-hidden rounded-xl aspect-[4/3] cursor-pointer">
                            <img src="${attr(image.url)}" alt="${attr(image.alt)}" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                            <div class="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                                <span class="text-white font-medium text-lg transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                                    ${esc(image.alt)}
                                </span>
                            </div>
                        </div>`
                    ).join('')}
                </div>`,
      'py-12 md:py-20'
    )
  );

  return {
    head: {
      title: 'Sacred Gallery - Photos & Videos | Naman Darshan',
      description: 'Glimpses of spiritual journeys, divine darshan and rituals with Naman.',
      canonical,
    },
    body,
  };
};
