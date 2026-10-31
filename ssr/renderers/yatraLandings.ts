// SSR for the hardcoded Yatra landing pages that share one page template:
//   src/pages/Yatra/AyodhyaYatra.tsx    → /ayodhya-yatra
//   src/pages/Yatra/VrindavanYatra.tsx  → /vrindavan-yatra
//   src/pages/Yatra/CharDhamYatra.tsx   → /char-dham-yatra
//   src/pages/Yatra/ShirdiYatra.tsx     → /shirdi-yatra and /blog/shirdi-yatra
//
// Each page mounts a <BookingModal> driven by ?form=yatra-booking. It is a Radix
// dialog, so while closed it renders nothing — the server markup is the page
// behind it, which is what an anonymous first paint shows.

import { attr, esc } from '../html.js';
import { icon } from '../icons.js';
import { renderFooter, renderHeader } from '../shell.js';
import { renderShareGuide } from '../components/shareGuide.js';
import { buttonClass } from '../ui.js';
import type { RenderResult } from '../types.js';

const PHONE_HREF_9311 = 'tel:+919311973199';

/** The shared hero: full-bleed image with the H1 and tagline over it. */
const hero = (src: string, alt: string, imgClass: string, title: string, tagline: string): string =>
  `<div class="relative h-[400px] md:h-[500px] w-full">
                    <img src="${attr(src)}" alt="${attr(alt)}" class="${attr(imgClass)}" />
                    <div class="absolute inset-0 bg-black/50 flex flex-col items-center justify-center text-center text-white p-4">
                        <h1 class="font-display text-4xl md:text-6xl font-bold mb-4 drop-shadow-lg">${esc(title)}</h1>
                        <p class="text-xl md:text-2xl font-light max-w-2xl drop-shadow-md">
                            ${esc(tagline)}
                        </p>
                    </div>
                </div>`;

const breadcrumb = (label: string): string =>
  `<div class="container mx-auto px-4 pt-8 max-w-5xl">
                    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                        <div class="flex items-center gap-2 text-sm text-slate-600">
                            <a href="/" class="hover:text-orange-600 flex items-center gap-1">
                                ${icon.home('w-4 h-4')} Home
                            </a>
                            ${icon.chevronRight('w-4 h-4')}
                            <span class="text-orange-600 font-medium">${esc(label)}</span>
                        </div>
                        ${renderShareGuide()}
                    </div>
                </div>`;

/** The closing "Experience divine ease…" call to action shared by all four pages. */
const guidedDarshanCta = (): string =>
  `<div class="mt-12 text-center">
                        <h3 class="font-display text-2xl font-bold text-gray-800 mb-4">Experience divine ease with Guided Darshan Assistance</h3>
                        <p class="text-gray-600 max-w-2xl mx-auto mb-8">
                            ${esc(
                              "A knowledgeable Pandit Ji will accompany you, guide you through the temple, and share insights about the temple's history and significance, prioritizing tranquility and reverence."
                            )}
                        </p>
                        <button class="${attr(
                          buttonClass({
                            className:
                              'bg-orange-600 hover:bg-orange-700 text-white px-8 py-6 text-lg rounded-full shadow-lg',
                          })
                        )}">Start Your Yatra</button>
                    </div>`;

const phoneLink = (className: string, iconClass: string): string =>
  `<a href="${PHONE_HREF_9311}" class="${attr(className)}">
                                            ${icon.phone(iconClass)}
                                            +91 93119 73199
                                        </a>`;

const inquireButton = (): string =>
  `<button class="${attr(
    buttonClass({
      className: 'w-full bg-stone-900 hover:bg-stone-800 text-white font-bold py-4 mt-auto',
    })
  )}">Inquire Now</button>`;

const page = (pathname: string, search: string, main: string): string =>
  `<div class="min-h-screen flex flex-col bg-stone-50">
    ${renderHeader(pathname, search)}
    <main class="flex-grow pt-40 md:pt-48 lg:pt-52">${main}</main>
    ${renderFooter()}
  </div>`;

