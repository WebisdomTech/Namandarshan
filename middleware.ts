import { next } from '@vercel/edge';
import { matchSsrRoute } from './ssr/registry.js';
import { renderDocument } from './ssr/shell.js';
import { SSR_CACHE_HEADERS } from './ssr/data.js';
import { ssrDarshans } from './ssr/data/darshanFallbacks.js';
import { DARSHAN_REDIRECTS } from './ssr/data/darshanRedirects.js';
import { DARSHAN_ASSISTANCE_REDIRECTS } from './ssr/data/darshanAssistanceRedirects.js';
import { LEGACY_404_REDIRECTS } from './ssr/data/legacyRedirects.js';
import VALID_ROUTES from './ssr/data/validRoutes.json' with { type: 'json' };
import { getBaseTempleName, getDarshanSeoDescription, getDarshanSeoTitle } from './ssr/slug.js';
import { isApprovedRobotsRoute } from './ssr/robots.js';
import {
    canonicalUrlFor,
    isNumericIdPath,
    stripTrailingSlash,
    trimSegmentDashes,
} from './ssr/path.js';

// Param-free React Router paths (from scripts/generate-routes.js). A static page such as
// /blog/omkareshwar-jyotirlinga sits under an SSR `/:slug` prefix but has no CMS record, so
// an SSR "not found" must fall through to the SPA instead of returning a hard 404.
const STATIC_SPA_PATHS = new Set(
    (VALID_ROUTES as string[])
        .filter(r => r.startsWith('^') && r.endsWith('$') && /^[A-Za-z0-9_/-]*$/.test(r.slice(1, -1)))
        .map(r => r.slice(1, -1))
);

export const config = {
    // Use a simple catch-all matcher that path-to-regexp won't choke on.
    // We'll filter out API and static assets inside the function body instead.
    matcher: [
        '/:path*'
    ],
};

