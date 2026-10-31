// SSR for /char-dham-yatra-helicopter-dehradun
//   src/pages/Yatra/HelicopterCharDham.tsx
//
// The page is hardcoded. Three elements are framer-motion nodes; motion renders
// its `initial` values as inline style on the first render, so those styles are
// reproduced here and the client animates away from them after hydration.
// The <BookingModal> is a Radix dialog and renders nothing while closed.

import { attr, esc } from '../html.js';
import { icon } from '../icons.js';
import { renderFooter, renderHeader } from '../shell.js';
import { renderShareGuide } from '../components/shareGuide.js';
import { buttonClass } from '../ui.js';
import type { RenderResult } from '../types.js';

const ITINERARY = [
  {
    day: 'Day 1',
    title: 'Arrival in Dehradun – Relaxation & Orientation',
    description:
      'Your spiritual journey begins with a warm welcome in Dehradun. After check-in at a luxury hotel, you can relax and acclimatize. In the evening, a comprehensive briefing session covers flight schedules, safety guidelines, and weather considerations.',
    highlights: [
      'Briefing session on flight schedules',
      'Safety guidelines and weather orientation',
      'Complimentary duffel bag provided (5kg limit)',
    ],
    link: '/temples',
  },
  {
    day: 'Day 2',
    title: 'Yamunotri Dham – The Beginning of Divinity',
    description:
      'Fly to Kharsali and proceed to Yamunotri Temple via palki/pony services. Visit hot water springs (Surya Kund) and experience the peaceful temple environment at the spiritual beginning of your yatra.',
    highlights: [
      '5 km route covered via palki/pony',
      'Visit hot water springs (Surya Kund)',
      'Experience peaceful temple environment',
    ],
    link: '/temples/yamunotri-temple',
  },
  {
    day: 'Day 3',
    title: 'Gangotri Dham – Origin of the Sacred Ganga',
    description:
      'Travel to Harsil and then to Gangotri Temple. Enjoy a scenic drive through forests and rivers before reaching the origin of Maa Ganga for a deep spiritual connection.',
    highlights: [
      'Darshan at the origin of Maa Ganga',
      'Relaxation in serene Harsil Valley',
      'Scenic drive through forests and rivers',
    ],
    link: '/temples/gangotri-temple',
  },
  {
    day: 'Day 4',
    title: 'Kedarnath Dham – The Spiritual Peak',
    description:
      'Fly to Sersi and take a shuttle to Kedarnath Temple, one of the 12 Jyotirlingas of Lord Shiva. Enjoy Guided Darshan Assistance for an uninterrupted spiritual experience surrounded by dramatic Himalayan peaks.',
    highlights: [
      'Guided Darshan Assistance for uninterrupted experience',
      'One of the 12 Jyotirlingas of Lord Shiva',
      'Surrounded by dramatic Himalayan peaks',
    ],
    link: '/temples/kedarnath-temple',
  },
  {
    day: 'Day 5',
    title: 'Badrinath Dham – Completion of the Yatra',
    description:
      'Visit Badrinath Temple, dedicated to Lord Vishnu and located along the Alaknanda River. This marks the completion of the Char Dham Yatra, bringing a sense of fulfillment and gratitude.',
    highlights: [
      'Dedicated to Lord Vishnu',
      'Located along the Alaknanda River',
      'Fulfillment and gratitude',
    ],
    link: '/temples/badrinath-temple',
  },
  {
    day: 'Day 6',
    title: 'Departure – Return with Blessings',
    description:
      'After breakfast, depart from Dehradun. Though the journey ends physically, the spiritual impact stays with you forever. Return with a heart full of divine blessings.',
    highlights: [
      'Return flight to Dehradun',
      'Departure with spiritual blessings',
      'Seamless drop-off',
    ],
    link: '/yatra',
  },
];