/** Bullet used by the Overview highlight lists on Ayodhya / Vrindavan / Char Dham. */
const dotItem = (strong: string, rest: string): string =>
  `<li class="flex gap-2">
                                    <div class="w-2 h-2 mt-2 rounded-full bg-orange-500 flex-shrink-0"></div>
                                    <span><strong>${esc(strong)}</strong> ${esc(rest)}</span>
                                </li>`;

/* ================================================================== */
/* /ayodhya-yatra                                                     */
/* ================================================================== */

const AYODHYA_PACKAGES = [
  {
    title: 'Ayodhya Divine Darshan',
    duration: '1 Night / 2 Days',
    highlights: [
      'Day 1: Shri Ram Janmabhoomi, Hanuman Garhi, and Sarayu Aarti.',
      'Day 2: Kanak Bhawan, Ram Ki Paidi, and local shopping.',
    ],
  },
  {
    title: 'Ayodhya Heritage Experience',
    duration: '2 Nights / 3 Days',
    highlights: [
      'Detailed Darshan of Ram Lalla and evening Laser Show.',
      'Explore Guptar Ghat, Sita Ki Rasoi, and Dashrath Mahal.',
      'Visit Bharat Kund and the ancient Sun Temple.',
    ],
  },
];

/** The two-column package card used by Ayodhya and Vrindavan. */
const smallPackageCard = (pkg: { title: string; duration: string; highlights: string[] }): string =>
  `<div class="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-all hover:-translate-y-1 flex flex-col">
                                    <div class="bg-orange-600 p-4 text-white text-center">
                                        <h3 class="font-bold text-lg">${esc(pkg.title)}</h3>
                                    </div>
                                    <div class="p-6 flex-grow flex flex-col">
                                        <div class="flex items-center gap-2 text-gray-500 mb-4 bg-stone-50 p-2 rounded-lg justify-center">
                                            ${icon.clock('w-4 h-4')}
                                            <span class="font-medium text-sm">${esc(pkg.duration)}</span>
                                        </div>

                                        <ul class="space-y-3 mb-8 flex-grow">
                                            ${pkg.highlights
                                              .map(
                                                (highlight) => `<li class="flex gap-3 text-sm text-gray-600">
                                                    <div class="flex-shrink-0 mt-0.5">${icon.circleCheck('w-3 h-3 text-green-600')}</div>
                                                    <span>${esc(highlight)}</span>
                                                </li>`
                                              )
                                              .join('')}
                                        </ul>

                                        ${phoneLink(
                                          'inline-flex items-center justify-center gap-2 text-orange-600 font-bold hover:text-orange-700 transition-colors mb-4',
                                          'w-5 h-5'
                                        )}
                                        ${inquireButton()}
                                    </div>
                                </div>`;