export default async function middleware(request: Request) {
    const url = new URL(request.url);

    // Redirect www to non-www
    if (url.hostname === 'www.namandarshan.com') {
        url.hostname = 'namandarshan.com';
        return Response.redirect(url.toString(), 301);
    }

    let path = url.pathname;

    // Filter out internal routes, API, and static assets with extensions manually
    if (path.startsWith('/api/') || path.startsWith('/_vercel/') || path.startsWith('/assets/') || /\.[a-zA-Z0-9]+$/.test(path)) {
        return next();
    }

    // Trim stray hyphens at the edges of each path segment. Hyphens *inside* a
    // segment are part of the slug and must survive — see ssr/path.ts.
    path = trimSegmentDashes(path);

    // Clean trailing slash for all paths except root '/'
    path = stripTrailingSlash(path);

    // Edge redirects for legacy numeric paths & hub aliases
    if (path === '/blogs') {
        return Response.redirect('https://namandarshan.com/blog', 301);
    }
    if (path === '/pujas') {
        return Response.redirect('https://namandarshan.com/puja', 301);
    }
    if (path === '/puja/36') {
        return Response.redirect('https://namandarshan.com/puja/shikharji-moksha-kalyanak-puja-online', 301);
    }
    if (path === '/chadhava/36') {
        return Response.redirect('https://namandarshan.com/chadhava/Maha-Swarnakarshana-Bhairavar-Homam-&-Dhanakarshana-Puja', 301);
    }
    if (path === '/prasadam/73') {
        return Response.redirect('https://namandarshan.com/prasadam/shree-ji-mahaprabhu-prasad-from-dwarkadhish-temple', 301);
    }
    if (path === '/temple') {
        return Response.redirect('https://namandarshan.com/temples', 301);
    }

    // Exact permanent 301 redirects for legacy URLs
    const EXACT_301_REDIRECTS: Record<string, string> = {
        '/temple/sri-venkateswara-swami-temple': '/temples/sri-venkateswara-swami-temple',
        '/temple/laxminarayan-temple-birla-mandir-temple': '/temples/laxminarayan-temple-birla-mandir-temple',
        '/temple/shree-somnath-jyotirling-temple': '/temples/shree-somnath-jyotirling-temple',
        '/temple/ram-janmabhoomi-temple': '/temples/ram-janmabhoomi-temple',
        '/temple/sri-potuluri-veera-brahmendra-swamy-matam-vipdarshan': '/darshan/sri-potuluri-veera-brahmendra-swamy-matam-vipdarshan',
        '/prasadam/jagannath-puri-khaja-prasadam': '/prasadam/jagannath-puri-khaja-temple',
        '/darshan/golden-temple-vipdarshan': '/darshan/golden-temple-amritsar-vipdarshan',
        '/darshan/besakih-great-temple-the-mother-temple-of-bali-temple': '/darshan/besakih-great-temple-vipdarshan',
        '/prasadam/ram-mandir-ayodhya': '/prasadam/ram-mandir-prasad-prasadam',
        '/prasadam/sri-peddamma-thalli-prasad-prasadam': '/prasadam/sri-peddamma-thalli-prasad--prasadam',
        '/darshan/jagannath-temple-vipdarshan/': '/darshan/jagannath-puri-temple-darshan-vipdarshan',
        '/darshan/jagannath-temple-vipdarshan': '/darshan/jagannath-puri-temple-darshan-vipdarshan',
        '/darshan/jagannath-temple-darshan-vipdarshan': '/darshan/jagannath-puri-temple-darshan-vipdarshan',
        '/darshan/meenakshi-amman-vipdarshan': '/darshan/meenakshi-amman-darshan-vipdarshan',
        '/darshan/somnath-darshan': '/darshan/somnath-jyotirlinga-darshan-vipdarshan',
        // 1. (removed) Goa Gajah: the "typo" slug is the live API record and sitemap URL
        // 2. Badrinath Temple VIP
        '/darshan/badrinath-temple-vipdarshan': '/darshan/badrinath-temple-darshan-vipdarshan',
        // 3. Mahapuja at Bhimashankar (trailing slash & slashless)
        '/mahapuja-at-bhimashankar/': '/puja',
        '/mahapuja-at-bhimashankar': '/puja',
        // 4. Sri Amaralingeswara Swamy Maha Rudrabhishekam
        '/chadhava/sri-amaralingeswara-swamy-maha-rudrabhishekam-vip-darshan-seva-chadhava': '/chadhava/sri-amaralingeswara-swamy-maha-rudrabhishekam--vip-darshan-seva-chadhava',
        // 5. Sai Baba Blog (trailing slash & slashless)
        '/sai_baba_blog/': '/blog/shirdi-sai-baba-11-vachan-promises-meaning',
        '/sai_baba_blog': '/blog/shirdi-sai-baba-11-vachan-promises-meaning',
        // 6. Jagannath Temple Darshan
        '/darshan/jagannath-temple-darshan': '/darshan/jagannath-puri-temple-darshan-vipdarshan',
        // 8. Ranakpur Jain Temple Rajasthan
        '/temples/ranakpur-jain-temple-rajasthan': '/temples/ranakpur-jain-temple',
        // 9 & 11. Belur Math (trailing slash & slashless)
        '/travel-category/belur-math/': '/temples/belur-math-temple',
        '/travel-category/belur-math': '/temples/belur-math-temple',
        // 10. Vaishno Devi Temple
        '/travel/vaishno-devi-temple': '/temples/vaishno-devi-temple',
        // 12. Retired Dwarkadhish assistance page (mirrors vercel.json so it redirects in 1 hop)
        '/darshan/dwarkadhish-darshan-assistance': '/darshan/dwarkadhish-darshan-vipdarshan',
        // Jhandewalan Temple
        '/temples/jhandewalan': '/temples/jhandewalan-temple',
    };

    const target301 = EXACT_301_REDIRECTS[url.pathname] || EXACT_301_REDIRECTS[path] || LEGACY_404_REDIRECTS[path];
    if (target301) {
        const dest = new URL(`https://namandarshan.com${target301}`);
        dest.search = url.search;
        return Response.redirect(dest.toString(), 301);
    }

    if (path.startsWith('/darshan/')) {
        const targetVip = DARSHAN_REDIRECTS[path] || DARSHAN_ASSISTANCE_REDIRECTS[path];
        if (targetVip) {
            const dest = new URL(`https://namandarshan.com${targetVip}`);
            dest.search = url.search;
            return Response.redirect(dest.toString(), 301);
        }
    }

    // Omit canonical for numeric ID legacy slugs (e.g. /temples/50)
    if (isNumericIdPath(path)) {
        return next();
    }

    // Enforce slashless canonical URLs for public GET/HEAD requests
    if ((request.method === 'GET' || request.method === 'HEAD') && url.pathname !== '/' && url.pathname.endsWith('/')) {
        url.pathname = path;
        return Response.redirect(url.toString(), 301);
    }

    // Construct the absolute canonical URL using HTTPS
    const canonicalUrl = canonicalUrlFor(path);


    // Server-rendered sections (temples / darshan / puja / yatra / prasadam / chadhava).
    // The registry owns route matching and rendering; anything it does not match falls
    // through to the SPA response below, so unrelated routes are unaffected.
    const ssrRoute = matchSsrRoute(path);
    if (ssrRoute) {
        try {
            const result = await ssrRoute.render(path, url.search, canonicalUrl);
            if (result && !('status' in result)) {
                if (isApprovedRobotsRoute(path)) {
                    result.head.robots = 'index, follow';
                    const headers = {
                        ...SSR_CACHE_HEADERS,
                        'X-Robots-Tag': 'index, follow',
                    };
                    return new Response(renderDocument(result as any), { status: 200, headers });
                }
                return new Response(renderDocument(result as any), { status: 200, headers: SSR_CACHE_HEADERS });
            } else if (result && 'status' in result && result.status === 404 && !STATIC_SPA_PATHS.has(path)) {
                // If the SSR renderer explicitly returns a 404 status, the dynamic route
                // was confirmed not found by the API. We must return a strict 404.
                try {
                    const fallbackResponse = await fetch(new URL('/404.html', request.url));
                    if (fallbackResponse.ok) {
                        const fallbackHtml = await fallbackResponse.text();
                        return new Response(fallbackHtml, {
                            status: 404,
                            headers: { 'Content-Type': 'text/html; charset=utf-8' }
                        });
                    }
                } catch (e) {
                    console.error("Failed to fetch 404.html for SSR 404", e);
                }
                return new Response("404 Not Found", { status: 404, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
            }
            // If result is null (API failure / timeout), we fall through to next() which hits the SPA rewrite.
        } catch (e) {
            console.error(`SSR error for ${path}:`, e);
            // On error, let it fall through to SPA for client-side handling
        }
    }

    if (ssrDarshans[path]) {
        const config = ssrDarshans[path];
        try {
            let data: any = null;
            try {
                const apiRes = await fetch(`https://api.namandarshan.com/v1/public/darshan-services/${config.slug}`, { headers: { 'Accept': 'application/json' } });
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

            const isApprovedFallback = isApprovedRobotsRoute(path);

            const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <title>${safeTitle}</title>
    <meta name="description" content="${safeDescription}" />
    <meta name="keywords" content="${data.seoKeywords || `${darshanName.toLowerCase()}, temple timings`}" />${isApprovedFallback ? `
    <meta data-rh="true" name="robots" content="index, follow" />` : ''}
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
                                Experience divine ease with Guided Darshan Assistance from Namandarshan. A knowledgeable Pandit Ji will accompany you, guide you through the temple, and share insights about the temple's history and significance, prioritizing tranquility and reverence.
                            </p>
                            <div class="flex gap-4">
                                <a href="https://www.facebook.com/people/Naman-Darshan/61562897897801/" target="_blank" rel="noopener noreferrer" class="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-orange-500 transition-colors">Facebook</a>
                                <a href="https://www.instagram.com/namandarshanofficial/" target="_blank" rel="noopener noreferrer" class="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-orange-500 transition-colors">Instagram</a>
                                <a href="https://www.youtube.com/@Naman.Darshan" target="_blank" rel="noopener noreferrer" class="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-orange-500 transition-colors">YouTube</a>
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
                        <p>Namandarshan — Dedicated Temple Darshan & Pilgrimage Assistance</p>
                        <p class="mt-2">Disclaimer: Namandarshan is an independent facilitator and does NOT provide direct VIP Darshan from temple boards.</p>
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
                    'Cache-Control': 's-maxage=86400, stale-while-revalidate',
                    ...(isApprovedFallback ? { 'X-Robots-Tag': 'index, follow' } : {}),
                }
            });
        } catch (e) {
            console.error(`SSR error for ${config.slug}:`, e);
        }
    }


    // Use next() from @vercel/edge to forward the request and let Vercel's native routing handle it
    // Explicit rewrites in vercel.json will handle valid routes, and 404.html will natively handle invalid ones.
    const response = next();

    // Inject the Link header for server-side canonicalization
    response.headers.set('Link', `<${canonicalUrl}>; rel="canonical"`);

    return response;
}
