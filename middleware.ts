import { next } from '@vercel/edge';
import { matchSsrRoute } from './ssr/registry';
import { renderDocument } from './ssr/shell';
import { SSR_CACHE_HEADERS } from './ssr/data';
import { ssrDarshans } from './ssr/data/darshanFallbacks';
import { getBaseTempleName, getDarshanSeoDescription, getDarshanSeoTitle } from './ssr/slug';

// A Set of legacy URLs that must return 410 Gone strictly.
// Paths are stored without trailing slashes for easier matching.
const goneUrls = new Set([
    "/category/news1",
    "/news-and-events",
    "/ttbm_guide/shamim",
    "/search/%7Bsearch_term_string%7D/feed/rss2",
    "/chandi-devi-temple-vip-darshan-haridwar",
    "/malyadri-lakshmi-narasimha-swamy-temple-puja",
    "/bhitargaon-temple-vip-darshan-kanpur",
    "/uttarakhand-temple",
    "/uttar-pradesh-temple",
    "/orchid-grid-2",
    "/lotus-grid-2",
    "/my-trips-login",
    "/blog/barsana-lathmar-holi-guide",
    "/badrinath-temple-darshan-2026-timings-vip-pass",
    "/search",
    "/ttbm_places/alexanderplatz-alexa",
    "/ttbm_places/rotes-rathaus-neptune-fountain",
    "/our-accommodations",
    "/ttbm_guide/sumon",
    "/pandit-in-trimbakeshwar",
    "/uttarakhand-temples",
    "/neelkanth-mahadev-temple-vip-darshan-rishikesh",
    "/puja-booking-online",
    "/pandit-in-omkareshwar",
    "/category/uncategorized",
    "/pandit-in-ujjain",
    "/ttbm_places/brandenburger-tor",
    "/book-panditji",
    "/pandit-in-deoghar",
    "/erp-subscription",
    "/testing",
    "/pandit-in-rameswaram",
    "/blog/dauji-huranga-baldeo-guide",
    "/blog/phalen-gaon-fire-holi-guide",
    "/blog/chhadimar-holi-gokul-guide",
    "/register",
    "/admin-panel",
    "/your-booking-detail",
    "/pandit-in-varanasi",
    "/packages-2",
    "/pandit-in-nashik",
    "/pandit-in-rishikesh",
    "/blog/padmanabhaswamy-temple-yatra",
    "/pandit-in-yamunotri",
    "/ttbm_places/gendarmenmarkt-taubenstr",
    "/puja_",
    "/product/68e36caf94276/feed",
    "/pages",
    "/find-2",
    "/wp-includes/js/tinymce",
    "/wp-json/elementskit/v1",
    "/wp-admin/admin-ajax.php",
    "/Effortless",
    "/add-ons",
    "/crm-login",
    "/pages-2",
    "/ttbm_tour_tag/bhimashankar-rudrabhishek-puja",
    "/crm-logout",
    "/wp-content/plugins/:path*",
    "/tour",
    "/crm-dashboard",
    "/wp-admin/admin.php"
]);

export const config = {
    // Use a simple catch-all matcher that path-to-regexp won't choke on.
    // We'll filter out API and static assets inside the function body instead.
    matcher: [
        '/:path*'
    ],
};