export const renderAyodhyaYatra = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | null> => ({
  head: {
    title: 'Ayodhya Yatra Packages - Ram Janmabhoomi Darshan & Tour',
    description:
      'Embark on a divine journey to Ayodhya, the birthplace of Lord Ram. Our Ayodhya Yatra packages include Guided Darshan Assistance at Shri Ram Janmabhoomi Mandir, visits to Hanuman Garhi, Kanak Bhawan, and the magical Saryu Aarti. Request your spiritual tour with comfortable stay and guided sightseeing.',
    canonical,
    keywords:
      'Ayodhya Yatra package from Delhi, Ram Mandir Darshan booking, Ayodhya tour package 2 days, Ram Janmabhoomi Guided Darshan Assistance, Hanuman Garhi Ayodhya visit, Saryu River Aarti time, Best hotels in Ayodhya near Ram Mandir, Ayodhya sightseeing tour by car',
  },
  body: page(
    pathname,
    search,
    `${hero(
      '/images/ayodhya-yatra-banner.jpg',
      'Ayodhya Ram Mandir',
      'w-full h-full object-cover',
      'Ayodhya Yatra',
      'A spiritual journey to the holy birthplace of Lord Shri Ram.'
    )}
                ${breadcrumb('Ayodhya Yatra')}
                <div class="container mx-auto px-4 py-8 max-w-5xl">
                    <div class="bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-orange-100">
                        <h2 class="font-display text-3xl font-bold text-orange-900 mb-6">Overview</h2>
                        <p class="text-gray-700 leading-relaxed text-lg mb-6">
                            ${esc(
                              'Ayodhya, the “Saket” of ancient times, is one of the seven most sacred cities (Sapta Puri) in Hinduism. Situated on the serene banks of the Sarayu River, it is revered globally as the birthplace of Lord Shri Ram.'
                            )}
                        </p>
                        <p class="text-gray-700 leading-relaxed text-lg mb-6">
                            With the inauguration of the grand Shri Ram Janmabhoomi Mandir, the city has transformed into a modern spiritual hub while retaining its timeless Vedic charm.
                        </p>

                        <div class="bg-orange-50 p-6 rounded-xl mt-8">
                            <h3 class="font-bold text-xl text-orange-800 mb-3">Key Highlights</h3>
                            <ul class="grid md:grid-cols-2 gap-4 text-gray-700">
                                ${dotItem('Shri Ram Janmabhoomi Mandir:', 'Marvel at the Nagara-style architecture.')}
                                ${dotItem('Hanuman Garhi:', 'A 10th-century fortress-temple.')}
                                ${dotItem('Sarayu River Aarti:', 'Witness the magical evening Aarti at the ghats.')}
                                ${dotItem('Kanak Bhawan:', 'A stunning “Golden Palace” gifted to Mata Sita.')}
                            </ul>
                        </div>
                    </div>
                </div>
                <div class="bg-stone-100 py-16">
                    <div class="container mx-auto px-4 max-w-4xl">
                        <div class="text-center mb-12">
                            <h2 class="font-display text-4xl font-bold text-gray-900 mb-4">Available Packages</h2>
                            <div class="h-1 w-24 bg-orange-500 mx-auto rounded-full"></div>
                        </div>

                        <div class="grid md:grid-cols-2 gap-8">
                            ${AYODHYA_PACKAGES.map(smallPackageCard).join('')}
                        </div>
                    </div>
                </div>

                <div class="container mx-auto px-4 py-16 max-w-4xl">
                    <h2 class="font-display text-3xl font-bold text-center text-gray-900 mb-8">History &amp; Significance</h2>
                    <div class="space-y-6 text-gray-700 leading-relaxed bg-orange-50/30 p-8 rounded-2xl">
                        <div>
                            <h4 class="font-bold text-orange-900 text-lg">The Ancient &amp; Vedic Era</h4>
                            <p>${esc(
                              'According to the Ramayana, Ayodhya was founded by Manu and became the capital of the Ikshvaku dynasty. It reached its pinnacle during the reign of Lord Shri Ram, whose “Ram Rajya” is the global benchmark for justice and prosperity.'
                            )}</p>
                        </div>
                        <div>
                            <h4 class="font-bold text-orange-900 text-lg">The Modern Era (Ayodhya 2.0)</h4>
                            <p>${esc(
                              'With the Pran Pratishtha of Ram Lalla on January 22, 2024, Ayodhya has reawakened. Today, it is undergoing a massive infrastructure overhaul to become a world-class spiritual destination, often referred to as the “Vatican of the East.”'
                            )}</p>
                        </div>


                    </div>

                    ${guidedDarshanCta()}

                </div>
`
  ),
});

/* ================================================================== */
/* /vrindavan-yatra                                                   */
/* ================================================================== */

const VRINDAVAN_PACKAGES = [
  {
    title: 'The Divine Express',
    duration: '1 Night / 2 Days',
    highlights: [
      'Day 1: Banke Bihari, Radha Vallabh, and Prem Mandir.',
      'Day 2: ISKCON Aarti, Seva Kunj, and Loi Bazaar shopping.',
    ],
  },
  {
    title: 'The Soulful Escape',
    duration: '2 Nights / 3 Days',
    highlights: [
      'Day 1: Banke Bihari, Radha Raman, and Prem Mandir Light Show.',
      'Day 2: Nidhivan, ISKCON, and Keshi Ghat Boat Ride.',
      'Day 3: Mathura Janmabhoomi and Dwarkadhish Temple.',
    ],
  },
];