const INCLUSIONS: Array<{ title: string; desc: string; iconSvg: string }> = [
  {
    title: 'Helicopter transfers',
    desc: 'Covering all four dhams from Dehradun',
    iconSvg: icon.plane('w-6 h-6 text-orange-600'),
  },
  {
    title: 'Guided Darshan Assistance',
    desc: 'Pandit Ji accompaniment at all temples',
    iconSvg: icon.star('w-6 h-6 text-orange-600'),
  },
  {
    title: 'Luxury hotel stay',
    desc: 'Premium accommodations',
    iconSvg: icon.hotel('w-6 h-6 text-orange-600'),
  },
  {
    title: 'Vegetarian meals',
    desc: 'Breakfast, lunch, and dinner included',
    iconSvg: icon.coffee('w-6 h-6 text-orange-600'),
  },
  {
    title: 'Ground support',
    desc: 'Dedicated staff assistance',
    iconSvg: icon.users('w-6 h-6 text-orange-600'),
  },
  {
    title: 'Comfortable arrangements',
    desc: 'Ideal for senior citizens',
    iconSvg: icon.circleCheck('w-6 h-6 text-orange-600'),
  },
];

const WHY_CHOOSE: Array<{ title: string; text: string; iconSvg: string }> = [
  {
    title: 'Reliability & Trust',
    text: 'Years of expertise in spiritual logistics.',
    iconSvg: icon.shieldCheck('w-8 h-8 text-orange-500'),
  },
  {
    title: 'Luxury & Comfort',
    text: 'Premium stays and seamless transport.',
    iconSvg: icon.hotel('w-8 h-8 text-orange-500'),
  },
  {
    title: 'Seamless Travel',
    text: 'End-to-end support for senior citizens.',
    iconSvg: icon.zap('w-8 h-8 text-orange-500'),
  },
  {
    title: 'Deep Fulfillment',
    text: 'Focus entirely on your divine connection.',
    iconSvg: icon.heart('w-8 h-8 text-orange-500'),
  },
];

const FAQS = [
  {
    q: 'What is the duration of Char Dham Yatra by Helicopter?',
    a: 'The Char Dham Helicopter Tour usually takes 5–6 days starting from Dehradun.',
  },
  {
    q: 'Is Guided Darshan Assistance included in the helicopter package?',
    a: 'Yes, Guided Darshan Assistance is included at all four dhams as part of our premium spiritual package.',
  },
  {
    q: 'What is the baggage limit for helicopter यात्रा?',
    a: 'Each passenger is allowed up to 5 kg of luggage in the provided duffel bags.',
  },
  {
    q: 'Is this yatra suitable for senior citizens?',
    a: 'Yes, it is ideal for senior citizens as it avoids long road journeys and steep, physically demanding treks.',
  },
  {
    q: 'What is the best time for Char Dham Yatra?',
    a: 'May–June and September–October are the best months for pleasant weather and Himalayan clarity.',
  },
];

const dotItem = (strong: string, rest: string): string =>
  `<li class="flex gap-2">
                                    <div class="w-2 h-2 mt-2 rounded-full bg-orange-500 flex-shrink-0"></div>
                                    <span><strong>${esc(strong)}</strong> ${esc(rest)}</span>
                                </li>`;

const guideline = (iconSvg: string, title: string, text: string): string =>
  `<div class="flex gap-4">
                                    ${iconSvg}
                                    <div>
                                        <p class="font-bold text-gray-900">${esc(title)}</p>
                                        <p class="text-gray-600 text-sm">${esc(text)}</p>
                                    </div>
                                </div>`;

