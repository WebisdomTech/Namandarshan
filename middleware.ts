import { next } from '@vercel/edge';

// A Set of legacy URLs that must return 410 Gone strictly.
// Paths are stored without trailing slashes for easier matching.
const goneUrls = new Set([
  "/travel/shree-somnath-jyotirling-temple",
  "/travel-category/platinum-yatra-package",
  "/elementor-hf/kashi-vishwanath-temple",
  "/travel/shree-kashi-vishwanath-darshan-tour",
  "/yatra/ashrams/ram-mandir",
  "/travel/sabarimala-sastha-temple",
  "/darshan/mahakaleshwar-jyotirlinga",
  "/yatra/dharamshalas/kedarnath",
  "/contact",
  "/the-golden-temple",
  "/pages",
  "/find-2",
  "/elementor-hf/home1",
  "/travel-category/baidyanath-temple/feed",
  "/travel-category/guruvayur-temple/feed",
  "/travel-category/udupi-sri-krishna-matha",
  "/yatra/dharamshalas/tirupati-balaji",
  "/travel/kamakhyay-temple",
  "/tour/shodashopachar-puja-kedarnath",
  "/kashi-vishwanath-temple",
  "/travel/airavatesvara-temple",
  "/shodashopachar-puja-kedarnath",
  "/kedarnath-temple",
  "/travel-category/kalighat-kali-temple",
  "/travel/neelkanth-mahadev-temple",
  "/travel-category/adiyogi-shiva-temple",
  "/travel/guruvayur-temple-guruvayur-kerala",
  "/the-kamakhya-temple-3",
  "/tour/trimbakeshwar-jyotirlinga",
  "/shree-somnath-jyotirling-temple",
  "/wp-includes/js/tinymce",
  "/dakshineswar-kali-temple",
  "/chamundeshwari-temple",
  "/birla-mandir",
  "/wp-json/elementskit/v1",
  "/wp-admin/admin-ajax.php",
  "/meenakshi-temple",
  "/baidyanath-temple",
  "/belur-math-howrah",
  "/trinetra_ganesh_temple",
  "/live-darshan-jagannath",
  "/travel-category/iskcon-mayapur",
  "/penchalakona-lakshmi-narasimha-swamy-temple-prasadam",
  "/ttbm_guide/shamim",
  "/kanipakam-varasiddhi-vinayaka-swamy-temple-puja",
  "/uttarakhand-prasadam",
  "/neelkanth-mahadev-prasadam-online",
  "/travel-category/chamundeshwari-temple",
  "/puja/%20/linga-bhairavi-devi-abhishekam-puja",
  "/travel/ramanathaswamy-temple",
  "/travel/meenakshi-temple",
  "/malyadri-lakshmi-narasimha-swamy-temple-prasadam",
  "/pandit-in-haridwar",
  "/ram-bhakti-utsav-at-ram-mandir-ayodhya-winter-darshan",
  "/linga-bhairavi-temple-coimbatore-darshan",
  "/travel/adiyogi-shiva-temple",
  "/search/%7Bsearch_term_string%7D/feed/rss2",
  "/kashi%20darshan",
  "/temples/vaishno-devi-temple/-",
  "/tirupati-balaji-temple-devotional-darshan-experience-winter-season",
  "/travel/jagannath-yatra-packages",
  "/chandi-devi-temple-vip-darshan-haridwar",
  "/Effortless",
  "/kanipakam-varasiddhi-vinayaka-swamy-temple-prasadam",
  "/malyadri-lakshmi-narasimha-swamy-temple-puja",
  "/bhitargaon-temple-vip-darshan-kanpur",
  "/uttarakhand-temple",
  "/add-ons",
  "/vaishno-devi-temple/-",
  "/5-lingaraj-temple-bhubaneswar-odisha",
  "/uttar-pradesh-temple",
  "/orchid-grid-2",
  "/lotus-grid-2",
  "/my-trips-login",
  "/blog/barsana-lathmar-holi-guide",
  "/badrinath-temple-darshan-2026-timings-vip-pass",
  "/search",
  "/travel-organizer/jagannath-yatra-packages",
  "/travel/sai-baba-mandir",
  "/ttbm_places/alexanderplatz-alexa",
  "/ttbm_places/rotes-rathaus-neptune-fountain",
  "/travel-category/thillai-nataraja-temple",
  "/our-accommodations",
  "/ttbm_guide/sumon",
  "/travel/jagannath-temple",
  "/travel/virupaksha-temple-hampi-karnataka",
  "/mahakal_blog",
  "/category/news1",
  "/pandit-in-trimbakeshwar",
  "/mata-vaishno-devi-2",
  "/travel/lingaraj-temple",
  "/travel/naina-devi-temple",
  "/ranganathaswamy-temple",
  "/iskon-mayapur",
  "/travel/badrinath-temple",
  "/trimbakeshwar-jyotirlinga-nashik-maharashtra",
  "/uttarakhand-temples",
  "/neelkanth-mahadev-temple-vip-darshan-rishikesh",
  "/travel/virupaksha-temple",
  "/travel-category/guruvayur-temple",
  "/travel/kedarnath-yatra-package",
  "/crm-login",
  "/travel/swaminarayan-akshardham-mandir",
  "/travel-category/lingaraj-temple",
  "/puja-booking-online",
  "/travel/pandit-mayur-ratnakar-kodilkar",
  "/pandit-in-omkareshwar",
  "/kashi-darshan",
  "/travel-category/airavatesvara-temple",
  "/travel-category/parasnath-digambar-jain-temple/feed",
  "/travel-category/vindhyachal-temple",
  "/category/uncategorized",
  "/travel-category/sri-venkateswara-swami-temple",
  "/news-and-events",
  "/travel/birla-mandir",
  "/pages-2",
  "/ttbm_tour_tag/bhimashankar-rudrabhishek-puja",
  "/travel/shirdi-yatra-packages",
  "/pandit-in-ujjain",
  "/elementor-hf/home1-2",
  "/ttbm_places/brandenburger-tor",
  "/crm-logout",
  "/penchalakona-lakshmi-narasimha-swamy-temple-darshan",
  "/book-panditji",
  "/travel-category/dakshineswar-kali-temple",
  "/pandit-in-deoghar",
  "/travel/ayodhya-yatra-packages",
  "/travel-category/palani-murugan-temple",
  "/travel-category/ramanathaswamy-temple",
  "/live-darshan-badrinath",
  "/travel/kanyakumari-amman-temple",
  "/travel-category/trimbakeshwar-jyotirlinga",
  "/wp-content/plugins/*",
  "/malyadri-lakshmi-narasimha-swamy-temple-darshan",
  "/kanipakam-varasiddhi-vinayaka-swamy-temple-darshan",
  "/travel/padmanabhaswamy-temple",
  "/blog/golden-temple-yatra/feed",
  "/travel/mehandipur-balaji-temple",
  "/travel-category/varadharaja-perumal-temple",
  "/2024/02/14/golden-temple-yatra",
  "/blog/golden-temple-yatra",
  "/erp-subscription",
  "/ayodhya",
  "/tour/kedarnath-yatra-package",
  "/yatra_testing",
  "/travel-category/baidyanath-temple",
  "/tour",
  "/tour/yamunotri-temple",
  "/tour/kedarnath-temple",
  "/testing",
  "/travel/banke-bihari-temple",
  "/travel-category/parasnath-digambar-jain-temple",
  "/travel/tara-temple-tarapith",
  "/crm-dashboard",
  "/travel/yamunotri-temple",
  "/travel/belur-math",
  "/travel-category/kanyakumari-bhagavathy-amman",
  "/puja-booking",
  "/tour/ayodhya-yatra-packages",
  "/kashi-vishwanath-temple-varanasi",
  "/tour/sri-venkateswara-swami-temple",
  "/pandit-in-rameswaram",
  "/package/ayodhya-yatra",
  "/blog/dauji-huranga-baldeo-guide",
  "/blog/phalen-gaon-fire-holi-guide",
  "/blog/chhadimar-holi-gokul-guide",
  "/travel/kedarnath-platinum-yatra-package",
  "/register",
  "/admin-panel",
  "/mahakaleshwar-temple-ujjain-shiva-bhakti-agni-rituals-winter-darshan",
  "/your-booking-detail",
  "/travel/laxminarayan-temple-birla-mandir",
  "/travel-category/kashi-vishwanath-temple/feed",
  "/jagannath_blog",
  "/travel/dakshineswar-kali-temple",
  "/travel-organizer/vrindavan-yatra-package",
  "/travel-category/mehandipur-balaji-temple",
  "/travel/chardham-yatra-packages",
  "/travel-category/meenakshi-temple",
  "/tour/the-golden-temple",
  "/pandit-in-varanasi",
  "/travel/baidyanath-temple",
  "/travel-category/jagannath-temple",
  "/packages-2",
  "/travel/thillai-nataraja-temple-chidambaram-tamil-nadu",
  "/live-darshan-golden",
  "/travel/udupi-sri-krishna",
  "/pandit-in-nashik",
  "/pandit-in-rishikesh",
  "/blog/padmanabhaswamy-temple-yatra",
  "/travel/trimbakeshwar-jyotirlinga",
  "/pandit-in-yamunotri",
  "/ttbm_places/gendarmenmarkt-taubenstr",
  "/travel-organizer/jagannath-yatra-packages/feed",
  "/elementor-hf/home-duplicate-147",
  "/puja_",
  "/travel-category/iskcon-mayapur/feed",
  "/blog/mysteries-of-jagannath-puri",
  "/travel-category/platinum-yatra-package/feed",
  "/travel-category/varadharaja-perumal-temple/feed",
  "/travel/siddhivinayak-temple",
  "/travel-category/udupi-sri-krishna-matha/feed",
  "/travel/kalighat-kali-temple",
  "/wp-admin/admin.php",
  "/travel-category/mahakaleshwar-jyotirlinga/feed",
  "/tour/varadharaja-perumal",
  "/tour/vaishno-devi-temple",
  "/tour/chardham-yatra-packages",
  "/travel-category/chamundeshwari-temple/feed",
  "/product/68e36caf94276/feed",
  "/travel-category/swaminarayan-akshardham-mandir/feed"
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

  // Dedicated SSR Migration for Mahanandi, Dwarkadhish, and Somnath Darshan pages
  const ssrDarshans: Record<string, { slug: string; defaultData: any }> = {
    '/darshan/mahanandi-temple-vipdarshan': {
      slug: 'mahanandi-temple-vipdarshan',
      defaultData: {
        id: 39,
        name: "Mahanandi Temple",
        slug: "mahanandi-temple-vipdarshan",
        location: "Nallamala Hills, Andhra Pradesh",
        description: "Mahanandi Temple is one of the most revered Lord Shiva temples in Andhra Pradesh, located amidst the scenic Nallamala Hills near Nandyal. Dating back to the 7th century, the temple is famous for its self-manifested (Swayambhu) Shiva Lingam and the crystal-clear perennial spring that fills its sacred temple tank throughout the year. As the principal shrine among the Nava Nandis, it attracts thousands of devotees seeking blessings, spiritual peace, and a holy dip in its sacred waters. The temple is generally open from 5:30 AM to 9:30 PM (with a brief afternoon break on some days). Namandarshan does not provide VIP Darshan. Instead, we assist devotees with guided Darshan support and complete visit coordination to help ensure an organized, hassle-free, and spiritually fulfilling pilgrimage experience in accordance with temple guidelines.",
        seoTitle: "Mahanandi Temple Darshan Assistance | Sacred Nandi & Springs Guide",
        seoDescription: "Get guided Mahanandi Temple Darshan with temple timings, pilgrimage planning and visit support. Namandarshan does not provide VIP Darshan.",
        seoKeywords: "mahanandi temple darshan, mahanandi temple timings, nandyal shiva temple, swayambhu lingam, rudra kunda springs",
        historyArchitectureDesc: "Dating back to the 7th century, the temple is famous for its self-manifested (Swayambhu) Shiva Lingam and the crystal-clear perennial spring that fills its sacred temple tank throughout the year.",
        image: "/assets/hero-aarti.jpg",
        deity: "Lord Shiva (Swayambhu Lingam)",
        state: "Andhra Pradesh",
        keyFeature: "Sacred Perennial Water Springs (Rudra Kunda)"
      }
    },
    '/darshan/dwarkadhish-darshan-vipdarshan': {
      slug: 'dwarkadhish-darshan-vipdarshan',
      defaultData: {
        id: 8,
        name: "Dwarkadhish Darshan",
        slug: "dwarkadhish-darshan-vipdarshan",
        location: "Dwarka city, Devbhumi Dwarka district, Gujarat",
        description: "Plan your Dwarkadhish Temple visit with trusted darshan guidance, temple timings, local support, and a smooth spiritual experience.",
        seoTitle: "Dwarkadhish Darshan",
        seoDescription: "Plan your Dwarkadhish Temple visit with trusted darshan guidance, temple timings, local support, and a smooth spiritual experience.",
        seoKeywords: "dwarkadhish darshan, dwarka temple timings, jagat mandir, lord krishna dwarka, gujarat pilgrimage",
        historyArchitectureDesc: "Dating back over 2,200 years, the five-story Jagat Mandir is constructed of limestone and sand, featuring exquisite carvings and a sacred flag (Dhwaja) changed five times daily.",
        image: "/assets/vrindavan.jpg",
        deity: "Lord Krishna (Dwarkadhish)",
        state: "Gujarat",
        keyFeature: "Jagat Mandir Architecture & Dhwaja Arohan"
      }
    },
    '/darshan/somnath-jyotirlinga-darshan-vipdarshan': {
      slug: 'somnath-jyotirlinga-darshan-vipdarshan',
      defaultData: {
        id: 14,
        name: "Somnath Temple",
        slug: "somnath-jyotirlinga-darshan-vipdarshan",
        location: "Prabhas Patan, Veraval, Gujarat",
        description: "Somnath Temple Darshan offers devotees the opportunity to seek the blessings of Lord Shiva at the first of the twelve sacred Aadi Jyotirlingas of India, located on the Arabian Sea coast in Prabhas Patan, Gujarat. Known as 'The Shrine Eternal', the temple stands as a symbol of resilience and faith. Namandarshan provides guided visit coordination, temple timings guidance, and pilgrimage support.",
        seoTitle: "Somnath Jyotirlinga Temple Darshan Assistance",
        seoDescription: "Get guided Somnath Temple Darshan support with visit planning, temple guidance, and local coordination. Namandarshan does not provide VIP Darshan.",
        seoKeywords: "somnath temple darshan, somnath jyotirlinga timings, prabhas patan shiva temple, aadi jyotirlinga, gujarat pilgrimage",
        historyArchitectureDesc: "Rebuilt in the Chalukya (Kailash Mahameru Prasad) architectural style, the temple stands right on the shore of the Arabian Sea and features the famous Baan Stambh (Arrow Pillar).",
        image: "/assets/hero-aarti.jpg",
        deity: "Lord Shiva (First Aadi Jyotirlinga)",
        state: "Gujarat",
        keyFeature: "Sacred Aadi Jyotirlinga & Arabian Sea Shore"
      }
    }
  };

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

      const safeTitle = (data.seoTitle || `${data.name} Darshan Assistance | Guide`).replace(/"/g, '&quot;').replace(/\n/g, ' ');
      const safeDescription = (data.seoDescription || data.description || `Book your divine ${data.name} darshan experience.`).replace(/"/g, '&quot;').replace(/\n/g, ' ');
      const h1 = data.name || config.defaultData.name;
      const deity = config.defaultData.deity || "Lord Shiva / Sacred Deity";
      const state = config.defaultData.state || "India";
      const keyFeature = config.defaultData.keyFeature || "Sacred Temple Shrine";

      let structuredDataHtml = '';
      if (data.structuredData) {
        const sd = typeof data.structuredData === 'string' ? data.structuredData : JSON.stringify(data.structuredData);
        if (!sd.includes('<script')) {
          structuredDataHtml = `<script type="application/ld+json">${sd}</script>`;
        } else {
          structuredDataHtml = sd;
        }
      }

      const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <title>${safeTitle}</title>
    <meta name="description" content="${safeDescription}" />
    <meta name="keywords" content="${data.seoKeywords || `${data.name.toLowerCase()} darshan, temple timings`}" />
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
        <div class="ssr-page-content bg-slate-50 min-h-screen">
            <header class="bg-amber-700 text-white p-6 shadow-md">
                <div class="max-w-6xl mx-auto">
                    <nav class="text-xs text-amber-200 mb-2">
                        <a href="/" class="hover:underline">Home</a> &gt; 
                        <a href="/darshan" class="hover:underline">VIP Darshan</a> &gt; 
                        <span>${h1}</span>
                    </nav>
                    <h1 class="text-3xl font-bold font-serif mb-2">${h1}</h1>
                    <p class="text-amber-100 text-sm font-medium">Location: ${data.location || config.defaultData.location}</p>
                </div>
            </header>
            
            <main class="max-w-6xl mx-auto p-6 grid grid-cols-1 md:grid-cols-3 gap-8 my-6">
                <div class="md:col-span-2 space-y-6">
                    <section class="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                        <h2 class="text-xl font-bold text-slate-800 mb-3 border-b pb-2">About ${h1}</h2>
                        <div class="text-slate-600 leading-relaxed space-y-4">
                            <p>${data.description || config.defaultData.description}</p>
                            ${data.historyArchitectureDesc ? `<p>${data.historyArchitectureDesc}</p>` : ''}
                        </div>
                    </section>

                    <section class="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                        <h2 class="text-xl font-bold text-slate-800 mb-3 border-b pb-2">Temple Timings & Schedule</h2>
                        <p class="text-slate-600 mb-2">General Temple Timings: 5:30 AM to 9:30 PM (Daily Schedule)</p>
                        ${data.scheduleSummer ? `<p class="text-slate-700 font-medium">Summer Schedule: ${data.scheduleSummer}</p>` : ''}
                        ${data.scheduleWinter ? `<p class="text-slate-700 font-medium">Winter Schedule: ${data.scheduleWinter}</p>` : ''}
                    </section>

                    <section class="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                        <h2 class="text-xl font-bold text-slate-800 mb-3 border-b pb-2">Pilgrimage Assistance & Services</h2>
                        <p class="text-slate-600 leading-relaxed">
                            Naman Darshan assists devotees with guided Darshan support, temple entry information, and visit coordination for ${h1} to ensure an organized and spiritually fulfilling pilgrimage.
                        </p>
                    </section>
                </div>

                <aside class="space-y-6">
                    <div class="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                        <h3 class="text-lg font-bold text-slate-800 mb-3">Quick Temple Info</h3>
                        <ul class="text-sm space-y-2 text-slate-600">
                            <li><strong>Deity:</strong> ${deity}</li>
                            <li><strong>State:</strong> ${state}</li>
                            <li><strong>Location:</strong> ${data.location || config.defaultData.location}</li>
                            <li><strong>Key Feature:</strong> ${keyFeature}</li>
                        </ul>
                    </div>
                </aside>
            </main>

            <footer class="bg-slate-900 text-slate-400 p-6 mt-12 text-center text-sm">
                <p>Naman Darshan — Dedicated Temple Darshan & Pilgrimage Assistance</p>
                <div class="legal-disclaimer mt-2 text-xs text-slate-500">
                    <p>Disclaimer: Naman Darshan is an independent facilitator and does NOT provide direct VIP Darshan from temple boards. We organize travel, guided assistance, and related services for devotees.</p>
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