export const renderVrindavanYatra = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | null> => ({
  head: {
    title: 'Vrindavan Mathura Yatra Packages - Krishna Janmabhoomi & Banke Bihari',
    description:
      'Immerse yourself in the divine love of Radha Krishna with our Vrindavan Mathura Yatra. Visit Krishna Janmabhoomi, Banke Bihari Temple, Prem Mandir, and Nidhivan. Package includes guided parikrama of Govardhan and comfortable stay.',
    canonical,
    keywords:
      'Mathura Vrindavan tour package from Delhi, Vrindavan 1 day tour package, Banke Bihari Guided Darshan Assistance, Prem Mandir light show timing, Govardhan Parikrama tour, Barsana Nandgaon tour',
  },
  body: page(
    pathname,
    search,
    `${hero(
      '/assets/vrindavan_4k.png',
      'Vrindavan Yatra',
      'w-full h-full object-cover',
      'Vrindavan Yatra',
      'Experience the divine love of Radha and Krishna.'
    )}
                ${breadcrumb('Vrindavan Yatra')}
                <div class="container mx-auto px-4 py-8 max-w-5xl">
                    <div class="bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-orange-100">
                        <h2 class="font-display text-3xl font-bold text-orange-900 mb-6">Overview</h2>
                        <p class="text-gray-700 leading-relaxed text-lg mb-6">
                            Vrindavan, located in the Mathura district of Uttar Pradesh, is one of the most sacred destinations in India. It is celebrated as the place where Lord Krishna spent his childhood and performed his divine Lilas (pastimes).
                        </p>
                        <p class="text-gray-700 leading-relaxed text-lg mb-6">
                            ${esc(
                              'Vrindavan is not just a town but a center of Bhakti (Devotion). It is home to over 5,000 temples, ranging from ancient stone structures to grand modern marble complexes. The atmosphere is defined by the constant chanting of “Radhe Radhe,” the sound of temple bells, and the fragrance of incense.'
                            )}
                        </p>

                        <div class="bg-orange-50 p-6 rounded-xl mt-8">
                            <h3 class="font-bold text-xl text-orange-800 mb-3">Iconic Landmarks</h3>
                            <ul class="grid md:grid-cols-2 gap-4 text-gray-700">
                                ${dotItem('Banke Bihari Temple:', 'The heart of Vrindavan.')}
                                ${dotItem('Prem Mandir:', 'Stunning white marble temple with light shows.')}
                                ${dotItem('ISKCON:', 'Known for its soul-stirring 24-hour Kirtans.')}
                                ${dotItem('Nidhivan:', 'Mystical forest of the Divine Raslila.')}
                            </ul>
                        </div>
                    </div>
                </div>

                <div class="bg-stone-100 py-16">
                    <div class="container mx-auto px-4 max-w-4xl">
                        <div class="text-center mb-12">
                            <h2 class="font-display text-4xl font-bold text-gray-900 mb-4">Available Packages</h2>
                            <div class="h-1 w-24 bg-orange-500 mx-auto rounded-full"></div>
                        </div>

                        <div class="grid md:grid-cols-2 gap-8">
                            ${VRINDAVAN_PACKAGES.map(smallPackageCard).join('')}
                        </div>
                    </div>
                </div>

                <div class="container mx-auto px-4 py-16 max-w-4xl">
                    <h2 class="font-display text-3xl font-bold text-center text-gray-900 mb-8">History &amp; Significance</h2>
                    <div class="space-y-6 text-gray-700 leading-relaxed bg-orange-50/30 p-8 rounded-2xl">
                        <p>
                            The history of Vrindavan is a fascinating journey from a forgotten, dense forest to the vibrant spiritual epicenter it is today. In the ancient Lila Era, this is where Lord Krishna performed his miracles.
                        </p>
                        <p>
                            Rediscovered in the 16th century by Sri Chaitanya Mahaprabhu and his disciples (the Six Goswamis), the lost sacred sites were identified and temples were established, laying the foundation for modern Vrindavan.
                        </p>
                    </div>

                    ${guidedDarshanCta()}

                </div>
`
  ),
});