export const renderHelicopterCharDham = async (
  pathname: string,
  search: string,
  canonical: string
): Promise<RenderResult | null> => {
  const body = `<div class="min-h-screen flex flex-col bg-stone-50">
    ${renderHeader(pathname, search)}
    <main class="flex-grow pt-40 md:pt-48 lg:pt-52">
                <div class="relative h-[400px] md:h-[500px] w-full">
                    <img src="https://images.unsplash.com/photo-1544735716-392fe2489ffa?q=80&amp;w=2070&amp;auto=format&amp;fit=crop" alt="char dham helicopter tour aerial view himalayas" class="w-full h-full object-cover" />
                    <div class="absolute inset-0 bg-black/50 flex flex-col items-center justify-center text-center text-white p-4">
                        <h1 class="font-display text-4xl md:text-6xl font-bold mb-4 drop-shadow-lg" style="opacity:0;transform:translateY(20px)">
                            Char Dham Yatra by Helicopter from Dehradun
                        </h1>
                        <p class="text-xl md:text-2xl font-light max-w-2xl drop-shadow-md" style="opacity:0;transform:translateY(20px)">
                            Experience a Premium Spiritual Journey 2026.
                        </p>
                    </div>
                </div>

                <div class="container mx-auto px-4 pt-8 max-w-5xl">
                    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                        <div class="flex items-center gap-2 text-sm text-slate-600">
                            <a href="/" class="hover:text-orange-600 flex items-center gap-1">
                                ${icon.home('w-4 h-4')} Home
                            </a>
                            ${icon.chevronRight('w-4 h-4')}
                            <a href="/yatra" class="hover:text-orange-600">Yatra</a>
                            ${icon.chevronRight('w-4 h-4')}
                            <span class="text-orange-600 font-medium">Helicopter Char Dham</span>
                        </div>
                        ${renderShareGuide()}
                    </div>
                </div>

                <section id="tour-overview" class="container mx-auto px-4 py-8 max-w-5xl">
                    <div class="bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-orange-100">
                        <h2 class="font-display text-3xl font-bold text-orange-900 mb-6">Tour Overview</h2>
                        <p class="text-gray-700 leading-relaxed text-lg mb-6">
                            ${esc(
                              'The Char Dham Yatra by Helicopter is one of the most sought-after spiritual journeys in India, offering a perfect blend of devotion, comfort, and efficiency. Covering the four sacred shrines—Yamunotri Temple, Gangotri Temple, Kedarnath Temple, and Badrinath Temple—this luxury pilgrimage allows you to experience divine bliss without the physical challenges of traditional travel.'
                            )}
                        </p>
                        <p class="text-gray-700 leading-relaxed text-lg mb-6">
                            Unlike rushed itineraries, this journey is designed to be peaceful and immersive, allowing you to absorb the divine energy at every destination effortlesly over six days.
                        </p>

                        <div class="bg-orange-50 p-6 rounded-xl mt-8">
                            <h2 class="font-bold text-xl text-orange-800 mb-4">Why Choose Char Dham Yatra by Helicopter?</h2>
                            <ul class="grid md:grid-cols-2 gap-4 text-gray-700">
                                ${dotItem('Save Time:', 'Quick helicopter transfers between dhams.')}
                                ${dotItem('Aerial Views:', 'Enjoy breathtaking aerial views of the Himalayas.')}
                                ${dotItem(
                                  'Guided Darshan Assistance:',
                                  'Experience Guided Darshan Assistance with a knowledgeable Pandit Ji.'
                                )}
                                ${dotItem('Senior Citizen Friendly:', 'Travel comfortably, especially ideal for senior citizens.')}
                            </ul>
                        </div>
                    </div>
                </section>

                <section id="day-wise-itinerary" class="bg-stone-100 py-16">
                    <div class="container mx-auto px-4 max-w-4xl">
                        <div class="text-center mb-12">
                            <h2 class="font-display text-4xl font-bold text-gray-900 mb-4">Day-Wise Itinerary</h2>
                            <div class="h-1 w-24 bg-orange-500 mx-auto rounded-full"></div>
                        </div>

                        <div class="space-y-8">
                            ${ITINERARY.map(
                              (day) => `<div class="bg-white rounded-2xl overflow-hidden shadow-md border border-stone-200 flex flex-col md:flex-row" style="opacity:0;transform:translateX(-20px)">
                                    <div class="bg-orange-600 md:w-24 flex flex-col items-center justify-center text-white p-4">
                                        <span class="text-sm font-bold uppercase">${esc(day.day.split(' ')[0])}</span>
                                        <span class="text-3xl font-bold">${esc(day.day.split(' ')[1])}</span>
                                    </div>
                                    <div class="p-6 flex-grow">
                                        <h3 class="text-xl font-bold text-gray-900 mb-2">${esc(day.title)}</h3>
                                        <p class="text-gray-600 mb-4 text-sm leading-relaxed">${esc(day.description)}</p>
                                        <div class="flex flex-wrap gap-2 mb-4">
                                            ${day.highlights
                                              .map(
                                                (h) => `<span class="flex items-center gap-1 text-xs bg-orange-50 text-orange-700 px-2 py-1 rounded-md border border-orange-100">
                                                    ${icon.circleCheck('w-3 h-3')} ${esc(h)}
                                                </span>`
                                              )
                                              .join('')}
                                        </div>
                                        <a href="${attr(day.link)}" class="text-sm text-orange-600 hover:underline font-semibold flex items-center gap-1">
                                            Learn more about this destination ${icon.chevronRight('w-3 h-3')}
                                        </a>
                                    </div>
                                </div>`
                            ).join('')}
                        </div>
                    </div>
                </section>

                <section id="inclusions" class="container mx-auto px-4 py-16 max-w-5xl">
                    <h2 class="font-display text-3xl font-bold text-gray-900 mb-8 text-center">${esc('What’s Included in Char Dham Helicopter Package')}</h2>
                    <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        ${INCLUSIONS.map(
                          (item) => `<div class="p-6 bg-white rounded-2xl border border-stone-100 shadow-sm hover:shadow-md transition-all">
                                <div class="mb-4">${item.iconSvg}</div>
                                <h3 class="font-bold text-gray-900 mb-2">${esc(item.title)}</h3>
                                <p class="text-gray-600 text-sm">${esc(item.desc)}</p>
                            </div>`
                        ).join('')}
                    </div>
                </section>

                <section id="travel-guidelines" class="bg-orange-50 py-16 border-y border-orange-100">
                    <div class="container mx-auto px-4 max-w-5xl">
                        <h2 class="font-display text-3xl font-bold text-orange-900 mb-8 text-center">Travel Guidelines</h2>
                        <div class="grid md:grid-cols-2 gap-8">
                            <div class="bg-white p-6 rounded-2xl shadow-sm space-y-4">
                                ${guideline(
                                  icon.thermometer('text-orange-600 w-6 h-6 shrink-0'),
                                  'Medical Fitness',
                                  'Medical fitness is recommended due to high altitude travel.'
                                )}
                                ${guideline(
                                  icon.briefcase('text-orange-600 w-6 h-6 shrink-0'),
                                  'Baggage Limit',
                                  'Strict baggage limit of 5 kg per person.'
                                )}
                            </div>
                            <div class="bg-white p-6 rounded-2xl shadow-sm space-y-4">
                                ${guideline(
                                  icon.wind('text-orange-600 w-6 h-6 shrink-0'),
                                  'Weather Conditions',
                                  'Weather conditions may affect helicopter schedules.'
                                )}
                                ${guideline(
                                  icon.shieldCheck('text-orange-600 w-6 h-6 shrink-0'),
                                  'Safety Guidelines',
                                  'Follow all aviation and safety guidelines strictly.'
                                )}
                            </div>
                        </div>
                    </div>
                </section>

                <section id="best-time" class="container mx-auto px-4 py-20 max-w-5xl">
                    <div class="text-center mb-12">
                        <h2 class="font-display text-4xl font-bold text-gray-900">Best Time for Char Dham Yatra 2026</h2>
                        <p class="text-gray-600 mt-4 max-w-2xl mx-auto">The ideal time for Uttarakhand Char Dham Yatra depends on weather clarity and scenic beauty.</p>
                    </div>
                    <div class="grid md:grid-cols-2 gap-8">
                        <div class="bg-white p-10 rounded-3xl shadow-xl border border-orange-50 text-center group hover:border-orange-500 transition-colors">
                            ${icon.sun('w-12 h-12 text-orange-500 mx-auto mb-6')}
                            <h3 class="font-bold text-2xl text-gray-900 mb-4">May to June</h3>
                            <p class="text-gray-600">Peak season with pleasant weather and clear skies, ideal for early darshan.</p>
                        </div>
                        <div class="bg-white p-10 rounded-3xl shadow-xl border border-orange-50 text-center group hover:border-orange-500 transition-colors">
                            ${icon.calendar('w-12 h-12 text-orange-500 mx-auto mb-6')}
                            <h3 class="font-bold text-2xl text-gray-900 mb-4">September to October</h3>
                            <p class="text-gray-600">Post-monsoon season offering stunning Himalayan clarity and lush scenic beauty.</p>
                        </div>
                    </div>
                </section>

                <section id="why-choose-us" class="bg-stone-900 text-white py-24">
                    <div class="container mx-auto px-4 max-w-5xl">
                        <div class="text-center mb-16">
                            <h2 class="font-display text-4xl font-bold">Why Choose Naman Darshan for Char Dham Yatra?</h2>
                            <p class="text-stone-400 mt-4 max-w-2xl mx-auto">${esc(
                              "Experience devotion without limits with India's most trusted spiritual travel partner."
                            )}</p>
                        </div>
                        <div class="grid md:grid-cols-4 gap-8">
                            ${WHY_CHOOSE.map(
                              (item) => `<div class="text-center p-6 bg-stone-800/50 rounded-2xl border border-stone-700">
                                    <div class="flex justify-center mb-4">${item.iconSvg}</div>
                                    <h3 class="font-bold text-lg mb-2">${esc(item.title)}</h3>
                                    <p class="text-stone-400 text-sm">${esc(item.text)}</p>
                                </div>`
                            ).join('')}
                        </div>
                    </div>
                </section>

                <section id="faqs" class="container mx-auto px-4 py-20 max-w-4xl">
                    <h2 class="font-display text-3xl font-bold text-center text-gray-900 mb-12 text-center">Frequently Asked Questions</h2>
                    <div class="space-y-4">
                        ${FAQS.map(
                          (faq) => `<details class="group bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-sm">
                                <summary class="flex items-center justify-between p-6 cursor-pointer list-none font-bold text-gray-900">
                                    ${esc(faq.q)}
                                    ${icon.chevronRight('w-5 h-5 transition-transform group-open:rotate-90')}
                                </summary>
                                <div class="p-6 pt-0 text-gray-600 border-t border-stone-50">
                                    ${esc(faq.a)}
                                </div>
                            </details>`
                        ).join('')}
                    </div>
                </section>

                <section id="booking-cta" class="bg-orange-600 py-24 relative overflow-hidden">
                    <div class="absolute inset-0 opacity-10">
                        <img src="https://www.transparenttextures.com/patterns/mandala.png" alt="pattern" class="w-full h-full" />
                    </div>
                    <div class="container mx-auto px-4 text-center relative z-10 text-white">
                        <h2 class="font-display text-4xl md:text-5xl font-bold mb-8 uppercase tracking-wide">Request Your Char Dham Helicopter Tour Today</h2>
                        <p class="text-xl mb-12 opacity-90 max-w-2xl mx-auto">
                            Experience devotion without limits in 2026. Travel in the most comfortable, efficient, and spiritually enriching way possible.
                        </p>
                        <div class="flex flex-col sm:flex-row gap-6 justify-center items-center">
                            <button class="${attr(
                              buttonClass({
                                className:
                                  'bg-white text-orange-600 hover:bg-stone-100 px-12 py-8 text-xl font-bold rounded-full shadow-2xl transition-all transform hover:scale-105',
                              })
                            )}">Start Your Divine Journey</button>
                            <a href="/puja" class="text-white hover:underline font-bold flex items-center gap-2">
                                Browse Puja Packages ${icon.arrowRight('w-5 h-5')}
                            </a>
                        </div>
                    </div>
                </section>

                <div class="container mx-auto px-4 py-12 flex flex-wrap justify-center gap-6 text-sm text-slate-500">
                    <a href="/temples/kedarnath-temple" class="hover:text-orange-600 font-medium">Kedarnath Temple</a>
                    <a href="/temples/badrinath-temple" class="hover:text-orange-600 font-medium">Badrinath Temple</a>
                    <a href="/temples/gangotri-temple" class="hover:text-orange-600 font-medium">Gangotri Temple</a>
                    <a href="/temples/yamunotri-temple" class="hover:text-orange-600 font-medium">Yamunotri Temple</a>
                    <a href="/yatra" class="hover:text-orange-600 font-medium">More Yatra Packages</a>
                    <a href="/puja" class="hover:text-orange-600 font-medium">Special Puja Services</a>
                </div>

                <div class="container mx-auto px-4 py-8 flex justify-center">
                    ${renderShareGuide()}
                </div>
    </main>

    ${renderFooter()}
  </div>`;

  return {
    head: {
      title: 'Char Dham Yatra by Helicopter from Dehradun | Premium Tour 2026',
      description:
        'Request Char Dham Yatra by Helicopter from Dehradun. Guided Darshan Assistance, premium stays & seamless travel to Yamunotri, Gangotri, Kedarnath & Badrinath with Naman Darshan.',
      canonical,
      keywords:
        'Char Dham Yatra by Helicopter, Kedarnath Helicopter Booking, Char Dham Tour Package 2026, Char Dham Luxury Tour, Badrinath Helicopter Package, Uttarakhand Char Dham Yatra, Guided Darshan Assistance Char Dham',
    },
    body,
  };
};