export default async function middleware(request: Request) {
    const url = new URL(request.url);
    let path = url.pathname;

    // Filter out internal routes, API, and static assets with extensions manually
    if (path.startsWith('/api/') || path.startsWith('/_vercel/') || path.startsWith('/assets/') || /\.[a-zA-Z0-9]+$/.test(path)) {
        return next();
    }

    // Check for 410 Gone Match
    let cleanMatchPath = path;
    if (cleanMatchPath !== '/' && cleanMatchPath.endsWith('/')) {
        cleanMatchPath = cleanMatchPath.slice(0, -1);
    }

    if (goneUrls.has(cleanMatchPath)) {
        return new Response('410 Gone - This resource has been permanently removed.', {
            status: 410,
            headers: {
                'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
                'Pragma': 'no-cache',
                'Expires': '0'
            }
        });
    }

    // Clean path of multiple dashes and leading/trailing dashes in segments
    path = path.replace(/-+/g, '-');
    path = path.split('/').map(segment => segment.replace(/^-+/, '').replace(/-+$/, '')).join('/');

    // Omit canonical for numeric ID legacy slugs (e.g. /temples/50)
    if (/\/\d+\/?$/.test(path)) {
        return next();
    }

    // Clean trailing slash for all paths except root '/'
    if (path !== '/' && path.endsWith('/')) {
        path = path.slice(0, -1);
    }

    // Construct the absolute canonical URL using HTTPS
    const canonicalUrl = `https://namandarshan.com${path === '' ? '/' : path}`;


    // Server-rendered sections (temples / darshan / puja / yatra / prasadam / chadhava).
    // The registry owns route matching and rendering; anything it does not match falls
    // through to the SPA response below, so unrelated routes are unaffected.
    const ssrRoute = matchSsrRoute(path);
    if (ssrRoute) {
        try {
            const result = await ssrRoute.render(path, url.search, canonicalUrl);
            if (result) {
                return new Response(renderDocument(result), { status: 200, headers: SSR_CACHE_HEADERS });
            }
        } catch (e) {
            console.error(`SSR error for ${path}:`, e);
        }
    }

    if (ssrDarshans[path]) {
        const config = ssrDarshans[path];
        try {
            let data: any = null;
            try {
                const apiRes = await fetch(`https://api.namandarshan.com/api/darshan/${config.slug}`, { headers: { 'Accept': 'application/json' } });
                if (apiRes.ok) {
                    const json = await apiRes.json();
                    data = json.data || json;
                }
            } catch (e) {
                console.warn(`API fetch error in middleware for ${config.slug}:`, e);
            }

            // Fallback data structure from DB if API fetch fails or is slow
            if (!data || !data.name) {
                data = config.defaultData;
            }

            const darshanName = data.name ? (data.name.toLowerCase().includes('darshan') ? data.name : `${data.name} Darshan`) : config.defaultData.name;
            const baseTempleName = getBaseTempleName(data.name) || getBaseTempleName(config.defaultData.name);
            // Uniform SEO title / description across every darshan page, built from
            // the same base temple name the section H2s use.
            const safeTitle = getDarshanSeoTitle(data.name || config.defaultData.name).replace(/"/g, '&quot;');
            const safeDescription = getDarshanSeoDescription(data.name || config.defaultData.name).replace(/"/g, '&quot;');
            const location = data.location || config.defaultData.location;

            let structuredDataHtml = '';
            if (data.structuredData) {
                const sd = typeof data.structuredData === 'string' ? data.structuredData : JSON.stringify(data.structuredData);
                if (!sd.includes('<script')) {
                    structuredDataHtml = `<script type="application/ld+json">${sd}</script>`;
                } else {
                    structuredDataHtml = sd;
                }
            }

            const parseMarkdownLinks = (text: string) => {
                if (!text) return '';
                return text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" class="text-orange-600 hover:underline">$1</a>');
            };

            const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <title>${safeTitle}</title>
    <meta name="description" content="${safeDescription}" />
    <meta name="keywords" content="${data.seoKeywords || `${darshanName.toLowerCase()}, temple timings`}" />
    <meta property="og:title" content="${safeTitle}" />
    <meta property="og:description" content="${safeDescription}" />
    <meta property="og:image" content="${data.image || 'https://namandarshan.com/assets/logo.png'}" />
    <meta property="og:url" content="${canonicalUrl}" />
    <meta property="twitter:card" content="summary_large_image" />
    <link rel="canonical" href="${canonicalUrl}" />
    <link rel="icon" type="image/webp" href="/naman.webp" />
    <link rel="stylesheet" crossorigin href="/assets/index.css" />
    ${structuredDataHtml}
</head>
<body>
    <div id="google_translate_element"></div>
    <div id="root">
        <script>
            window.__INITIAL_TEMPLE_DATA__ = ${JSON.stringify(data)};
        </script>
        <div class="min-h-screen flex flex-col bg-background">
            <header class="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md shadow-sm safe-area-top">
                <div class="container mx-auto px-4">
                    <div class="flex items-center justify-between h-16 md:h-20">
                        <a href="/" class="flex flex-col items-center leading-none">
                            <img src="/naman.webp" alt="Naman" class="h-10 md:h-14 w-auto object-contain" />
                            <span class="text-[5.5px] md:text-[7.5px] font-bold text-orange-600 uppercase tracking-[0.05em] mt-0.5 whitespace-nowrap opacity-80 scale-95 origin-center">
                                Seva • Suvidha • Samarpan
                            </span>
                        </a>
                        <div class="hidden md:flex items-center gap-2">
                            <a href="/referral" class="bg-green-600 hover:bg-green-700 text-white font-extrabold py-2 px-6 rounded-full mr-4 transition-all shadow-md">
                                Spread Sanatan Dharma
                            </a>
                            <a href="/login" class="px-4 py-2 text-sm border rounded-full font-medium">Login</a>
                        </div>
                    </div>
                </div>
                <div class="hidden lg:block bg-orange-600 text-white">
                    <div class="container mx-auto px-4">
                        <div class="flex items-center justify-center gap-8 h-12 text-sm font-medium">
                            <a href="/temples" class="hover:text-amber-200">Temples</a>
                            <a href="/darshan" class="hover:text-amber-200">Darshan</a>
                            <a href="/puja" class="hover:text-amber-200">Puja</a>
                            <a href="/yatra" class="hover:text-amber-200">Yatra Packages</a>
                            <a href="/prasadam" class="hover:text-amber-200">Prasadam</a>
                            <a href="/chadhava" class="hover:text-amber-200">Chadhava</a>
                            <a href="/astro-naman" class="hover:text-amber-200">Astro</a>
                        </div>
                    </div>
                </div>
            </header>

            <div class="container mx-auto px-6 md:px-16 pb-8" style="padding-top: calc(var(--header-height, 140px) + 24px)">
                <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                    <div class="flex items-center gap-2 text-sm text-muted-foreground">
                        <a href="/" class="hover:text-primary transition-colors">Home</a> &gt; 
                        <a href="/darshan" class="hover:text-primary transition-colors">Darshan</a> &gt; 
                        <span class="text-foreground font-medium">${darshanName}</span>
                    </div>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                    <div class="relative h-[300px] md:h-[500px] w-full rounded-3xl overflow-hidden shadow-2xl">
                        <img src="${data.image || '/assets/hero-aarti.jpg'}" alt="${darshanName}" class="w-full h-full object-cover" />
                    </div>
                    <div class="space-y-6">
                        <div class="flex items-center gap-2 text-orange-600 font-medium">
                            <span>📍 ${location}</span>
                        </div>
                        <div>
                            <h1 class="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 leading-tight">${darshanName}</h1>
                        </div>
                        ${data.subtitle ? `<p class="text-xl text-orange-600 font-medium">${data.subtitle}</p>` : ''}
                        <div class="text-lg text-muted-foreground leading-relaxed">${parseMarkdownLinks(data.description || config.defaultData.description)}</div>
                        <div class="flex items-center gap-4 py-2">
                            <div class="flex items-center gap-1 text-orange-500 font-bold text-lg">
                                <span>⭐ 4.7</span>
                                <span class="text-muted-foreground font-normal text-base ml-1">(10k+ Successful Temple Darshan)</span>
                            </div>
                        </div>
                        <p class="text-gray-600 italic">Plan your darshan in advance.</p>
                        <div class="flex flex-col sm:flex-row gap-4">
                            <button class="w-full md:w-auto px-6 py-4 text-lg font-bold bg-orange-500 text-white rounded-xl">Book Guided Darshan</button>
                            <button class="w-full md:w-auto px-6 py-4 text-lg font-bold bg-orange-500 text-white rounded-xl">Book Full Package</button>
                        </div>
                    </div>
                </div>
            </div>

            <div class="sticky z-40 bg-white/95 backdrop-blur-md border-b border-stone-200 shadow-sm mb-4" style="top: var(--header-height, 140px)">
                <div class="container mx-auto px-4 max-w-7xl">
                    <div class="flex justify-between items-center text-sm font-bold text-stone-500 overflow-x-auto whitespace-nowrap gap-6 no-scrollbar pt-3 pb-3">
                        <span class="text-saffron border-saffron font-extrabold pb-3 border-b-2">About</span>
                        <span>Timings</span>
                        <span>Types of Darshan</span>
                        <span>Why Us</span>
                        <span>What Naman Darshan Provides</span>
                        <span>Reviews</span>
                        <span>Info & FAQs</span>
                    </div>
                </div>
            </div>

            <main class="flex-grow container mx-auto px-6 md:px-16 pt-2 md:pt-4 pb-8 md:pb-16 space-y-12 md:space-y-24">
                <section id="About" class="scroll-mt-32">
                    <h2 class="font-display text-2xl md:text-3xl font-bold text-orange-500 mb-6 flex items-center gap-3"><span>🕉</span>About ${darshanName}</h2>
                    <div class="space-y-6 text-lg text-gray-700 leading-relaxed">
                        ${data.historyArchitectureDesc ? `<p>${parseMarkdownLinks(data.historyArchitectureDesc)}</p>` : `<p>${parseMarkdownLinks(data.description || config.defaultData.description)}</p>`}
                    </div>
                </section>

                <section id="Timings" class="scroll-mt-32">
                    <h2 class="font-display text-2xl md:text-3xl font-bold text-orange-500 mb-8 flex items-center gap-2">
                        ${baseTempleName} Darshan & Seva Timings
                    </h2>
                    ${data.scheduleDescription ? `<div class="text-lg text-gray-700 mb-8 max-w-4xl leading-relaxed">${parseMarkdownLinks(data.scheduleDescription)}</div>` : ''}
                    <div class="grid grid-cols-1 lg:grid-cols-2 gap-12">
                        <div>
                            ${(!data.scheduleSummer?.length && !data.scheduleWinter?.length) ? `
                                <h3 class="font-bold text-xl text-gray-800 mb-6">${darshanName} Timing</h3>
                                <div class="space-y-4 text-gray-700">
                                    ${data.schedule && data.schedule.length > 0 ? data.schedule.map((slot: any) => `
                                        <div class="flex justify-between py-2 border-b border-dashed border-gray-200">
                                            <span class="font-medium">${slot.label ? slot.label.replace(/:+$/, '') + ':' : ''}</span>
                                            <span>${slot.time}</span>
                                        </div>
                                    `).join('') : '<p class="text-gray-500 italic py-4">General Temple Timings: 5:30 AM to 9:30 PM (Daily Schedule)</p>'}
                                </div>
                            ` : ''}

                            ${data.scheduleSummer && data.scheduleSummer.length > 0 ? `
                                <div class="mt-6 border-t pt-4">
                                    <h4 class="font-semibold text-gray-800 mb-3 text-lg">Summer Schedule</h4>
                                    <div class="space-y-4 text-gray-700">
                                        ${data.scheduleSummer.map((slot: any) => `
                                            <div class="flex justify-between py-2 border-b border-dashed border-gray-200">
                                                <span class="font-medium">${slot.label ? slot.label.replace(/:+$/, '') + ':' : ''}</span>
                                                <span>${slot.time}</span>
                                            </div>
                                        `).join('')}
                                    </div>
                                </div>
                            ` : ''}

                            ${data.scheduleWinter && data.scheduleWinter.length > 0 ? `
                                <div class="mt-6 border-t pt-4">
                                    <h4 class="font-semibold text-gray-800 mb-3 text-lg">Winter Schedule</h4>
                                    <div class="space-y-4 text-gray-700">
                                        ${data.scheduleWinter.map((slot: any) => `
                                            <div class="flex justify-between py-2 border-b border-dashed border-gray-200">
                                                <span class="font-medium">${slot.label ? slot.label.replace(/:+$/, '') + ':' : ''}</span>
                                                <span>${slot.time}</span>
                                            </div>
                                        `).join('')}
                                    </div>
                                </div>
                            ` : ''}

                            ${data.scheduleNote ? `<p class="flex items-start gap-2 mt-6 text-gray-700 text-lg italic">${data.scheduleNote}</p>` : ''}
                        </div>

                        <div class="flex flex-col items-center">
                            <div class="w-full aspect-video bg-amber-50/50 rounded-xl overflow-hidden flex items-center justify-center relative p-2">
                                <img src="${data.mapImage || 'https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=800&q=80'}" alt="${darshanName} Map" class="w-auto h-auto max-w-full max-h-full object-contain rounded-lg border-4 border-double border-amber-200 shadow-md" />
                            </div>
                            <a href="${data.googleMapLink || 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(data.name + ' ' + location)}" target="_blank" rel="noopener noreferrer" class="mt-4 text-orange-500 font-bold hover:underline">View on Google Maps</a>
                        </div>
                    </div>
                </section>

                ${data.darshanOptions && data.darshanOptions.length > 0 ? `
                    <section id="Types of Darshan" class="scroll-mt-32">
                        <h2 class="font-display text-2xl md:text-3xl font-bold text-orange-500 mb-8 flex items-center gap-3">
                            Types of Darshan at ${baseTempleName}
                        </h2>
                        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            ${data.darshanOptions.map((opt: any) => `
                                <div class="bg-white p-6 rounded-xl border border-orange-100 shadow-sm">
                                    <h3 class="font-bold text-xl text-gray-900 mb-3">${opt.title}</h3>
                                    <div class="text-gray-600 mb-4">${parseMarkdownLinks(opt.description)}</div>
                                    ${opt.price ? `<div class="inline-block bg-orange-100/50 text-orange-700 px-3 py-1 rounded-full text-sm font-semibold">${opt.price}</div>` : ''}
                                </div>
                            `).join('')}
                        </div>
                    </section>
                ` : ''}

                <section id="Why Us" class="scroll-mt-32">
                    <h2 class="font-display text-2xl md:text-3xl font-bold text-orange-500 mb-8 flex items-center gap-3">
                        Why Devotees Trust Naman Darshan?
                    </h2>
                    <ul class="space-y-4">
                        <li class="flex items-center gap-4 text-lg font-bold text-gray-800">✓ Guided entry assistance</li>
                        <li class="flex items-center gap-4 text-lg font-bold text-gray-800">✓ Experienced spiritual coordinators</li>
                        <li class="flex items-center gap-4 text-lg font-bold text-gray-800">✓ Senior & special care help</li>
                        <li class="flex items-center gap-4 text-lg font-bold text-gray-800">✓ Devotee-first service approach</li>
                        <li class="flex items-center gap-4 text-lg font-bold text-gray-800">✓ Complete yatra coordination</li>
                    </ul>
                </section>

                <section id="What Naman Darshan Provides" class="scroll-mt-32">
                    <h2 class="font-display text-2xl md:text-3xl font-bold text-orange-500 mb-4 flex items-center gap-3">
                        What Naman Darshan Provides
                    </h2>
                    ${data.services?.description ? `<p class="text-lg text-gray-700 mb-8 w-full">${data.services.description}</p>` : ''}
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div class="bg-orange-50/50 p-8 rounded-xl border border-orange-100/50">
                            <h3 class="font-bold text-lg text-gray-900 mb-2">Personal Pickup Assistance</h3>
                            <p class="text-gray-600 leading-relaxed text-sm">Pickup from nearby temple points or pre-decided locations.</p>
                        </div>
                        <div class="bg-orange-50/50 p-8 rounded-xl border border-orange-100/50">
                            <h3 class="font-bold text-lg text-gray-900 mb-2">Crowd Management</h3>
                            <p class="text-gray-600 leading-relaxed text-sm">Guidance through the optimal entry gates to reduce waiting time.</p>
                        </div>
                        <div class="bg-orange-50/50 p-8 rounded-xl border border-orange-100/50">
                            <h3 class="font-bold text-lg text-gray-900 mb-2">Logistical Support</h3>
                            <p class="text-gray-600 leading-relaxed text-sm">Help with locker facilities for belongings where items are restricted.</p>
                        </div>
                        <div class="bg-orange-50/50 p-8 rounded-xl border border-orange-100/50">
                            <h3 class="font-bold text-lg text-gray-900 mb-2">Senior-Friendly Care</h3>
                            <p class="text-gray-600 leading-relaxed text-sm">Priority support ensuring elders reach comfortably with minimal strain.</p>
                        </div>
                        <div class="bg-orange-50/50 p-8 rounded-xl border border-orange-100/50">
                            <h3 class="font-bold text-lg text-gray-900 mb-2">Holistic Itinerary Guidance</h3>
                            <p class="text-gray-600 leading-relaxed text-sm">Assistance planning visits to nearby sacred sites and temples.</p>
                        </div>
                        <div class="bg-orange-50/50 p-8 rounded-xl border border-orange-100/50">
                            <h3 class="font-bold text-lg text-gray-900 mb-2">Dedicated Darshan Assistance</h3>
                            <p class="text-gray-600 leading-relaxed text-sm">End-to-end coordination from arrival to successful darshan.</p>
                        </div>
                    </div>
                </section>

                <section id="Reviews" class="scroll-mt-32">
                    <h2 class="font-display text-2xl md:text-3xl font-bold text-orange-500 mb-8 flex items-center gap-2">
                        ${baseTempleName} Pilgrim Reviews
                    </h2>
                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <div class="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col">
                            <div class="flex items-center gap-1 text-yellow-400 mb-4">★★★★★</div>
                            <p class="text-gray-600 mb-6 italic flex-grow">"Exceptional darshan guidance and seamless organization during our temple visit."</p>
                            <div>
                                <p class="font-bold text-sm text-gray-900">Ramesh Sharma</p>
                                <p class="text-xs text-gray-500">Delhi, India</p>
                            </div>
                        </div>
                        <div class="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col">
                            <div class="flex items-center gap-1 text-yellow-400 mb-4">★★★★★</div>
                            <p class="text-gray-600 mb-6 italic flex-grow">"The guided assistance made our family's pilgrimage peaceful and memorable."</p>
                            <div>
                                <p class="font-bold text-sm text-gray-900">Sunita Patel</p>
                                <p class="text-xs text-gray-500">Ahmedabad, India</p>
                            </div>
                        </div>
                        <div class="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col">
                            <div class="flex items-center gap-1 text-yellow-400 mb-4">★★★★★</div>
                            <p class="text-gray-600 mb-6 italic flex-grow">"Highly recommend Naman Darshan for elderly care and guided temple coordination."</p>
                            <div>
                                <p class="font-bold text-sm text-gray-900">Venkatesh Rao</p>
                                <p class="text-xs text-gray-500">Bengaluru, India</p>
                            </div>
                        </div>
                    </div>
                </section>

                <section id="Info & FAQs" class="scroll-mt-32">
                    <h2 class="font-display text-3xl font-bold text-gray-900 mb-8 flex items-center gap-2">
                        ${baseTempleName} Info & FAQs
                    </h2>
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div class="md:col-span-2">
                            ${data.faqs && data.faqs.length > 0 ? `
                                <div class="space-y-4">
                                    ${data.faqs.map((faq: any) => `
                                        <div class="border-b-0 mb-4 rounded-xl bg-gray-50 p-4">
                                            <h3 class="font-semibold text-gray-900 mb-2">${faq.question}</h3>
                                            <div class="text-muted-foreground text-base leading-relaxed">${parseMarkdownLinks(faq.answer)}</div>
                                        </div>
                                    `).join('')}
                                </div>
                            ` : '<p class="text-muted-foreground">No FAQs available.</p>'}
                        </div>
                    </div>
                </section>

                <div class="mt-8 bg-amber-50/60 p-6 rounded-2xl border border-amber-100">
                    <h3 class="font-display text-2xl font-bold text-amber-900 mb-4">
                        Looking for VIP Darshan at ${data.name || config.defaultData.name}?
                    </h3>
                    <p class="mb-4">
                        Many devotees search for VIP Darshan or Special Darshan at ${data.name || config.defaultData.name}. Please note that queue management is strictly handled by temple authorities, and skip-the-line access is not permitted. Instead, we elevate your visit with our Guided Darshan Assistance, ensuring you have a Pandit Ji by your side to navigate the complex and explain its rich history.
                    </p>
                    <p>
                        <strong>Understanding the difference between a VIP Darshan and our Guided Assistance:</strong> While a VIP Darshan (which we do not offer) focuses solely on bypassing the crowd, our Guided Darshan Assistance focuses on spiritual enrichment. You will proceed through standard queues, but with the dedicated support of a local Pandit Ji who knows the temple's daily rituals intimately.
                    </p>
                </div>
            </main>

            <footer class="bg-slate-900 text-white mt-16">
                <div class="container mx-auto px-4 py-12 md:py-16">
                    <div class="grid grid-cols-1 md:grid-cols-2 lg:gap-12 gap-8 grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
                        <div class="space-y-6">
                            <a href="/" class="flex flex-col items-start leading-none">
                                <img src="/naman.webp" alt="Naman" class="h-20 w-auto object-contain" />
                                <span class="text-[7px] font-bold text-orange-500 uppercase tracking-[0.05em] mt-1 whitespace-nowrap opacity-80">
                                    Seva • Suvidha • Samarpan
                                </span>
                            </a>
                            <p class="text-white/70 leading-relaxed text-sm">
                                Experience divine ease with Guided Darshan Assistance from Naman Darshan. A knowledgeable Pandit Ji will accompany you, guide you through the temple, and share insights about the temple's history and significance, prioritizing tranquility and reverence.
                            </p>
                            <div class="flex gap-4">
                                <a href="https://www.facebook.com/people/Naman-Darshan/61562897897801/" target="_blank" rel="noopener noreferrer" class="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-orange-500 transition-colors">Facebook</a>
                                <a href="https://www.instagram.com/namandarshanofficial/" target="_blank" rel="noopener noreferrer" class="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-orange-500 transition-colors">Instagram</a>
                                <a href="https://www.youtube.com/@Naman.Darshan?themeRefresh=1" target="_blank" rel="noopener noreferrer" class="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-orange-500 transition-colors">YouTube</a>
                                <a href="https://www.linkedin.com/company/naman-darshan/" target="_blank" rel="noopener noreferrer" class="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-orange-500 transition-colors">LinkedIn</a>
                            </div>
                        </div>

                        <div class="lg:pl-12">
                            <h4 class="font-display text-xl font-semibold mb-6">Quick Links</h4>
                            <ul class="space-y-3 text-sm text-white/70">
                                <li><a href="/about-us" class="hover:text-orange-500">About Us</a></li>
                                <li><a href="/news-events" class="hover:text-orange-500">News & Events</a></li>
                                <li><a href="/blogs" class="hover:text-orange-500">Blogs</a></li>
                                <li><a href="/gallery" class="hover:text-orange-500">Gallery</a></li>
                                <li><a href="/media/aarti" class="hover:text-orange-500">Media</a></li>
                                <li><a href="/volunteer" class="hover:text-orange-500">Volunteer</a></li>
                                <li><a href="/privacy-policy" class="hover:text-orange-500">Privacy Policy</a></li>
                                <li><a href="/terms-conditions" class="hover:text-orange-500">Terms & Conditions</a></li>
                                <li><a href="/disclaimer" class="hover:text-orange-500">Disclaimer</a></li>
                            </ul>
                        </div>

                        <div class="lg:pl-12">
                            <h4 class="font-display text-xl font-semibold mb-6">Popular Yatras</h4>
                            <ul class="space-y-3 text-sm text-white/70">
                                <li><a href="/kedarnath-yatra" class="hover:text-orange-500">Kedarnath Yatra</a></li>
                                <li><a href="/vrindavan-yatra" class="hover:text-orange-500">Vrindavan Yatra</a></li>
                                <li><a href="/ayodhya-yatra" class="hover:text-orange-500">Ayodhya Ram Mandir</a></li>
                                <li><a href="/live-darshan" class="hover:text-orange-500">Live Darshan</a></li>
                            </ul>
                        </div>

                        <div class="lg:pl-12">
                            <h4 class="font-display text-xl font-semibold mb-6">Our Services</h4>
                            <ul class="space-y-3 text-sm text-white/70">
                                <li><a href="/temples" class="hover:text-orange-500">Temple Darshan</a></li>
                                <li><a href="/puja" class="hover:text-orange-500">Puja Services</a></li>
                                <li><a href="/chadhava" class="hover:text-orange-500">Chadhava Seva</a></li>
                                <li><a href="/prasadam" class="hover:text-orange-500">Prasadam Seva</a></li>
                                <li><a href="/astro-naman" class="hover:text-orange-500">Astro Services</a></li>
                            </ul>
                        </div>
                    </div>

                    <div class="border-t border-white/10 mt-12 pt-8 text-center text-xs text-white/50">
                        <p>Naman Darshan — Dedicated Temple Darshan & Pilgrimage Assistance</p>
                        <p class="mt-2">Disclaimer: Naman Darshan is an independent facilitator and does NOT provide direct VIP Darshan from temple boards.</p>
                    </div>
                </div>
            </footer>
        </div>
    </div>
    <script type="module" crossorigin src="/assets/index.js"></script>
</body>
</html>`;

            return new Response(html, {
                status: 200,
                headers: {
                    'Content-Type': 'text/html; charset=utf-8',
                    'Cache-Control': 's-maxage=86400, stale-while-revalidate'
                }
            });
        } catch (e) {
            console.error(`SSR error for ${config.slug}:`, e);
        }
    }

    // Check if request is from a bot
    const userAgent = request.headers.get('user-agent') || '';
    const isBot = /googlebot|bingbot|yandexbot|duckduckbot|slurp|baiduspider|twitterbot|facebookexternalhit|linkedinbot|embedly|quora link preview|showyoubot|outbrain|pinterest\/0\.|pinterestbot|slackbot|vkShare|W3C_Validator|whatsapp/i.test(userAgent);

    if (isBot) {
        // Static Routes Map for root listing pages
        const staticSeoMap: Record<string, any> = {
            '/darshan': {
                title: 'Book VIP Temple Darshan Passes & Tours | Naman Darshan',
                description: 'Explore our exclusive VIP darshan packages for major temples across India. Fast-track entry, guided tours, and premium spiritual experiences.',
                h1: 'VIP Temple Darshan Packages',
                content: '<h2>Our Premium Darshan Services</h2><p>Discover our comprehensive VIP temple darshan services, offering priority access, guided assistance, and seamless spiritual journeys across India\'s most revered pilgrimage sites.</p>'
            },
            '/temples': {
                title: 'Explore Major Hindu Temples in India | Naman Darshan',
                description: 'Discover the history, timings, and significance of India\'s most revered Hindu temples. Plan your pilgrimage with Naman Darshan.',
                h1: 'Discover Sacred Temples of India',
                content: '<h2>Explore Top Pilgrimage Destinations</h2><p>Explore an extensive directory of sacred Hindu temples across India. Learn about temple history, architecture, opening timings, and spiritual significance before your visit.</p>'
            },
            '/puja': {
                title: 'Online Puja Booking & Pandit Services | Naman Darshan',
                description: 'Book authentic online pujas, yagnas, and rituals performed by expert pandits at holy sites across India. Live streaming available.',
                h1: 'Book Authentic Online Pujas',
                content: '<h2>Professional Pandit Services</h2><p>Perform sacred Hindu rituals, pujas, and yagnas remotely with our verified pandits. Receive divine blessings and recorded videos of your personalized online puja ceremonies.</p>'
            },
            '/aaj-ki-tithi': {
                title: 'Naman Calendar — Hindu Panchang Today',
                description: 'Your daily Hindu Panchang with Tithi, Nakshatra, Yoga, Karana, Sunrise/Sunset, Rahu Kalam, Shubh Muhurat and upcoming festivals.',
                h1: 'Hindu Panchang Today',
                content: "<h2>Today's Panchang & Auspicious Timings</h2><p>Check the daily Hindu Panchang including Tithi, Nakshatra, Shubh Muhurat, Rahu Kalam, and daily astrology predictions to plan your spiritual activities.</p>"
            },
            '/blog/krishna-janmashtami-2026-date-puja-rituals': {
                title: 'Krishna Janmashtami 2026: Date, Puja Vidhi, Significance, Rituals',
                description: 'Celebrate Krishna Janmashtami 2026 with our complete guide. Find dates, Nishita puja muhurat, fasting rules, Dahi Handi rituals, and Krishna birth stories.',
                h1: 'Krishna Janmashtami 2026 – Date, Puja Vidhi, Significance, Rituals',
                content: "<h2>Krishna Janmashtami 2026 Guide</h2><p>Krishna Janmashtami is one of the most widely celebrated and spiritually significant festivals in Hinduism. The festival commemorates the birth anniversary of Lord Krishna, who is revered as the eighth incarnation of Lord Vishnu. Janmashtami is known by several names in different regions of India, including Krishnashtami, Gokulashtami, and Dahi Handi. Regardless of the name, the essence of the celebration remains the same—honoring the divine birth of Lord Krishna and remembering his teachings of love, righteousness, and devotion.</p>"
            }
        };

        let seoData = null;

        // Check if it's an exact match for a static listing route
        if (staticSeoMap[path]) {
            seoData = {
                title: staticSeoMap[path].title,
                description: staticSeoMap[path].description,
                h1: staticSeoMap[path].h1,
                content: staticSeoMap[path].content
            };
        } else {
            // Dynamic Routes Handling
            let apiUrl = null;
            let type = null;

            if (path.startsWith('/darshan/') && path.split('/').length > 2) {
                const slug = path.split('/')[2];
                if (slug) {
                    apiUrl = `https://api.namandarshan.com/api/darshan/${slug}`;
                    type = 'darshan';
                }
            } else if (path.startsWith('/temples/') && path.split('/').length > 2) {
                const slug = path.split('/')[2];
                if (slug) {
                    apiUrl = `https://api.namandarshan.com/api/temples/${slug}`;
                    type = 'temple';
                }
            } else if (path.startsWith('/puja/') && path.split('/').length > 2) {
                const slug = path.split('/')[2];
                if (slug) {
                    apiUrl = `https://api.namandarshan.com/api/pujas/${slug}`;
                    type = 'puja';
                }
            }

            if (apiUrl) {
                try {
                    const apiRes = await fetch(apiUrl);
                    if (apiRes.ok) {
                        let data = await apiRes.json();
                        if (data && data.data && !data.name && !data.title) {
                            data = data.data;
                        }

                        if (data && (data.name || data.title)) {
                            const title = data.seoTitle || data.name || data.title || "Naman Darshan";
                            const description = data.seoDescription || data.description || "Book your divine experience.";

                            let structuredDataHtml = '';
                            if (data.structuredData) {
                                const sd = typeof data.structuredData === 'string' ? data.structuredData : JSON.stringify(data.structuredData);
                                if (!sd.includes('<script')) {
                                    structuredDataHtml = `<script type="application/ld+json">${sd}</script>`;
                                } else {
                                    structuredDataHtml = sd;
                                }
                            }

                            seoData = {
                                title,
                                description,
                                h1: title,
                                content: `
                  <p>${description}</p>
                  ${data.historyArchitectureDesc ? `<p>${data.historyArchitectureDesc}</p>` : ''}
                  ${data.services?.description ? `<p>${data.services.description}</p>` : ''}
                `,
                                image: data.image || "https://namandarshan.com/assets/logo.png",
                                keywords: data.seoKeywords || "temple, darshan, puja",
                                structuredDataHtml
                            };
                        }
                    }
                } catch (e) {
                    console.error("Bot API fetch failed:", e);
                }
            }
        }

        // Render HTML if seoData was populated
        if (seoData) {
            const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${seoData.title}</title>
    <meta name="description" content="${seoData.description}" />
    <meta name="keywords" content="${seoData.keywords || 'naman darshan, temple, puja'}" />
    <meta property="og:title" content="${seoData.title}" />
    <meta property="og:description" content="${seoData.description}" />
    <meta property="og:image" content="${seoData.image || 'https://namandarshan.com/assets/logo.png'}" />
    <meta property="twitter:card" content="summary_large_image" />
    <link rel="canonical" href="${canonicalUrl}" />
    ${seoData.structuredDataHtml || ''}
</head>
<body>
    <div id="root">
        <div class="seo-ssr-content">
            <h1>${seoData.h1}</h1>
            ${seoData.content}
            <div class="legal-disclaimer">
                <p>Disclaimer: Naman Darshan is an independent facilitator and does NOT provide direct VIP Darshan from temple boards. We organize travel, guided assistance, and related services for devotees.</p>
            </div>
            <nav class="internal-links">
                <a href="/">Home</a>
                <a href="/darshan">VIP Darshan</a>
                <a href="/temples">Temples</a>
                <a href="/puja">Online Puja</a>
            </nav>
        </div>
    </div>
</body>
</html>`;
            return new Response(html, {
                status: 200,
                headers: {
                    'Content-Type': 'text/html; charset=utf-8',
                    'Cache-Control': 's-maxage=86400, stale-while-revalidate'
                }
            });
        }
    }

    // Use next() from @vercel/edge to forward the request and modify response headers
    const response = next();

    // Inject the Link header for server-side canonicalization
    response.headers.set('Link', `<${canonicalUrl}>; rel="canonical"`);

    return response;
}