/* ================================================================== */
/* /char-dham-yatra                                                   */
/* ================================================================== */

const CHARDHAM_PACKAGES = [
  {
    title: 'Char Dham Essential',
    duration: '9 Nights / 10 Days',
    route: 'Haridwar → Barkot → Uttarkashi → Guptkashi → Kedarnath → Badrinath → Rishikesh',
    highlights: [
      'Focused Darshan at all four Dhams with optimized travel time.',
      'Includes Ganga Aarti at Haridwar and sightseeing in Rishikesh.',
    ],
  },
  {
    title: 'Char Dham Standard',
    duration: '10 Nights / 11 Days',
    route: 'Complete circuit starting and ending in Haridwar/Dehradun',
    highlights: [
      'Extra night at Kedarnath or Badrinath for early morning Abhishek.',
      'Visit to Mana Village (The last village of India) and Vasudhara Falls.',
    ],
  },
  {
    title: 'Char Dham Deluxe',
    duration: '11 Nights / 12 Days',
    route: 'Comprehensive tour including buffer days for weather or rest',
    highlights: [
      'Covers all 4 Dhams plus Triyuginarayan Temple (the wedding site of Shiva-Parvati).',
      'Stay in premium cottages and dedicated time for meditation at the Dhams.',
    ],
  },
];

const charDhamCard = (pkg: (typeof CHARDHAM_PACKAGES)[number]): string =>
  `<div class="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-all hover:-translate-y-1 flex flex-col">
                                    <div class="bg-orange-600 p-4 text-white text-center">
                                        <h3 class="font-bold text-xl">${esc(pkg.title)}</h3>
                                    </div>
                                    <div class="p-6 flex-grow flex flex-col">
                                        <div class="flex items-center gap-2 text-gray-500 mb-4 bg-stone-50 p-2 rounded-lg justify-center">
                                            ${icon.clock('w-5 h-5')}
                                            <span class="font-medium">${esc(pkg.duration)}</span>
                                        </div>

                                        <div class="mb-6">
                                            <div class="flex gap-2 mb-2">
                                                ${icon.mapPin('w-5 h-5 text-orange-500 flex-shrink-0')}
                                                <span class="text-sm font-semibold text-gray-800">Route:</span>
                                            </div>
                                            <p class="text-sm text-gray-600 pl-7">${esc(pkg.route)}</p>
                                        </div>

                                        <ul class="space-y-3 mb-8 flex-grow">
                                            ${pkg.highlights
                                              .map(
                                                (highlight) => `<li class="flex gap-3 text-sm text-gray-600">
                                                    <div class="flex-shrink-0 mt-0.5">${icon.circleCheck('w-4 h-4 text-green-600')}</div>
                                                    <span>${esc(highlight)}</span>
                                                </li>`
                                              )
                                              .join('')}
                                        </ul>
                                        ${phoneLink(
                                          'inline-flex items-center justify-center gap-2 text-orange-600 font-bold hover:text-orange-700 transition-colors mb-4',
                                          'w-5 h-5'
                                        )}
                                        ${inquireButton()}
                                    </div>
                                </div>`;

export const renderCharDhamYatra = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | null> => ({
  head: {
    title: 'Char Dham Yatra Packages 2026 - Kedarnath, Badrinath, Gangotri, Yamunotri',
    description:
      'Request the best Char Dham Yatra packages for 2026. Choose from 10-12 day road trips or quick premium helicopter tours. Includes Guided Darshan Assistance at Kedarnath and Badrinath, comfortable stays, and biometric registration assistance. Safe and customized tours for senior citizens and families.',
    canonical,
    keywords:
      'Char Dham Yatra package from Haridwar, Kedarnath Badrinath helicopter package cost, Luxury Char Dham Yatra by helicopter 2026, Do Dham Yatra package Kedarnath Badrinath, Char Dham Yatra package for senior citizens, Best time to visit Char Dham, Uttarakhand pilgrimage tour package',
  },
  body: page(
    pathname,
    search,
    `${hero(
      '/images/chardham-yatra-banner.jpg',
      'Char Dham Yatra',
      'w-full h-full object-cover',
      'Char Dham Yatra',
      'A divine journey to Yamunotri, Gangotri, Kedarnath, and Badrinath.'
    )}
                ${breadcrumb('Char Dham Yatra')}
                <div class="container mx-auto px-4 py-8 max-w-5xl">
                    <div class="bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-orange-100">
                        <h2 class="font-display text-3xl font-bold text-orange-900 mb-6">Overview</h2>
                        <p class="text-gray-700 leading-relaxed text-lg mb-6">
                            ${esc(
                              'The Chardham Yatra is one of the most sacred pilgrimages in Hinduism, covering four holy shrines located in the Himalayas of Uttarakhand — Yamunotri, Gangotri, Kedarnath, and Badrinath. This divine journey is believed to purify the soul and lead devotees toward moksha (liberation).'
                            )}
                        </p>
                        <p class="text-gray-700 leading-relaxed text-lg mb-6">
                            Every year, millions of pilgrims undertake this spiritually enriching yatra to seek the blessings of Goddess Yamuna, Goddess Ganga, Lord Shiva, and Lord Vishnu. More than a journey, the Chardham Yatra is a path of faith, devotion, and inner transformation.
                        </p>

                        <div class="bg-orange-50 p-6 rounded-xl mt-8">
                            <h3 class="font-bold text-xl text-orange-800 mb-3">Holy Significance</h3>
                            <div class="grid md:grid-cols-2 gap-4">
                                <ul class="space-y-2 text-gray-700">
                                    ${dotItem('Yamunotri:', 'Protection from untimely death')}
                                    ${dotItem('Gangotri:', 'Purification of mind and soul')}
                                </ul>
                                <ul class="space-y-2 text-gray-700">
                                    ${dotItem('Kedarnath:', 'Forgiveness, detachment, and liberation')}
                                    ${dotItem('Badrinath:', 'Eternal peace and salvation')}
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="bg-stone-100 py-16">
                    <div class="container mx-auto px-4 max-w-6xl">
                        <div class="text-center mb-12">
                            <h2 class="font-display text-4xl font-bold text-gray-900 mb-4">Available Packages</h2>
                            <div class="h-1 w-24 bg-orange-500 mx-auto rounded-full"></div>
                        </div>

                        <div class="grid md:grid-cols-3 gap-8">
                            ${CHARDHAM_PACKAGES.map(charDhamCard).join('')}
                        </div>
                    </div>
                </div>

                <div class="container mx-auto px-4 py-16 max-w-4xl">
                    <h2 class="font-display text-3xl font-bold text-center text-gray-900 mb-8">History &amp; Legend</h2>
                    <div class="prose prose-lg mx-auto text-gray-700 bg-orange-50/50 p-8 rounded-2xl border border-orange-100">
                        <p>
                            The Chardham Yatra was formally organized in the 8th century by the great Hindu philosopher and saint Adi Shankaracharya, who revived these sacred sites to unify Hindu spiritual practices across India.
                        </p>
                        <p class="mt-4">
                            Kedarnath is believed to have been established by the Pandavas during the Mahabharata period, while Badrinath finds mention in ancient Vedas and Puranas. Gangotri marks the sacred place where Goddess Ganga descended to Earth, and Yamunotri is dedicated to Goddess Yamuna, the sister of Yama, the god of death.
                        </p>
                    </div>

                    ${guidedDarshanCta()}

                </div>
`
  ),
});

/* ================================================================== */
/* /shirdi-yatra and /blog/shirdi-yatra                               */
/* ================================================================== */

const SHIRDI_PACKAGES = [
  {
    title: 'Shirdi & Shani Darshan',
    duration: '3 Nights / 4 Days',
    highlights: [
      'Day 1: Arrival and evening Samadhi Mandir Darshan.',
      'Day 2: Morning Kakad Aarti and excursion to Shani Shingnapur.',
      'Day 3: Visit Dwarkamai, Chavadi, and Sai Heritage Village.',
      'Day 4: Morning Holy Bath and local shopping before departure.',
    ],
  },
  {
    title: 'Shirdi & Trimbakeshwar',
    duration: '4 Nights / 5 Days',
    highlights: [
      'Day 1-2: Detailed Sai Baba Darshan, Gurusthan, and Lendi Baug.',
      'Day 3: Full-day trip to Trimbakeshwar Jyotirlinga and Nashik.',
      'Day 4: Explore Panchvati and Kalaram Temple; return to Shirdi.',
      'Day 5: Final Morning Aarti and departure.',
    ],
  },
  {
    title: 'Maharashtra Spiritual Grand Tour',
    duration: '6 Nights / 7 Days',
    highlights: [
      'Day 1-2: Shirdi Sai Darshan and local exploration.',
      'Day 3-4: Visit Grishneshwar Jyotirlinga and Ellora Caves.',
      'Day 5-6: Holy rituals at Trimbakeshwar and Nashik Ghats.',
      'Day 7: Closing prayers and transfer for departure.',
    ],
  },
];

const shirdiCard = (pkg: (typeof SHIRDI_PACKAGES)[number]): string =>
  `<div class="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-all hover:-translate-y-1">
                                    <div class="bg-orange-600 p-4 text-white text-center">
                                        <h3 class="font-bold text-xl">${esc(pkg.title)}</h3>
                                        ${phoneLink(
                                          'inline-flex items-center gap-2 text-orange-100 font-bold hover:text-orange-200 transition-colors text-sm mt-1',
                                          'w-4 h-4'
                                        )}
                                    </div>
                                    <div class="p-6">
                                        <div class="flex items-center gap-2 text-gray-500 mb-6 bg-stone-50 p-2 rounded-lg justify-center">
                                            ${icon.clock('w-5 h-5')}
                                            <span class="font-medium">${esc(pkg.duration)}</span>
                                        </div>
                                        <ul class="space-y-4 mb-8">
                                            ${pkg.highlights
                                              .map(
                                                (highlight) => `<li class="flex gap-3 text-sm text-gray-600">
                                                    <div class="flex-shrink-0 mt-0.5 w-1.5 h-1.5 rounded-full bg-orange-400"></div>
                                                    <span>${esc(highlight)}</span>
                                                </li>`
                                              )
                                              .join('')}
                                        </ul>
                                        ${phoneLink(
                                          'inline-flex items-center justify-center gap-2 text-orange-600 font-bold hover:text-orange-700 transition-colors mb-4',
                                          'w-5 h-5'
                                        )}
                                        ${inquireButton()}
                                    </div>
                                </div>`;

const shirdiHighlight = (label: string, rest: string): string =>
  `<li class="flex gap-3">
                                        <div class="flex-shrink-0 mt-1">${icon.circleCheck('w-5 h-5 text-orange-500')}</div>
                                        <p class="text-gray-600"><span class="font-semibold text-gray-800">${esc(label)}</span> ${esc(rest)}</p>
                                    </li>`;

export const renderShirdiYatra = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | null> => ({
  head: {
    title: 'Shirdi Yatra Packages - Sai Baba Guided Darshan Assistance & Shani Shingnapur',
    description:
      'Request your Shirdi Sai Baba pilgrimage with Naman Darshan. Our packages include Guided Darshan Assistance, accommodation near the temple, and a side trip to Shani Shingnapur. Experience peace and blessings at the Samadhi Mandir, Dwarkamai, and Gurusthan.',
    canonical,
    keywords:
      'Shirdi tour package from Mumbai by car, Shirdi Sai Baba Guided Darshan Assistance, Shirdi Shani Shingnapur tour package, Nasik Shirdi tour package, Shirdi flight package, Sai Baba temple accommodation',
  },
  body: page(
    pathname,
    search,
    `${hero(
      'https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/WhatsApp_Image_2026-02-04_at_15.05.09_o78rkp.jpg',
      'Shirdi Sai Baba',
      'w-full h-full object-cover object-[center_32%]',
      'Shirdi Yatra',
      'Experience the diverse presence of Sai Baba with our exclusive guided tours.'
    )}
                ${breadcrumb('Shirdi Yatra')}
                <div class="container mx-auto px-4 py-8 max-w-5xl">
                    <div class="bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-orange-100">
                        <h2 class="font-display text-3xl font-bold text-orange-900 mb-6">Overview</h2>
                        <p class="text-gray-700 leading-relaxed text-lg mb-6">
                            ${esc(
                              'Shirdi is a small town in Maharashtra that serves as the final resting place of the 19th-century saint, Shirdi Sai Baba. Known for his philosophy of “Sabka Malik Ek” (One God Governs All), Shirdi attracts millions of devotees from every religion and walk of life. It is not just a pilgrimage but a place for spiritual renewal and inner peace.'
                            )}
                        </p>
                        <div class="grid md:grid-cols-2 gap-6 mt-8">
                            <div>
                                <h3 class="font-bold text-xl text-orange-800 mb-3">Key Highlights</h3>
                                <ul class="space-y-3">
                                    ${shirdiHighlight('Shree Saibaba Samadhi Mandir:', 'The heart of Shirdi housing the sacred tomb.')}
                                    ${shirdiHighlight('Dwarkamai:', 'The mosque where Baba lived for over 60 years. The Dhuni still burns here.')}
                                    ${shirdiHighlight('Chavadi:', 'Place where Baba stayed on alternate nights.')}
                                </ul>
                            </div>
                            <div class="bg-orange-50 p-6 rounded-xl">
                                <h3 class="font-bold text-xl text-orange-800 mb-3">Why Choose Naman?</h3>
                                <p class="text-gray-700 mb-4">
                                    ${esc(
                                      "Experience divine ease with Guided Darshan Assistance. A knowledgeable Pandit Ji will accompany you, guide you through the temple, and share insights about the temple's history."
                                    )}
                                </p>
                                <button class="${attr(
                                  buttonClass({
                                    className: 'bg-orange-600 hover:bg-orange-700 text-white w-full',
                                  })
                                )}">Inquire Now</button>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="bg-stone-100 py-16">
                    <div class="container mx-auto px-4 max-w-6xl">
                        <div class="text-center mb-12">
                            <h2 class="font-display text-4xl font-bold text-gray-900 mb-4">Our Shirdi Packages</h2>
                            <div class="h-1 w-24 bg-orange-500 mx-auto rounded-full"></div>
                        </div>

                        <div class="grid md:grid-cols-3 gap-8">
                            ${SHIRDI_PACKAGES.map(shirdiCard).join('')}
                        </div>
                    </div>
                </div>

                <div class="container mx-auto px-4 py-16 max-w-4xl">
                    <h2 class="font-display text-3xl font-bold text-center text-gray-900 mb-10">History of Shirdi</h2>
                    <div class="space-y-6 text-gray-700 leading-relaxed">
                        <p>
                            The history of Shirdi is the story of a nameless wandering monk who transformed a tiny village into a global spiritual hub.
                        </p>
                        <div class="pl-6 border-l-4 border-orange-200 space-y-4">
                            <div>
                                <h4 class="font-bold text-gray-900">The Arrival (1854)</h4>
                                <p>A young, unnamed boy first appeared sitting in meditation under a Neem tree. He left and returned in 1858 with a wedding party, staying for the next 60 years.</p>
                            </div>
                            <div>
                                <h4 class="font-bold text-gray-900">Life at Dwarkamai</h4>
                                <p>${esc(
                                  'Sai Baba lived in a dilapidated mosque he called Dwarkamai. He practiced the philosophy of “Sabka Malik Ek” (One God for All), blending Hindu and Muslim traditions.'
                                )}</p>
                            </div>
                            <div>
                                <h4 class="font-bold text-gray-900">Mahasamadhi (1918)</h4>
                                <p>Sai Baba passed away on October 15, 1918. He was entombed in the Buty Wada, which is now the world-famous Samadhi Mandir.</p>
                            </div>
                        </div>

                        ${guidedDarshanCta()}
                    </div>

                </div>
`
  ),
});
