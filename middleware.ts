import { next } from '@vercel/edge';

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

    // Dedicated SSR Migration for Mahanandi, Dwarkadhish, and Somnath Darshan pages
    const ssrDarshans: Record<string, { slug: string; defaultData: any }> = {
        "/darshan/jagannath-puri-temple-darshan-vipdarshan": {
            "slug": "jagannath-puri-temple-darshan-vipdarshan",
            "defaultData": {
                "id": 21,
                "name": "Jagannath Puri Temple",
                "slug": "jagannath-puri-temple-darshan-vipdarshan",
                "location": "Puri City, Puri District, Odisha",
                "description": "Shree Puri Jagannath Darshan offers devotees the opportunity to seek the blessings of Lord Jagannath, along with Lord Balabhadra and Devi Subhadra, at the sacred Jagannath Temple in Puri, Odisha. The temple remains open throughout the year, with the best time for darshan being October to March, when the weather is pleasant. The temple is especially vibrant during the annual Rath Yatra festival, attracting millions of devotees. \nNamandarshan does not provide VIP Darshan. Instead, we assist devotees with guided Darshan support and complete visit coordination to help ensure an organized, hassle-free, and spiritually fulfilling pilgrimage experience in accordance with temple guidelines. \n",
                "seoTitle": "Puri Jagannath Temple Darshan Assistance | Temple Visit Guidance",
                "seoDescription": " Experience a seamless Jagannath Puri Temple Darshan with temple timings, visit planning, local guidance, and darshan support. Namandarshan does not provide VIP Darshan.",
                "seoKeywords": "jagannath temple vip darshan, puri jagannath darshan booking, jagannath temple vip entry, skip queue jagannath darshan, puri temple darshan booking, online darshan booking",
                "historyArchitectureDesc": "The sacred 12th-century Shree Jagannath Temple is not merely a shrine—it is the spiritual heartbeat of Odisha and one of the most revered destinations of the Char Dham Yatra. For devotees and travelers alike, understanding the temple’s daily rhythm is essential, as each darshan aligns with ancient rituals preserved for centuries.\n\nDarshan pauses during sacred offerings like Bhog and Mailam (attire change), reflecting strict traditional discipline. Festivals such as Rath Yatra, Janmashtami, and Kartik Purnima transform Puri into a vast ocean of devotion, drawing millions along the Bada Danda. With thoughtful planning, pilgrims can experience this powerful divine atmosphere peacefully, making their visit spiritually fulfilling and unforgettable.",
                "image": "https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/file-1775652619542-826122253.jpeg",
                "scheduleDescription": "The temple rituals (Nitis) are elaborate and strictly timed. While general darshan is available, specific timings vary during festivals like Snana Yatra or Rath Yatra.\n",
                "scheduleNote": "",
                "schedule": [
                    {
                        "label": "Dwarpitha & Mangal Aarti",
                        "time": "5:00 AM",
                        "_id": "697ddd6b706519a28fcb3f32"
                    },
                    {
                        "label": "Mailam",
                        "time": "6:00 AM",
                        "_id": "697ddd6b706519a28fcb3f33"
                    },
                    {
                        "label": "Abakash",
                        "time": "6:00 – 6:30 AM",
                        "_id": "697ddd6b706519a28fcb3f34"
                    },
                    {
                        "label": "Sahanamela (General Darshan)",
                        "time": "7:00 – 8:00 AM",
                        "_id": "697ddd6b706519a28fcb3f35"
                    },
                    {
                        "label": "Beshalagi",
                        "time": "8:00 AM",
                        "_id": "697ddd6b706519a28fcb3f36"
                    },
                    {
                        "label": "Rosha Homa, Surya Puja & Dwarapal",
                        "time": "8:00 – 8:30 AM",
                        "_id": "697ddd6b706519a28fcb3f37"
                    },
                    {
                        "label": "Gopala Ballava Puja",
                        "time": "9:00 AM",
                        "_id": "697ddd6b706519a28fcb3f38"
                    },
                    {
                        "label": "Sakala Dhupa (Morning Offering)",
                        "time": "10:00 AM",
                        "_id": "697ddd6b706519a28fcb3f39"
                    },
                    {
                        "label": "Madhyanha Dhoop",
                        "time": "11:00 AM – 1:00 PM",
                        "_id": "697ddd6b706519a28fcb3f3a"
                    },
                    {
                        "label": "Madhyanha Pahudha",
                        "time": "1:00 – 1:30 PM",
                        "_id": "6996a00eac9110bad18b2aed"
                    },
                    {
                        "label": "Sandhya Aarti",
                        "time": "5:30 PM",
                        "_id": "6996a00eac9110bad18b2aee"
                    },
                    {
                        "label": "Sandhya Dhupa",
                        "time": "7:00 – 8:00 PM",
                        "_id": "6996a00eac9110bad18b2aef"
                    },
                    {
                        "label": "Mailam & Chandana Lagi",
                        "time": "8:30 PM",
                        "_id": "6996a00eac9110bad18b2af0"
                    },
                    {
                        "label": "Badashringara Vesha",
                        "time": "After Chandana Lagi",
                        "_id": "6996a00eac9110bad18b2af1"
                    },
                    {
                        "label": "Badashringara Bhoga",
                        "time": "9:30 – 10:30 PM",
                        "_id": "6996a00eac9110bad18b2af2"
                    },
                    {
                        "label": "Khata Seja Lagi & Pahuda",
                        "time": "12:00 Midnight",
                        "_id": "6996a00eac9110bad18b2af3"
                    }
                ],
                "scheduleSummer": [],
                "scheduleWinter": [],
                "darshanOptions": [
                    {
                        "title": "Sarva Darshan (General Darshan)",
                        "description": "\nRegular darshan available to all devotees through the general queue.",
                        "_id": "6a203731ee758acdfe0d4090"
                    },
                    {
                        "title": "Special Darshan",
                        "description": "\nA ticketed darshan facility that helps devotees have darshan more conveniently during temple hours, subject to temple guidelines.",
                        "_id": "6a203731ee758acdfe0d4091"
                    },
                    {
                        "title": "Parimanik Darshan",
                        "description": "\nA paid darshan option that allows devotees to enter through a designated queue for a smoother darshan experience.",
                        "_id": "6a203731ee758acdfe0d4092"
                    },
                    {
                        "title": "Festival Darshan",
                        "description": "\nSpecial darshan arrangements may be introduced during Rath Yatra, Snana Purnima, Chandan Yatra, and other major religious occasions, depending on temple administration guidelines.\n",
                        "_id": "6a203731ee758acdfe0d4093"
                    },
                    {
                        "title": "VIP Darshan ",
                        "description": "Yes, Puri Jagannath Temple offers VIP Darshan. This service allows devotees to access the temple faster than the regular queue and includes benefits such as pure water and Mahaprasadam.",
                        "_id": "6a4e40ab69f4b9fca3fce2b4"
                    }
                ],
                "services": {
                    "items": [
                        {
                            "title": "Personal Pickup Assistance",
                            "description": "Pickup from nearby temple points or pre-decided locations.",
                            "_id": "6994969f222b8bfc3e85acbe"
                        },
                        {
                            "title": "Crowd Management",
                            "description": " Guidance through the optimal entry gates to reduce waiting time.",
                            "_id": "6994969f222b8bfc3e85acbf"
                        },
                        {
                            "title": "Logistical Support",
                            "description": " Help with locker facilities for belongings where items are restricted.",
                            "_id": "6994969f222b8bfc3e85acc0"
                        },
                        {
                            "title": "Senior-Friendly Care",
                            "description": "Priority support ensuring elders reach comfortably with minimal strain.",
                            "_id": "6996a00eac9110bad18b2add"
                        },
                        {
                            "title": "Holistic Itinerary Guidance",
                            "description": " Assistance planning visits to nearby sacred sites and temples.",
                            "_id": "6996a00eac9110bad18b2ade"
                        },
                        {
                            "title": "Dedicated Darshan Assistance",
                            "description": " End-to-end coordination from arrival to successful darshan.",
                            "_id": "6996a00eac9110bad18b2adf"
                        }
                    ],
                    "title": "What Naman Darshan Provides",
                    "description": "Our team provides end-to-end coordination to make your visit to the Jagannath Temple seamless and spiritually fulfilling.\n"
                },
                "faqs": [
                    {
                        "question": "Do you sell temple entry tickets? ",
                        "answer": "No. General entry is free. We provide expert guidance and on-ground assistance to navigate the crowds and rituals.",
                        "_id": "697ddd6b706519a28fcb3f2e"
                    },
                    {
                        "question": "Is special darshan available during Rath Yatra?",
                        "answer": "Access to the temple is highly regulated during Rath Yatra and other major festivals as per government and temple administration guidelines. We provide Sandhya Darshan assistance during the deities' stay at Gundicha Temple, helping devotees plan a smooth and spiritually fulfilling visit. ",
                        "_id": "697ddd6b706519a28fcb3f2f"
                    },
                    {
                        "question": "Can non-Hindus enter? ",
                        "answer": "No, but we can arrange a view of the temple from the Raghunandan Library rooftop for international visitors.",
                        "_id": "697ddd6b706519a28fcb3f30"
                    },
                    {
                        "question": "How far in advance should I book? ",
                        "answer": "During peak months (October–February) and festivals, we recommend booking at least 15 days in advance.",
                        "_id": "697ddd6b706519a28fcb3f31"
                    },
                    {
                        "question": "Does Namandarshan provide VIP Darshan at Puri Jagannath Temple?",
                        "answer": "No. Namandarshan does not provide VIP Darshan at Puri Jagannath Temple. We assist devotees with guided Darshan support and complete visit coordination to help ensure a smooth, well-organized, and spiritually fulfilling pilgrimage experience while strictly following the temple's rules and regulations.",
                        "_id": "6a44bbcc435f906f66cb63e2"
                    }
                ],
                "googleMapLink": "https://maps.app.goo.gl/1FKdkeZHFYkVDN4w8"
            }
        },
        "/darshan/badrinath-temple-darshan-vipdarshan": {
            "slug": "badrinath-temple-darshan-vipdarshan",
            "defaultData": {
                "id": 22,
                "name": "Badrinath Temple",
                "slug": "badrinath-temple-darshan-vipdarshan",
                "location": " Badrinath, Uttarakhand",
                "description": "Badrinath Temple is one of the holiest Hindu pilgrimage sites and a part of the Char Dham and Chota Char Dham Yatra. Dedicated to Lord Vishnu, the temple is nestled in the Garhwal Himalayas of Uttarakhand and attracts millions of devotees every year. The temple remains open only during the summer and autumn months due to heavy snowfall in winter.\nNamandarshan does not provide VIP Darshan. Instead, we assist devotees with guided Darshan support and complete visit coordination to help ensure an organized, hassle-free, and spiritually fulfilling pilgrimage experience in accordance with temple guidelines. \n",
                "seoTitle": "Badrinath Temple Darshan Assistance | Temple Visit Guidance",
                "seoDescription": " Get guided Badrinath Temple Darshan support with temple timings, Char Dham visit planning, local coordination, and darshan procedures. Namandarshan does not provide VIP Darshan.\n",
                "seoKeywords": "badrinath vip darshan booking, badrinath temple darshan, char dham badrinath darshan, skip queue badrinath darshan, badrinath temple vip entry, online darshan booking",
                "historyArchitectureDesc": "About Badrinath Temple\nBadrinath Temple, located in the sacred town of Badrinath in Uttarakhand, is one of the four Char Dham pilgrimage sites and among the most revered Vaishnavite temples in India. Dedicated to Lord Vishnu, the temple stands gracefully between the Nar and Narayan mountain ranges along the banks of the holy Alaknanda River. Surrounded by snow-clad peaks, flowing rivers, and divine silence, Badrinath offers devotees a deeply spiritual and soul-purifying darshan experience.\n\nExperience divine peace and heavenly blessings at Badrinath Dham, where Lord Vishnu is worshipped in his Badri Narayan form. The temple’s serene Himalayan setting and ancient spiritual vibrations make every visit truly unforgettable.",
                "image": "https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/file-1775651474039-807831088.png",
                "scheduleDescription": "",
                "scheduleNote": "",
                "schedule": [
                    {
                        "label": "Temple Opening",
                        "time": " 4:30 AM",
                        "_id": "697de083706519a28fcb40ef"
                    },
                    {
                        "label": "Morning Darshan",
                        "time": "4:30 AM – 1:00 PM",
                        "_id": "697de083706519a28fcb40f0"
                    },
                    {
                        "label": "Afternoon Break",
                        "time": "1:00 PM – 4:00 PM",
                        "_id": "697de083706519a28fcb40f1"
                    },
                    {
                        "label": "Evening Darshan",
                        "time": "Evening Darshan: 4:00 PM – 9:00 PM",
                        "_id": "697de083706519a28fcb40f2"
                    },
                    {
                        "label": "Closing Time",
                        "time": "Around 9:00 PM",
                        "_id": "697de083706519a28fcb40f3"
                    },
                    {
                        "label": "Mangala Aarti",
                        "time": "4:30 AM",
                        "_id": "697de083706519a28fcb40f4"
                    },
                    {
                        "label": "Evening Aarti",
                        "time": "7:00 PM – 8:30 PM",
                        "_id": "697de083706519a28fcb40f5"
                    }
                ],
                "scheduleSummer": [],
                "scheduleWinter": [],
                "darshanOptions": [
                    {
                        "title": "Sarva Darshan (General Darshan)",
                        "description": "\nRegular darshan available to all devotees through the general queue.\n",
                        "_id": "6a215dcec05f29bb26df8c9a"
                    },
                    {
                        "title": "Special Darshan",
                        "description": "\nA facilitated darshan option that helps devotees have a smoother experience during temple hours, subject to temple guidelines and crowd conditions.\n",
                        "_id": "6a215dcec05f29bb26df8c9b"
                    },
                    {
                        "title": "Seva Darshan",
                        "description": "\nDevotees participating in pujas and rituals such as Maha Abhishek and Vishnu Sahasranama Archana may receive darshan as part of their seva experience.\n",
                        "_id": "6a215dcec05f29bb26df8c9c"
                    },
                    {
                        "title": "Seasonal Darshan (Yatra Period Darshan)",
                        "description": "Special darshan arrangements are made during the Yatra season (May–November), depending on weather conditions and temple administration rules.\n",
                        "_id": "6a215dcec05f29bb26df8c9d"
                    },
                    {
                        "title": "VIP Darshan",
                        "description": "The Badrinath Temple offers VIP Darshan as a paid priority facility. This service allows devotees to skip long queues and access special puja services, such as the Mahabhishek Puja, which is conducted early in the morning.",
                        "_id": "6a4e415769f4b9fca3fce301"
                    }
                ],
                "services": {
                    "items": []
                },
                "faqs": [
                    {
                        "question": "When does the temple open/close?",
                        "answer": "The temple generally opens in late April or early May (Akshaya Tritiya) and closes in November (Vijayadashami) due to heavy snowfall.",
                        "_id": "697de083706519a28fcb40eb"
                    },
                    {
                        "question": "Is photography allowed?",
                        "answer": "Photography is generally allowed in the temple compound but strictly prohibited inside the main sanctum (Garbhagriha).",
                        "_id": "697de083706519a28fcb40ec"
                    },
                    {
                        "question": "Are there any dress codes?",
                        "answer": "While there is no strict dress code, devotees are advised to wear decent, traditional clothing suitable for a religious place and the cold weather.",
                        "_id": "697de083706519a28fcb40ed"
                    },
                    {
                        "question": "Is it safe for elderly people?",
                        "answer": "Badrinath is at a high altitude. It is advisable to consult a doctor before traveling. Our assistance team ensures a smooth experience for seniors.",
                        "_id": "697de083706519a28fcb40ee"
                    },
                    {
                        "question": " Does Namandarshan provide VIP Darshan at Badrinath Temple?",
                        "answer": "No. Namandarshan does not provide VIP Darshan at Badrinath Temple. We assist devotees with guided Darshan support and complete visit coordination to help ensure a smooth, well-organized, and spiritually fulfilling pilgrimage while strictly following the temple administration's rules and regulations.",
                        "_id": "6a44bc90435f906f66cb6498"
                    }
                ],
                "googleMapLink": "https://maps.app.goo.gl/9ynhQBK96D9NcJYeA"
            }
        },
        "/darshan/ram-mandir-darshan-vipdarshan": {
            "slug": "ram-mandir-darshan-vipdarshan",
            "defaultData": {
                "id": 5,
                "name": "Ayodhya Ram Mandir",
                "slug": "ram-mandir-darshan-vipdarshan",
                "location": "Ayodhya, Uttar Pradesh, India",
                "description": "Ayodhya Ram Mandir Darshan offers devotees the opportunity to seek the divine blessings of Lord Shri Ram at his sacred birthplace, one of the holiest pilgrimage destinations in India. The Darshan represents faith, devotion, and the eternal values of Dharma, attracting millions of devotees throughout the year, especially during festivals such as Ram Navami and Deepotsav.\nNamandarshan does not provide VIP Darshan. Instead, we assist devotees with guided Darshan support and complete visit coordination to help ensure an organized, hassle-free, and spiritually fulfilling pilgrimage experience in accordance with temple guidelines.\n",
                "seoTitle": "Ayodhya Ram Mandir Temple Darshan Assistance.",
                "seoDescription": "Get guided Ayodhya Ram Mandir Darshan support with temple timings, visit planning, and darshan procedures. Namandarshan does not provide VIP Darshan.\n",
                "seoKeywords": "ram mandir vip darshan booking, ayodhya ram mandir darshan, ram mandir skip queue darshan, ayodhya temple darshan booking, online darshan booking, vip darshan ayodhyaa",
                "historyArchitectureDesc": "The Ram Mandir is not just a temple; it is a 500-year-old dream fulfilled. The temple’s architecture, built in the traditional Nagara style, houses the majestic 51-inch idol of Shri Ram Lalla. Darshan here is a journey through sacred history, bringing a profound sense of peace and national pride.\n\nThe daily rituals follow a strict Vedic schedule. Public entry is temporarily paused during the Bhog (food offering) and specific Shringar rituals. Planning your visit around these pauses is crucial to avoid being stuck in the holding areas during peak heat or rush hours\n\nExperiencing the presence of Ram Lalla at the newly consecrated Shri Ram Janmabhoomi Mandir is a once-in-a-lifetime spiritual journey. To help you plan your pilgrimage to Ayodhya in 2026, here is a comprehensive guide to darshan, rules, and the essence of this sacred site.",
                "image": "https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/file-1775648433222-286343938.jpg",
                "scheduleDescription": "The temple follows a disciplined schedule of Vedic rituals. Please note that timings may be extended during festivals like Ram Navami and Diwali.\n",
                "scheduleNote": "On festival days like Ram Navami, the temple may remain open for 20+ hours to accommodate the rush",
                "schedule": [
                    {
                        "label": "Mangala / Shringar Aarti",
                        "time": "6:30 AM  Advance Pass Required",
                        "_id": "6979976cf0c5c6eb6d5b244f"
                    },
                    {
                        "label": "Morning Darshan ",
                        "time": "7:00 AM – 11:30 AM Open to All / Sugam Pass",
                        "_id": "6979976cf0c5c6eb6d5b2450"
                    },
                    {
                        "label": "Afternoon Break (Bhog) ",
                        "time": "12:00 PM – 2:00 PM Temple Doors Closed",
                        "_id": "6994422d825bac7b57b0bd79"
                    },
                    {
                        "label": "Evening Darshan ",
                        "time": "2:00 PM – 9:00 PM Open to All / Sugam Pass",
                        "_id": "6994422d825bac7b57b0bd7a"
                    },
                    {
                        "label": "Sandhya Aarti ",
                        "time": "7:30 PM Advance Pass Required",
                        "_id": "6994422d825bac7b57b0bd7b"
                    }
                ],
                "scheduleSummer": [],
                "scheduleWinter": [],
                "darshanOptions": [
                    {
                        "title": "General Darshan",
                        "description": "Free entry for the public via the main queue system. Expect 1–3 hours wait time.\n\n",
                        "_id": "6994403d825bac7b57b0b945"
                    },
                    {
                        "title": "Sugam Darshan (Priority)",
                        "description": " A scheduled time-slot system designed to minimize wait times to 15–30 minutes.\n",
                        "_id": "6994403d825bac7b57b0b946"
                    },
                    {
                        "title": "Aarti Darshan",
                        "description": "Special access passes to sit or stand within the temple during the morning, noon, or evening Aartis.\n",
                        "_id": "6994403d825bac7b57b0b947"
                    },
                    {
                        "title": "Personalized Darshan Support",
                        "description": "Thoughtfully arranged assistance to help devotees enjoy a comfortable and hassle-free darshan experience.",
                        "_id": "6a1e861ac05f29bb26dee919"
                    },
                    {
                        "title": "VIP Darshan",
                        "description": "Ayodhya Ram Mandir does not provide VIP darshan.\n",
                        "_id": "6a4f4e6a69f4b9fca3fd4760"
                    }
                ],
                "services": {
                    "items": [
                        {
                            "title": "Personal Pickup Assistance  ",
                            "description": "Pickup from nearby temple points or pre-decided locations.",
                            "_id": "6994403d825bac7b57b0b937"
                        },
                        {
                            "title": "Logistical Support",
                            "description": "Help with locker facilities for belongings where items are restricted.",
                            "_id": "6994403d825bac7b57b0b938"
                        },
                        {
                            "title": "Senior-Friendly Care",
                            "description": " Priority support ensuring elders reach comfortably with minimal strain.",
                            "_id": "6994403d825bac7b57b0b939"
                        },
                        {
                            "title": "Holistic Itinerary",
                            "description": " Assistance planning visits to nearby sacred sites and temples.",
                            "_id": "6994403d825bac7b57b0b93a"
                        },
                        {
                            "title": "Dedicated Darshan Assistance  ",
                            "description": "End-to-end coordination from arrival to successful darshan.",
                            "_id": "6996e51aac9110bad18ed10c"
                        },
                        {
                            "title": "Crowd Management  ",
                            "description": "Guidance through the optimal entry gates to reduce waiting time.",
                            "_id": "6996e51aac9110bad18ed10d"
                        }
                    ],
                    "description": "",
                    "title": "What Naman Darshan Provides"
                },
                "faqs": [
                    {
                        "question": "Does Naman Darshan sell temple tickets? ",
                        "answer": "No. We are an independent service providing logistics, coordination, and guided assistance to help you navigate the official systems.",
                        "_id": "697997c7f0c5c6eb6d5b246d"
                    },
                    {
                        "question": "Is Sugam Darshan different from Darshan Assistance?",
                        "answer": "Sugam Darshan is the official time-slotted entry provided by the temple authorities. Our darshan assistance service includes guidance, on-ground support, escorting, and visit coordination to help ensure a smooth and well-organized temple experience ",
                        "_id": "697997c7f0c5c6eb6d5b246e"
                    },
                    {
                        "question": "Can I get a same-day pass? ",
                        "answer": "Same-day slots are extremely rare and depend entirely on the Trust's daily crowd assessment. Advance planning is always recommended.",
                        "_id": "697997c7f0c5c6eb6d5b246f"
                    },
                    {
                        "question": "Is the temple accessible for wheelchairs? ",
                        "answer": "Yes, the temple is designed with ramps. Our team specifically assists in coordinating wheelchair movement through the security zones.",
                        "_id": "697997c7f0c5c6eb6d5b2470"
                    },
                    {
                        "question": "Does Namandarshan provide VIP Darshan at Ayodhya Ram Mandir?",
                        "answer": "No, Namandarshan does not provide VIP Darshan at Ayodhya Ram Mandir. However, Namandarshan offers darshan assistance and guidance services to help devotees with temple information, darshan procedures, timings, entry guidance, and planning for a smooth and hassle-free visit.",
                        "_id": "6a43b02f435f906f66ca7a01"
                    }
                ],
                "googleMapLink": ""
            }
        },
        "/darshan/banke-bihari-temple-vrindavan-vipdarshan": {
            "slug": "banke-bihari-temple-vrindavan-vipdarshan",
            "defaultData": {
                "id": 55,
                "name": "Shri Banke Bihari",
                "slug": "banke-bihari-temple-vrindavan-vipdarshan",
                "location": "Vrindavan, Mathura District, Uttar Pradesh",
                "description": "Shri Banke Bihari Temple Darshan gives pilgrims the sacred opportunity to receive the divine blessings of Lord Banke Bihari, the captivating form of Lord Krishna worshipped with deep love and devotion in the holy town of Vrindavan, Uttar Pradesh. Celebrated for its unique traditions and vibrant spiritual atmosphere, the temple is one of India's most revered Krishna shrines, drawing countless devotees throughout the year to experience the Lord's divine presence.\nThe temple witnesses a significant influx of devotees during Janmashtami, Radhashtami, Holi, Jhulan Yatra, Sharad Purnima, weekends, and other major festivals, often leading to longer Darshan waiting times. Namandarshan does not provide VIP Darshan. We offer Darshan guidance and pilgrimage assistance to help devotees plan a smooth, well-organized, and spiritually enriching visit while following the temple's official guidelines.\n",
                "seoTitle": "Shri Banke Bihari Temple Vrindavan Darshan Guide",
                "seoDescription": "Experience Shri Banke Bihari Darshan with temple timings, Vrindavan visit guidance and support. Namandarshan does not provide VIP Darshan.\n",
                "seoKeywords": "banke bihari temple vip darshan, vrindavan darshan booking, krishna temple vrindavan darshan, skip queue banke bihari darshan, vrindavan temple darshan booking, online darshan booking",
                "historyArchitectureDesc": "A darshan of Thakur Banke Bihari Ji is unlike any other; it is a soulful encounter with the \"Supreme Enjoyer.\" Much like the sacred Sugam Darshan at Kashi Vishwanath, experiencing the magic of Vrindavan requires navigating the rhythmic flow of the temple. The deity’s charm is so intense that the curtains are drawn frequently (Parda System) to protect devotees from being overwhelmed by His divine gaze.\n\nTo truly embrace this moment of bhakti with calmness and focus, planning your visit around the daily Sevas is essential. Whether it is the fragrance of the Itra Seva or the soul-stirring Aarti, choosing the right moment allows you to receive His blessings without the distraction of the bustling crowds.",
                "image": "https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/file-1775648823682-848929009.jpg",
                "scheduleDescription": "",
                "scheduleNote": "The temple follows seasonal schedules that change between summer and winter to maintain traditional seva timings and devotional rhythm.",
                "schedule": [
                    {
                        "label": "   ",
                        "time": "",
                        "_id": "6989a5227bfc8a17e0232c72"
                    }
                ],
                "scheduleSummer": [
                    {
                        "label": "Mandir Opening",
                        "time": "Morning: 7:45 AM, Evening: 5:30 PM",
                        "_id": "698996094528b8177685eb94"
                    },
                    {
                        "label": "Shringar Aarti",
                        "time": "7:55 AM",
                        "_id": "698996094528b8177685eb95"
                    },
                    {
                        "label": "Rajbhog Aarti",
                        "time": "11:00 – 11:30 AM,  8:30 – 9:00 PM",
                        "_id": "69969c0cac9110bad18ad4ca"
                    },
                    {
                        "label": "Aarti & Closing",
                        "time": "12:00 PM, 9:30 PM",
                        "_id": "69969c0cac9110bad18ad4cb"
                    }
                ],
                "scheduleWinter": [
                    {
                        "label": "Mandir Opening",
                        "time": "8:45 AM – 4:30 PM",
                        "_id": "698996094528b8177685eb96"
                    },
                    {
                        "label": "Shringar Aarti",
                        "time": "9:00 AM",
                        "_id": "698996094528b8177685eb97"
                    },
                    {
                        "label": "Rajbhog Aarti",
                        "time": "12:00 – 12:30 PM, 7:30 – 8:00 PM",
                        "_id": "69969c0cac9110bad18ad4ce"
                    },
                    {
                        "label": "Aarti & Closing",
                        "time": "1:00 PM, 8:30 PM",
                        "_id": "69969c0cac9110bad18ad4cf"
                    }
                ],
                "darshanOptions": [
                    {
                        "title": "General Darshan",
                        "description": "Standard public queue entry for all devotees",
                        "_id": "698996094528b8177685eb98"
                    },
                    {
                        "title": "Jhanki Darshan",
                        "description": "Curtain-style darshan where the deity is revealed briefly at intervals.",
                        "price": "",
                        "_id": "698996094528b8177685eb99"
                    },
                    {
                        "title": "Festival Darshan",
                        "description": "Special arrangements during major festivals with modified crowd flow.",
                        "_id": "69969b4cac9110bad18acc2f"
                    },
                    {
                        "title": "Aarti Darshan",
                        "description": "Access to witness selected aartis through temple-coordinated arrangements.",
                        "_id": "69969b4cac9110bad18acc30"
                    },
                    {
                        "title": "VIP Darshan",
                        "description": "Yes, Shri Banke Bihari Temple offers VIP darshan, which allows devotees a priority entry with reduced waiting time and a more organized, peaceful experience, though it does not guarantee a private or empty hall.",
                        "_id": "6a4f465c69f4b9fca3fd4245"
                    }
                ],
                "services": {
                    "title": "What Naman Darshan Provides",
                    "description": "",
                    "items": [
                        {
                            "title": "Personal Pickup Assistance",
                            "description": "Pickup from nearby temple points or pre-decided locations",
                            "_id": "698996094528b8177685eb9a"
                        },
                        {
                            "title": "Crowd Management",
                            "description": "Guidance through the optimal entry gates to reduce waiting time.",
                            "_id": "698996094528b8177685eb9b"
                        },
                        {
                            "title": "Logistical Support",
                            "description": "Help with locker facilities for belongings where items are restricted.",
                            "_id": "698996094528b8177685eb9c"
                        },
                        {
                            "title": "Senior-Friendly Care",
                            "description": "Priority support ensuring elders reach comfortably with minimal strain.",
                            "_id": "698996094528b8177685eb9d"
                        },
                        {
                            "title": "Holistic Itinerary Guidance",
                            "description": "Assistance planning visits to nearby sacred sites and temples.",
                            "_id": "698996094528b8177685eb9e"
                        },
                        {
                            "title": "Dedicated Darshan Assistance",
                            "description": "End-to-end coordination from arrival to successful darshan",
                            "_id": "69969b4cac9110bad18acc22"
                        }
                    ]
                },
                "faqs": [
                    {
                        "question": "Do you provide temple entry tickets? ",
                        "answer": "No, general entry is free. We provide private assistance and coordination for priority access.",
                        "_id": "698996094528b8177685eb8f"
                    },
                    {
                        "question": "Is VIP Darshan available during Holi? ",
                        "answer": "It is extremely limited. Advance booking of at least 15–30 days is required for festival dates.",
                        "_id": "698996094528b8177685eb90"
                    },
                    {
                        "question": "Can we get a closer view of the deity? ",
                        "answer": "While no one is allowed inside the sanctum, priority areas offer a much clearer and less rushed view.",
                        "_id": "698996094528b8177685eb91"
                    },
                    {
                        "question": "How do I reach the temple? ",
                        "answer": "Most devotees take an e-rickshaw from the Chhatikara road or the Vidyapeeth crossing.",
                        "_id": "698996094528b8177685eb92"
                    },
                    {
                        "question": "Does Namandarshan provide VIP Darshan at Shri Banke Bihari Temple?",
                        "answer": "No. Namandarshan does not provide VIP Darshan at Shri Banke Bihari Temple. We offer Darshan guidance and pilgrimage assistance to help devotees plan their visit in accordance with the temple's official guidelines.\n",
                        "_id": "6a44ee9c435f906f66cb74e2"
                    }
                ],
                "googleMapLink": "https://maps.app.goo.gl/rQAcujhVQRgQKYSLA"
            }
        },
        "/darshan/kedarnath-dham-vipdarshan": {
            "slug": "kedarnath-dham-vipdarshan",
            "defaultData": {
                "id": 9,
                "name": "Kedarnath Dham",
                "slug": "kedarnath-dham-vipdarshan",
                "location": "Uttarakhand",
                "description": "Kedarnath Temple is one of the holiest Hindu temples dedicated to Lord Shiva and one of the twelve Jyotirlingas. Nestled in the Garhwal Himalayas of Uttarakhand at an altitude of about 3,583 meters, it is a key destination in the Char Dham Yatra. Surrounded by snow-capped peaks and the Mandakini River, Kedarnath Dham attracts millions of devotees each year seeking spiritual blessings and breathtaking natural beauty.\n\nNamandarshan does not provide VIP Darshan. Instead, we offer guided darshan assistance and complete visit coordination to help ensure a smooth, comfortable, and well-organized pilgrimage experience in accordance with temple regulations.\n",
                "seoTitle": "Kedarnath Temple Darshan Assistance      ",
                "seoDescription": "Get guided Kedarnath Temple Darshan support with visit planning, temple guidance, and local coordination. Namandarshan does not provide VIP Darshan. \n",
                "seoKeywords": "Kedarnath Yatra Registration, Kedarnath Helicopter Booking, Kedarnath Darshan Pass, Chardham Yatra Branding",
                "historyArchitectureDesc": "Kedarnath Dham is one of the holiest pilgrimage sites in India and one of the twelve Jyotirlingas of Lord Shiva. Nestled in the majestic Garhwal Himalayas of Uttarakhand at an altitude of approximately 3,583 meters (11,755 feet), the temple attracts millions of devotees seeking spiritual blessings, peace, and divine connection.\nA Kedarnath Darshan is a sacred journey that combines devotion, faith, and adventure. Pilgrims undertake a trek from Gaurikund to reach the ancient stone temple, which is believed to have been established by the Pandavas and later revived by Adi Shankaracharya. Surrounded by snow-capped peaks and breathtaking natural beauty, the temple offers a deeply spiritual and memorable experience.\nDue to the high number of pilgrims during the Char Dham Yatra season, devotees may encounter waiting times, registration requirements, and travel logistics. Guided darshan assistance and visit coordination can help pilgrims plan their journey smoothly while adhering to temple and government guidelines.\n",
                "image": "https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/file-1775650496584-381724548.jpeg",
                "scheduleDescription": "",
                "scheduleNote": "",
                "schedule": [
                    {
                        "label": "Morning",
                        "time": "4:00 AM – 3:00 PM",
                        "_id": "6979c6a4551f4d880a8755a2"
                    },
                    {
                        "label": "Break",
                        "time": "3:00 PM – 5:00 PM",
                        "_id": "6979c6a4551f4d880a8755a3"
                    },
                    {
                        "label": "Evening",
                        "time": "5:00 PM – 9:00 PM",
                        "_id": "6979c6a4551f4d880a8755a4"
                    }
                ],
                "scheduleSummer": [],
                "scheduleWinter": [],
                "darshanOptions": [
                    {
                        "title": "Sarva Darshan (General Darshan)",
                        "description": "\n Open to all devotees through the general queue system. This is the most common form of darshan at Kedarnath and operates based on crowd flow and temple timings.\n",
                        "_id": "6a2ab8532ff513e2854077fe"
                    },
                    {
                        "title": "Special Darshan",
                        "description": "\n A smoother and more organized darshan experience facilitated by temple authorities, subject to daily crowd levels and official guidelines.\n",
                        "_id": "6a2ab8532ff513e2854077ff"
                    },
                    {
                        "title": "Seva Darshan",
                        "description": "\n Available to devotees who participate in specific pujas and rituals such as Maha Abhishek and other offerings. Darshan is usually included as part of the seva participation.\n",
                        "_id": "6a2ab8532ff513e285407800"
                    },
                    {
                        "title": "Seasonal Darshan (Yatra Period Darshan)",
                        "description": "\n Kedarnath darshan is available only during the Char Dham Yatra season (generally May to November), depending on weather conditions and temple opening/closing announcements by authorities.",
                        "_id": "6a2ab8532ff513e285407801"
                    },
                    {
                        "title": "VIP Darshan",
                        "description": "Kedarnath VIP Darshan allows devotees to skip long queues and enjoy a faster, more comfortable darshan of Lord Shiva, with options for special poojas and helicopter packages.",
                        "_id": "6a4f501469f4b9fca3fd488b"
                    }
                ],
                "services": {
                    "items": []
                },
                "faqs": [
                    {
                        "question": "When does Kedarnath Temple open?",
                        "answer": "It generally opens in late April or early May (on Akshaya Tritiya) and closes on Bhai Dooj (October/November) due to heavy snowfall.",
                        "_id": "6979c6a4551f4d880a87559d"
                    },
                    {
                        "question": "How long is the trek?",
                        "answer": "The trek from Gaurikund is approximately 16-18 km. It is a steep climb and can take 6-8 hours depending on fitness.",
                        "_id": "6979c6a4551f4d880a87559e"
                    },
                    {
                        "question": "Can we go by Helicopter?",
                        "answer": "Yes, helicopter services are available from Phata, Guptkashi, and Sitapur. Advance booking is highly recommended.",
                        "_id": "6979c6a4551f4d880a87559f"
                    },
                    {
                        "question": "Is medical registration required?",
                        "answer": "Yes, biometric registration is mandatory for all pilgrims undertaking the Chardham Yatra.",
                        "_id": "6979c6a4551f4d880a8755a0"
                    },
                    {
                        "question": "Where is the nearest Railway Station?",
                        "answer": "The nearest railway station is Rishikesh (approx 216 km away). From there, you have to take a bus or taxi to Gaurikund.",
                        "_id": "6979c6a4551f4d880a8755a1"
                    },
                    {
                        "question": "Does Namandarshan provide VIP Darshan at Kedarnath Dham Temple?",
                        "answer": "No. Namandarshan does not provide VIP Darshan at Kedarnath Dham Temple. We offer guided darshan assistance and complete visit coordination to help devotees experience a smooth, well-organized, and spiritually fulfilling pilgrimage while strictly adhering to the temple's rules and regulations. ",
                        "_id": "6a43b896435f906f66ca87c3"
                    }
                ],
                "googleMapLink": ""
            }
        },
        "/darshan/somnath-jyotirlinga-darshan-vipdarshan": {
            "slug": "somnath-jyotirlinga-darshan-vipdarshan",
            "defaultData": {
                "id": 14,
                "name": "Somnath Temple",
                "slug": "somnath-jyotirlinga-darshan-vipdarshan",
                "location": "Prabhas Patan, Veraval, Gujarat",
                "description": "Somnath Temple Darshan offers devotees the opportunity to seek the blessings of Lord Shiva at one of the twelve sacred Jyotirlingas in India. The temple remains open throughout the year, making it a popular pilgrimage destination for devotees and tourists alike. The best time to visit is from October to March, when the weather is pleasant and ideal for darshan. April to June can be hot, while July to September brings the monsoon season with occasional rainfall. Namandarshan does not provide VIP Darshan. Instead, we assist devotees with guided Darshan support and complete visit coordination to help ensure an organized, hassle-free, and spiritually fulfilling pilgrimage experience in accordance with temple guidelin",
                "seoTitle": "Somnath Jyotirlinga Temple Darshan Assistance",
                "seoDescription": "Get guided Somnath Temple Darshan support with visit planning, temple guidance, and local coordination. Namandarshan does not provide VIP Darshan.",
                "seoKeywords": "somnath vip darshan booking, somnath jyotirlinga darshan, somnath temple vip entry, skip queue somnath darshan, shiva jyotirlinga darshan, online darshan booking",
                "historyArchitectureDesc": "Standing gracefully on the shores of the Arabian Sea, Shree Somnath Temple is revered as the first of the twelve sacred Jyotirlingas and a timeless symbol of faith, resilience, and divine power. Known as the “Eternal Shrine,” it is a place where history, devotion, and cosmic energy merge, drawing seekers from across the world.\nAs you enter the temple complex, the majestic Chaulukya-style architecture, towering shikhara, and the rhythmic sound of ocean waves create a deeply meditative atmosphere. The chants of “Jay Somnath” echo through the corridors, guiding devotees into a state of peace, surrender, and spiritual connection that lingers long after darshan.\nThe temple stands at a site that has witnessed centuries of devotion and reconstruction, symbolizing the unwavering spirit of Sanatana Dharma. Devotees believe that offering prayers at Somnath brings inner strength, spiritual fulfillment, and the blessings of Lord Shiva for prosperity, protection, and liberation. The serene coastal setting, combined with the temple’s profound religious significance, makes every darshan a memorable and transformative experience.\n",
                "image": "https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/file-1775651506060-355745042.jpeg",
                "scheduleDescription": "The temple rituals follow a rhythmic Vedic schedule. While the temple remains open throughout the day, specific aartis offer a high-vibrational experience.\n",
                "scheduleNote": "Arriving for the 7:00 PM Evening Aarti allows you to witness the temple illuminated against the sunset of the Arabian Sea—a truly divine sight.",
                "schedule": [
                    {
                        "label": "Temple Opening",
                        "time": "6:00 AM ",
                        "_id": "697dbc94514fe5beea3511bb"
                    },
                    {
                        "label": "Morning Aarti",
                        "time": "7:00 AM",
                        "_id": "697dbc94514fe5beea3511bc"
                    },
                    {
                        "label": "Mid-day Aarti",
                        "time": "12:00 PM",
                        "_id": "697dbc94514fe5beea3511bd"
                    },
                    {
                        "label": "Evening Aarti",
                        "time": "7:00 PM",
                        "_id": "697dbc94514fe5beea3511be"
                    },
                    {
                        "label": "Light & Sound Show (Jay Somnath)",
                        "time": "8:00 PM – 9:00 PM",
                        "_id": "697dbc94514fe5beea3511bf"
                    },
                    {
                        "label": "Sandhya Aarti:",
                        "time": "7:00 PM",
                        "_id": "697dbc94514fe5beea3511c0"
                    },
                    {
                        "label": "Light & Sound Show:",
                        "time": "8:00 PM – 9:00 PM",
                        "_id": "697dbc94514fe5beea3511c1"
                    },
                    {
                        "label": "Temple Closing",
                        "time": "10:00 PM",
                        "_id": "69945e3a825bac7b57b1be48"
                    }
                ],
                "scheduleSummer": [],
                "scheduleWinter": [],
                "darshanOptions": [
                    {
                        "title": "General Darshan",
                        "description": " Standard queue entry available to all devotees throughout open hours.",
                        "_id": "69945e3a825bac7b57b1be4c"
                    },
                    {
                        "title": " Assisted Darshan",
                        "description": "Facilitated darshan service designed to help devotees complete their visit more conveniently during busy hours. ",
                        "_id": "69945e3a825bac7b57b1be4d"
                    },
                    {
                        "title": "Aarti Darshan",
                        "description": " Devotees can attend morning, noon, or evening Aarti at designated times.",
                        "_id": "69945e3a825bac7b57b1be4e"
                    },
                    {
                        "title": "Special Abhishek Seva",
                        "description": "Devotional ritual offerings performed through temple-authorized booking arrangements.",
                        "_id": "69945e3a825bac7b57b1be4f"
                    },
                    {
                        "title": "VIP Darshan",
                        "description": "Yes, Somnath Temple in Prabhas Patan offers VIP or priority darshan, allowing devotees to have a faster and more comfortable viewing experience of the main sanctum.",
                        "_id": "6a4f53f669f4b9fca3fd4a34"
                    }
                ],
                "services": {
                    "items": [
                        {
                            "title": "Personal Pickup Assistance",
                            "description": "Pickup from nearby temple points or pre-decided locations.",
                            "_id": "69945e3a825bac7b57b1be39"
                        },
                        {
                            "title": "Crowd Management",
                            "description": "Guidance through the optimal entry gates to reduce waiting time.",
                            "_id": "69945e3a825bac7b57b1be3a"
                        },
                        {
                            "title": "Logistical Support",
                            "description": "Help with locker facilities for belongings where items are restricted.",
                            "_id": "69945e3a825bac7b57b1be3b"
                        },
                        {
                            "title": "Senior-Friendly Care",
                            "description": " Priority support ensuring elders reach comfortably with minimal strain.",
                            "_id": "69945e3a825bac7b57b1be3c"
                        }
                    ],
                    "title": "Assisted Somnath Darshan with Naman",
                    "description": ""
                },
                "faqs": [
                    {
                        "question": "What are the darshan timings at the temple?",
                        "answer": " Darshan timings may vary on festival days and special occasions. Devotees are advised to check the latest schedule before planning their visit.\n",
                        "_id": "6a20337dee758acdfe0d3f3e"
                    },
                    {
                        "question": " Is advance booking required for darshan?",
                        "answer": " Advance booking requirements depend on temple policies and the type of darshan or seva selected. Booking in advance is recommended during peak seasons and festivals.\n",
                        "_id": "6a20337dee758acdfe0d3f3f"
                    },
                    {
                        "question": "Are special arrangements available for senior citizens and differently-abled devotees?",
                        "answer": " Many temples provide dedicated facilities or assistance for senior citizens and differently-abled devotees, subject to temple guidelines and availability.\n",
                        "_id": "6a20337dee758acdfe0d3f40"
                    },
                    {
                        "question": "Does Namandarshan provide VIP Darshan at Somnath Temple?",
                        "answer": " No. Namandarshan does not provide VIP Darshan at Somnath Temple. We offer guided Darshan assistance and complete visit coordination to help devotees enjoy a smooth, well-organized, and spiritually fulfilling pilgrimage experience while strictly following the temple's rules and regulations.",
                        "_id": "6a43bf3d435f906f66ca8b72"
                    }
                ],
                "googleMapLink": "https://www.google.com/maps/search/somnath+temple/@20.8880021,70.3998533,17z/data=!3m1!4b1?entry=ttu&g_ep=EgoyMDI2MDUyNy4wIKXMDSoASAFQAw%3D%3D"
            }
        },
        "/darshan/nageshwar-jyotirlinga-temple-vipdarshan": {
            "slug": "nageshwar-jyotirlinga-temple-vipdarshan",
            "defaultData": {
                "id": 44,
                "name": "Nageshwar Jyotirlinga",
                "slug": "nageshwar-jyotirlinga-temple-vipdarshan",
                "location": "📍 Dwarka-Mithapur Road, Devbhumi Dwarka District, Gujarat",
                "description": "Nageshwar Jyotirlinga is one of the 12 sacred Jyotirlingas of Lord Shiva, located near Dwarka in Gujarat. Revered as the protector from all forms of negativity and fear, the temple attracts thousands of devotees throughout the year. The temple is famous for its peaceful atmosphere, magnificent Shiva Lingam, and the towering 25-meter statue of Lord Shiva, making it an important pilgrimage destination for Shiva devotees.\nNamandarshan does not provide VIP Darshan. Instead, we assist devotees with guided Darshan support and complete visit coordination to help ensure an organized, hassle-free, and spiritually fulfilling pilgrimage experience in accordance with temple guidelines. ",
                "seoTitle": "Nageshwar Jyotirlinga Darshan Assistance | Dwarka Shiva Temple",
                "seoDescription": "Get guided Nageshwar Jyotirlinga Darshan with temple timings, pilgrimage planning and visit support. Namandarshan does not provide VIP Darshan.",
                "seoKeywords": "nageshwar jyotirlinga vip darshan, nageshwar temple darshan booking, dwarka jyotirlinga darshan, skip queue nageshwar darshan, shiva jyotirlinga darshan, online darshan booking",
                "historyArchitectureDesc": "The temple is revered as the \"Lord of Serpents\" (Nageshwar). Legend tells of Lord Shiva manifesting here to protect his devotee Supriya from the demon Daruka. A unique feature of this temple is the 80-foot-tall seated Shiva statue, which is visible from miles away.\n\nDarshan here is considered highly potent for removing \"Sarpa Dosha\" and negative influences. The main deity resides in an underground chamber, where devotees can typically touch the Shivalinga (Sparsh Darshan) during non-peak hours, provided they follow the traditional dress code.\n",
                "image": "https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/file-1775653822801-320227434.jpeg",
                "scheduleDescription": "The temple follows a rhythmic schedule of Aartis and Abhishek. Please note that the sanctum may briefly close during Bhog or special shringar.\n",
                "scheduleNote": "Note: Timings are subject to change during Mahashivratri and Shravan Month",
                "schedule": [
                    {
                        "label": "Opening",
                        "time": "5:00 AM",
                        "_id": "69806cbaec767c0a6f5c4bb9"
                    },
                    {
                        "label": "Temple Opening ",
                        "time": " 6:00 AM",
                        "_id": "69806cbaec767c0a6f5c4bba"
                    },
                    {
                        "label": "General Darshan (Morning)",
                        "time": "6:00 AM – 12:30 PM",
                        "_id": "69806cbaec767c0a6f5c4bbb"
                    },
                    {
                        "label": "General Darshan (Evening)",
                        "time": " 5:00 PM – 9:30 PM",
                        "_id": "69806cbaec767c0a6f5c4bbc"
                    },
                    {
                        "label": "Maha Bhog & Aarti (Closed) ",
                        "time": "12:00 PM – 12:30 PM",
                        "_id": "69806cbaec767c0a6f5c4bbd"
                    },
                    {
                        "label": "Madhya Snana (Midday Break) ",
                        "time": "12:30 PM – 5:00 PM",
                        "_id": "69806cbaec767c0a6f5c4bbe"
                    },
                    {
                        "label": "Shayan Aarti (Closing) ",
                        "time": "8:30 PM – 9:00 PM",
                        "_id": "69806cbaec767c0a6f5c4bbf"
                    }
                ],
                "scheduleSummer": [],
                "scheduleWinter": [],
                "darshanOptions": [
                    {
                        "title": "General Darshan",
                        "description": "Free entry for all devotees through the regular queue. Waiting time may increase during weekends and festivals.\n",
                        "_id": "69946141825bac7b57b1e6be"
                    },
                    {
                        "title": "Abhishek Darshan",
                        "description": "Devotees can participate in or witness the ritual bathing of the Jyotirlinga with sacred offerings.",
                        "_id": "69946141825bac7b57b1e6c0"
                    },
                    {
                        "title": "Aarti Darshan",
                        "description": "Attend morning or evening aarti to experience the divine prayers and temple atmosphere.",
                        "_id": "69946141825bac7b57b1e6c1"
                    },
                    {
                        "title": "Evening (Maha Aarti) Darshan",
                        "description": " The evening hours feature special shringar (floral decoration) of the Jyotirlinga and the performance of the grand daily evening aarti. The illuminated temple complex and rhythmic bell ringing create a divine, serene, and memorable atmosphere.",
                        "_id": "6a269db9b394ada7e490c628"
                    },
                    {
                        "title": "VIP Darshan",
                        "description": "Nageshwar Jyotirlinga does offer VIP darshan.",
                        "_id": "6a4e4fc569f4b9fca3fcf20e"
                    }
                ],
                "services": {
                    "items": [
                        {
                            "title": "Personal Pickup Assistance  ",
                            "description": "Pickup from nearby temple points or pre-decided locations.",
                            "_id": "69946141825bac7b57b1e6ac"
                        },
                        {
                            "title": "Crowd Management  ",
                            "description": "Guidance through the optimal entry gates to reduce waiting time.",
                            "_id": "69946141825bac7b57b1e6ad"
                        },
                        {
                            "title": "Logistical Support  ",
                            "description": "Help with locker facilities for belongings where items are restricted.",
                            "_id": "69946141825bac7b57b1e6ae"
                        },
                        {
                            "title": "Senior-Friendly Care  ",
                            "description": "Priority support ensuring elders reach comfortably with minimal strain.",
                            "_id": "69946141825bac7b57b1e6af"
                        },
                        {
                            "title": "Holistic Itinerary Guidance  ",
                            "description": "Assistance planning visits to nearby sacred sites and temples.",
                            "_id": "6996eb11ac9110bad18f3976"
                        },
                        {
                            "title": "Dedicated Darshan Assistance  ",
                            "description": "End-to-end coordination from arrival to successful darshan.",
                            "_id": "6996eb11ac9110bad18f3977"
                        }
                    ],
                    "title": "What Naman Darshan Provides",
                    "description": ""
                },
                "faqs": [
                    {
                        "question": "Is there an official VIP ticket for Nageshwar? ",
                        "answer": "The temple trust offers a Darshan Pass (approx. ₹100–₹200) during busy periods. We provide the coordination and assistance to help you obtain and utilize these facilities efficiently.\n",
                        "_id": "69806cbaec767c0a6f5c4bb5"
                    },
                    {
                        "question": "Can I touch the Shivalinga? ",
                        "answer": "Yes, Sparsh Darshan is generally allowed, but strict dress codes (Dhoti for men) apply if you are performing a formal Abhishek.\n",
                        "_id": "69806cbaec767c0a6f5c4bb6"
                    },
                    {
                        "question": "How far is Nageshwar from Dwarka city? ",
                        "answer": "It is approximately 18 km (a 30-minute drive) from the main Dwarkadhish Temple.\n",
                        "_id": "69806cbaec767c0a6f5c4bb7"
                    },
                    {
                        "question": "Is Naman Darshan temple-authorized? ",
                        "answer": "We are an independent assistance service providing end-to-end support for pilgrims.\n\n",
                        "_id": "69806cbaec767c0a6f5c4bb8"
                    },
                    {
                        "question": "Does Namandarshan provide VIP Darshan at Nageshwar Jyotirlinga?",
                        "answer": "No. Namandarshan does not provide VIP Darshan at Nageshwar Jyotirlinga. Instead, we offer Guided Darshan Assistance to help pilgrims navigate the temple procedures, manage queues efficiently, and enjoy a smooth and hassle-free darshan experience. Our service is designed to make your spiritual journey comfortable while fully respecting the temple's official rules and regulations.",
                        "_id": "6a44d3e1435f906f66cb6d6d"
                    }
                ],
                "googleMapLink": "https://maps.app.goo.gl/L95TXG2bA51XwGU36"
            }
        },
        "/darshan/dwarkadhish-darshan-vipdarshan": {
            "slug": "dwarkadhish-darshan-vipdarshan",
            "defaultData": {
                "id": 8,
                "name": "Dwarkadhish Darshan",
                "slug": "dwarkadhish-darshan-vipdarshan",
                "location": "Dwarka city, Devbhumi Dwarka district, Gujarat",
                "description": "Dwarkadhish Temple Darshan Assistance\nDwarkadhish Temple Darshan offers devotees the opportunity to seek the divine blessings of Lord Krishna at one of the most sacred Char Dham pilgrimage sites in India. The best time for Darshan is October to March, when the weather is pleasant, while Janmashtami (August–September) marks the peak pilgrimage season, drawing thousands of devotees from across the country. Our guided Darshan assistance helps visitors navigate temple procedures, local arrangements, and visit planning, ensuring a smooth, organized, and spiritually enriching pilgrimage experience.\nNamandarshan does not provide VIP Darshan. Instead, we assist devotees with guided Darshan support and complete visit coordination to help ensure an organized, hassle-free, and spiritually fulfilling pilgrimage experience in accordance with temple guidelines.",
                "seoTitle": "Dwarkadhish Darshan",
                "seoDescription": "Plan your Dwarkadhish Temple visit with trusted darshan guidance, temple timings, local support, and a smooth spiritual experience.",
                "seoKeywords": "Dwarkadhish VIP darshan, Dwarka temple booking, Dwarkadhish darshan online, priority darshan Dwarka, Dwarkadhish temple timing",
                "historyArchitectureDesc": "A visit to Shree Dwarkadhish Temple is a sacred journey into the divine kingdom of Lord Krishna, revered here as the King of Dwarka. Situated on the banks of the Gomti River near the Arabian Sea, this ancient temple is one of the Char Dham pilgrimage sites and a timeless center of devotion.\n\nDarshan follows a structured daily schedule of aartis and sevas, beginning with Mangala Darshan in the morning and concluding with Shayan Darshan at night. During festivals like Janmashtami and Kartik, the temple fills with intense devotion and large crowds. With proper timing and planning, devotees can experience a peaceful darshan and fully absorb the powerful spiritual aura of Dwarkadhish Dham.",
                "image": "https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/file-1775650163711-645013221.jpeg",
                "scheduleDescription": "",
                "scheduleNote": "Timings may change on festival days, Ekadashi, Janmashtami, or special temple occasions.",
                "schedule": [
                    {
                        "label": "Mangla Aarti",
                        "time": "6:30 AM",
                        "_id": "6979c417551f4d880a874f7a"
                    },
                    {
                        "label": "Morning Darshan",
                        "time": "7:00 AM – 12:30 PM",
                        "_id": "6979c417551f4d880a874f7b"
                    },
                    {
                        "label": "Afternoon Break",
                        "time": "12:30 PM – 5:00 PM",
                        "_id": "6979c417551f4d880a874f7c"
                    },
                    {
                        "label": "Evening Darshan",
                        "time": "5:00 PM – 9:30 PM",
                        "_id": "6979c417551f4d880a874f7d"
                    },
                    {
                        "label": "Shayan Aarti",
                        "time": "9:30 PM",
                        "_id": "69968eebac9110bad18a1bfd"
                    }
                ],
                "scheduleSummer": [],
                "scheduleWinter": [],
                "darshanOptions": [
                    {
                        "title": "General Darshan",
                        "description": "Free public entry through standard queue system",
                        "_id": "69968f80ac9110bad18a2c0f"
                    },
                    {
                        "title": "Festival Darshan",
                        "description": "Special arrangements and extended hours during major festivals",
                        "_id": "69969028ac9110bad18a346d"
                    },
                    {
                        "title": "Dhwaja Arohan Seva",
                        "description": "Sacred flag-offering ritual performed on the temple shikhar through advance booking.",
                        "_id": "69969028ac9110bad18a346e"
                    },
                    {
                        "title": "Guided Darshan Support ",
                        "description": "Assistance with darshan planning and temple visit coordination for a seamless experience.",
                        "_id": "6a1e84e0c05f29bb26dee86e"
                    },
                    {
                        "title": "VIP Darshan",
                        "description": "The Dwarkadhish Mandir does not officially offer VIP darshan. ",
                        "_id": "6a4f4ecb69f4b9fca3fd47b8"
                    }
                ],
                "services": {
                    "items": [
                        {
                            "title": "Personal Pickup Assistance",
                            "description": "Pickup from nearby temple points or pre-decided locations.",
                            "_id": "69969459ac9110bad18a71d5"
                        },
                        {
                            "title": "Crowd Management",
                            "description": "Guidance through the optimal entry gates to reduce waiting time.",
                            "_id": "69969459ac9110bad18a71d6"
                        },
                        {
                            "title": "Logistical Support",
                            "description": "Help with locker facilities for belongings where items are restricted.",
                            "_id": "69969459ac9110bad18a71d7"
                        },
                        {
                            "title": "Senior-Friendly Care",
                            "description": "Priority support ensuring elders reach comfortably with minimal strain.",
                            "_id": "69969459ac9110bad18a71d8"
                        },
                        {
                            "title": "Holistic Itinerary Guidance",
                            "description": "Assistance planning visits to nearby sacred sites and temples.",
                            "_id": "69969459ac9110bad18a71d9"
                        },
                        {
                            "title": "Dedicated Darshan Assistance",
                            "description": "End-to-end coordination from arrival to successful darshan.",
                            "_id": "69969459ac9110bad18a71da"
                        }
                    ],
                    "title": "What Naman Darshan Provides",
                    "description": ""
                },
                "faqs": [
                    {
                        "question": "Do you provide Dwarkadhish temple tickets?  ",
                        "answer": "No. We only provide darshan guidance and assistance.",
                        "_id": "6979c417551f4d880a874f76"
                    },
                    {
                        "question": "How early should I reach the temple? ",
                        "answer": " Reaching 60–90 minutes early is advisable during peak days.",
                        "_id": "6979c417551f4d880a874f78"
                    },
                    {
                        "question": "Is Naman Darshan temple-authorized?  ",
                        "answer": "We are an independent darshan assistance service.",
                        "_id": "6979c417551f4d880a874f79"
                    },
                    {
                        "question": "Can darshan be done during festivals?  ",
                        "answer": "Yes, but crowds are heavy. Advance planning helps greatly.",
                        "_id": "6996b5b2ac9110bad18c9158"
                    },
                    {
                        "question": "Is darshan assistance guaranteed ",
                        "answer": " Darshan arrangements are subject to temple policies, operational schedules, and crowd conditions. Availability may vary based on the temple's guidelines.",
                        "_id": "6a1e84e0c05f29bb26dee865"
                    },
                    {
                        "question": " Does Namandarshan provide VIP Darshan at Dwarkadhish Temple?",
                        "answer": "No. Namandarshan does not provide VIP Darshan at Dwarkadhish Temple. Instead, we offer guided Darshan assistance and complete visit coordination to help devotees enjoy a smooth, well-organized, and spiritually fulfilling pilgrimage experience while strictly adhering to the temple's guidelines and regulations.\n",
                        "_id": "6a43b5f0435f906f66ca7b94"
                    }
                ],
                "googleMapLink": "https://maps.app.goo.gl/A6BHGmwJbiEnHRkD7"
            }
        },
        "/darshan/mata-vaishno-devi-vipdarshan": {
            "slug": "mata-vaishno-devi-vipdarshan",
            "defaultData": {
                "id": 10,
                "name": "Shri Mata Vaishno Devi",
                "slug": "mata-vaishno-devi-vipdarshan",
                "location": "Katra, Reasi District, Jammu & Kashmir",
                "description": "The pilgrimage to Shri Mata Vaishno Devi is one of India's most revered spiritual journeys, attracting millions of devotees every year. The shrine remains open throughout the year (January–December), allowing pilgrims to seek the blessings of Mata Rani in every season. The best time to visit is from March to June and September to November, when the weather is pleasant. The shrine is generally open 24 hours a day, with brief closures during the morning and evening Aarti for temple rituals. \nNamandarshan does not provide VIP Darshan. Instead, we assist devotees with guided Darshan support and complete visit coordination to help ensure an organized, hassle-free, and spiritually fulfilling pilgrimage experience in accordance with shrine guidelines. \n",
                "seoTitle": "Shri Mata Vaishno Devi Darshan Assistance | Temple Visit Guidance",
                "seoDescription": "Get guided Shri Mata Vaishno Devi Darshan support with temple guidance and local coordination. Namandarshan does not provide VIP Darshan.\n\n",
                "seoKeywords": "mata vaishno devi vip darshan booking, vaishno devi darshan booking, vaishno devi vip entry, skip queue vaishno devi darshan, online darshan booking, mata rani darshan booking",
                "historyArchitectureDesc": "The sacred cave of Mata Vaishno Devi is among India’s most revered Shakti Peethas, where the Divine Mother appears not as an idol but as three natural rock Pindies symbolizing Maha Kali, Maha Lakshmi, and Maha Saraswati. This unique manifestation makes the shrine a profound center of faith and spiritual power.\n\nDarshan at the Bhawan runs continuously and pauses only during the Main Aarti held twice daily. Devotees believe a visit here fulfills heartfelt wishes and grants inner strength. Proper planning is essential to manage the trek, Bhairon Ghati ropeway, and entry sequence, ensuring a smooth, peaceful, and spiritually uplifting pilgrimage experience.",
                "image": "https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/file-1775650895364-922513537.jpeg",
                "scheduleDescription": "The Bhawan remains open 24 hours for devotees except during Aarti periods when darshan pauses briefly.",
                "scheduleNote": "",
                "schedule": [
                    {
                        "label": "Morning Darshan",
                        "time": "8:00 AM – 12:00 PM",
                        "_id": "6979c836551f4d880a8755fa"
                    },
                    {
                        "label": "Evening Darshan",
                        "time": "4:00 PM – 7:20 PM",
                        "_id": "6979c836551f4d880a8755fb"
                    },
                    {
                        "label": "General Darshan",
                        "time": "7:00 AM – 5:00 PM",
                        "_id": "6979c836551f4d880a8755fc"
                    },
                    {
                        "label": "Morning Aarti",
                        "time": "6:20 AM – 8:00 AM",
                        "_id": "6996a187ac9110bad18b3819"
                    },
                    {
                        "label": "Evening Aarti",
                        "time": "7:20 PM – 8:30 PM",
                        "_id": "6996a187ac9110bad18b381a"
                    }
                ],
                "scheduleSummer": [],
                "scheduleWinter": [],
                "darshanOptions": [
                    {
                        "title": "Special Darshan Assistance",
                        "description": "Assistance with darshan arrangements and Attka Aarti passes for eligible devotees, subject to temple authorities' guidelines and availability",
                        "_id": "6996a187ac9110bad18b381c"
                    },
                    {
                        "title": "VIP DARSHAN ",
                        "description": "Yes, Vaishno Devi offers VIP Darshan options for pilgrims, allowing for a faster and more comfortable experience during their visitYes, Vaishno Devi offers VIP Darshan options for pilgrims, allowing for a faster and more comfortable experience during their visit",
                        "_id": "6a4f505669f4b9fca3fd48c8"
                    }
                ],
                "services": {
                    "items": [
                        {
                            "title": "Personal Pickup Assistance",
                            "description": "Pickup from nearby temple points or pre-decided locations.",
                            "_id": "6996a187ac9110bad18b380c"
                        },
                        {
                            "title": "Crowd Management",
                            "description": "Guidance through the optimal entry gates to reduce waiting time.",
                            "_id": "6996a187ac9110bad18b380d"
                        },
                        {
                            "title": "Logistical Support",
                            "description": " Help with locker facilities for belongings where items are restricted.",
                            "_id": "6996a187ac9110bad18b380e"
                        },
                        {
                            "title": "Senior-Friendly Care",
                            "description": " Priority support ensuring elders reach comfortably with minimal strain.",
                            "_id": "6996a187ac9110bad18b380f"
                        },
                        {
                            "title": "Holistic Itinerary Guidance",
                            "description": " Assistance planning visits to nearby sacred sites and temples.",
                            "_id": "6996a187ac9110bad18b3810"
                        },
                        {
                            "title": "Dedicated Darshan Assistance",
                            "description": "End-to-end coordination from arrival to successful darshan.",
                            "_id": "6996a187ac9110bad18b3811"
                        }
                    ],
                    "title": "What Naman Darshan Provides"
                },
                "faqs": [
                    {
                        "question": "Do you provide Helicopter tickets? ",
                        "answer": "We provide guidance and assistance in the booking process; however, tickets are subject to official Shrine Board availability.",
                        "_id": "6979c836551f4d880a8755f6"
                    },
                    {
                        "question": "How long does the VIP assisted darshan take? ",
                        "answer": "While it depends on the day's crowd, our assistance typically reduces the waiting time by 40-60% compared to general queues.",
                        "_id": "6979c836551f4d880a8755f7"
                    },
                    {
                        "question": "Is Naman Darshan affiliated with the Shrine Board? ",
                        "answer": "No. We are an independent travel and darshan assistance service helping devotees navigate the journey smoothly.",
                        "_id": "6979c836551f4d880a8755f8"
                    },
                    {
                        "question": "Can we get assistance for Bhairon Ghati? ",
                        "answer": "Yes, we guide you through the Ropeway process to ensure you complete the mandatory Bhairon Baba Darshan after the main Bhawan visit.",
                        "_id": "6979c836551f4d880a8755f9"
                    },
                    {
                        "question": "Does Namandarshan provide VIP Darshan at Shri Mata Vaishno Devi?",
                        "answer": "No. Namandarshan does not provide VIP Darshan at Shri Mata Vaishno Devi. We offer guided Darshan assistance and complete pilgrimage coordination to help devotees enjoy a smooth, well-organized, and spiritually fulfilling visit while strictly following the shrine's rules and regulations.\n",
                        "_id": "6a43b917435f906f66ca8841"
                    }
                ],
                "googleMapLink": ""
            }
        },
        "/darshan/mahakaleshwar-jyotirlinga-ujjain-vipdarshan": {
            "slug": "mahakaleshwar-jyotirlinga-ujjain-vipdarshan",
            "defaultData": {
                "id": 56,
                "name": "Mahakaleshwar",
                "slug": "mahakaleshwar-jyotirlinga-ujjain-vipdarshan",
                "location": "Ujjain, Madhya Pradesh, India",
                "description": "Mahakaleshwar Temple Darshan allows devotees to seek the divine blessings of Lord Mahakaleshwar, one of the twelve sacred Jyotirlingas of Lord Shiva and a revered symbol of eternal power, protection, and liberation. Situated in the holy city of Ujjain, Madhya Pradesh, this ancient temple is among the most sacred Shaivite pilgrimage destinations, where millions of devotees gather to offer prayers and experience the profound spiritual presence of Mahakal.\nThe temple witnesses its highest devotee turnout during Mahashivaratri, the holy month of Shravan, Nag Panchami, Mondays, and other auspicious occasions, often resulting in longer Darshan waiting times. Devotees are encouraged to book their Darshan in advance, wherever applicable, to help ensure a more convenient and well-planned pilgrimage. Namandarshan does not provide VIP Darshan. We offer Darshan guidance and pilgrimage assistance to help devotees plan a smooth, well-organized, and spiritually enriching visit while following the temple's official guidelines.",
                "seoTitle": "Mahakaleshwar Temple Timings, Bhasma Aarti & Darshan",
                "seoDescription": "Get guided Mahakaleshwar Darshan with temple timings, Jyotirlinga visit planning and support. Namandarshan does not provide VIP Darshan.\n\n",
                "seoKeywords": "mahakaleshwar vip darshan, ujjain mahakal darshan booking, jyotirlinga mahakaleshwar darshan, skip queue mahakal darshan, ujjain temple darshan booking, online darshan booking",
                "historyArchitectureDesc": "Known as the \"Lord of Time and Death,\" Mahakal resides in a magnificent three-story temple. Darshan here is a journey through different levels of divinity, from the Mahakaleshwar Shivalinga at the base to Omkareshwar and Nagchandreshwar (opened only once a year) above.\n\nThe most coveted experience is the Bhasma Aarti, a unique ritual where the deity is worshipped with sacred ash at the break of dawn. Because this ritual and the inner sanctum access have strict dress codes and limited capacity, professional assistance is often the difference between a stressful wait and a blissful encounter with the Divine.\n",
                "image": "https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/file-1775648739130-937439999.jpg",
                "scheduleDescription": "The temple is open throughout the day, but specific rituals have fixed timings.\n",
                "scheduleNote": "Note: General darshan is open from 4:00 AM to 11:00 PM, though gates may be regulated during peak Aarti times.",
                "schedule": [
                    {
                        "label": "Bhasma Aarti ",
                        "time": "4:00 AM – 6:00 AM (Chaitra Krishna Pratipada to Ashwin Purnima), 4:00 AM to 6:00 AM (Kartik Krishna Pratipada to Phalgun Purnima)",
                        "_id": "6989ba1c7bfc8a17e023bdaf"
                    },
                    {
                        "label": "Dadyodak Aarti (Bal Bhog) ",
                        "time": "7:00 AM to 7:45 AM(Chaitra Krishna Pratipada to Ashwin Purnima),  7:30 AM to 8:15 AM(Kartik Krishna Pratipada to Phalgun Purnima)",
                        "_id": "6989ba1c7bfc8a17e023bdb0"
                    },
                    {
                        "label": "Bhog Aarti ",
                        "time": "10:00 AM to 10:45 AM(Chaitra Krishna Pratipada to Ashwin Purnima),  10:30 AM to 11:15 AM(Kartik Krishna Pratipada to Phalgun Purnima)",
                        "_id": "6989ba1c7bfc8a17e023bdb1"
                    },
                    {
                        "label": "Sandhya Aarti ",
                        "time": "7:00 PM to 7:45 PM(Chaitra Krishna Pratipada to Ashwin Purnima),  6:30 PM to 7:15 PM(Kartik Krishna Pratipada to Phalgun Purnima)",
                        "_id": "6989ba1c7bfc8a17e023bdb2"
                    },
                    {
                        "label": "Shayan Aarti ",
                        "time": "10:30 PM to 11:00 PM(Chaitra Krishna Pratipada to Ashwin Purnima),  10:30 PM to 11:00 PM(Kartik Krishna Pratipada to Phalgun Purnima)",
                        "_id": "6989ba1c7bfc8a17e023bdb3"
                    }
                ],
                "scheduleSummer": [],
                "scheduleWinter": [],
                "darshanOptions": [
                    {
                        "title": "General Darshan",
                        "description": "Free entry, but involves very long, serpentine queues (often 3+ hours).\n",
                        "_id": "6989ba1c7bfc8a17e023bdb5"
                    },
                    {
                        "title": "Sheeghra Darshan (Priority)",
                        "description": "A paid fast-track entry for those with limited time or health concerns.",
                        "_id": "6989ba1c7bfc8a17e023bdb6"
                    },
                    {
                        "title": "Garbhagriha Darshan",
                        "description": "Allows entry into the inner sanctum to touch the Jyotirlinga. This has highly limited slots and a mandatory dress code.",
                        "_id": "6989ba1c7bfc8a17e023bdb7"
                    },
                    {
                        "title": "Bhasma Aarti",
                        "description": "The most coveted ritual. Online slots open 30 days in advance and vanish within minutes.",
                        "_id": "6989ba1c7bfc8a17e023bdb8"
                    },
                    {
                        "title": "VIP Darshan",
                        "description": "\nYes, Mahakaleshwar Temple offers VIP Darshan, allowing devotees faster and more convenient access to the sanctum.",
                        "_id": "6a4f46ea69f4b9fca3fd42d2"
                    }
                ],
                "services": {
                    "title": "What Naman Darshan Provides",
                    "description": "",
                    "items": [
                        {
                            "title": "Personal Pickup Assistance  ",
                            "description": "Pickup from nearby temple points or pre-decided locations.",
                            "_id": "6989ba1c7bfc8a17e023bdb9"
                        },
                        {
                            "title": "Crowd Management  ",
                            "description": "Guidance through the optimal entry gates to reduce waiting time.",
                            "_id": "6989ba1c7bfc8a17e023bdba"
                        },
                        {
                            "title": "Logistical Support  ",
                            "description": "Help with locker facilities for belongings where items are restricted.",
                            "_id": "6989ba1c7bfc8a17e023bdbb"
                        },
                        {
                            "title": "Senior-Friendly Care  ",
                            "description": "Priority support ensuring elders reach comfortably with minimal strain.",
                            "_id": "6989ba1c7bfc8a17e023bdbc"
                        },
                        {
                            "title": "Holistic Itinerary Guidance  ",
                            "description": "Assistance planning visits to nearby sacred sites and temples.",
                            "_id": "6989ba1c7bfc8a17e023bdbd"
                        },
                        {
                            "title": "Dedicated Darshan Assistance  ",
                            "description": "End-to-end coordination from arrival to successful darshan.",
                            "_id": "6996fa39ac9110bad1907ae4"
                        }
                    ]
                },
                "faqs": [
                    {
                        "question": "Do you provide Bhasma Aarti tickets? ",
                        "answer": "No, we provide assistance with the official registration process and on-ground coordination. Tickets are issued by the Temple Management Committee.",
                        "_id": "6989ba1c7bfc8a17e023bdaa"
                    },
                    {
                        "question": "What is the difference between VIP and General Darshan? ",
                        "answer": "VIP (Sheeghra) Darshan uses a separate, fast-track queue, while General Darshan involves the public serpentine queue which can take several hours.",
                        "_id": "6989ba1c7bfc8a17e023bdab"
                    },
                    {
                        "question": "Can women attend the Bhasma Aarti? ",
                        "answer": "Yes, women can attend, though traditional customs ask them to veil their faces during a specific part of the ash application.",
                        "_id": "6989ba1c7bfc8a17e023bdac"
                    },
                    {
                        "question": "Is VIP Darshan available every day? ",
                        "answer": "Yes, but availability is limited during major festivals like Mahashivratri. Advance booking is highly recommended.",
                        "_id": "6989ba1c7bfc8a17e023bdad"
                    },
                    {
                        "question": "Does Namandarshan provide VIP Darshan at Mahakaleshwar Temple?",
                        "answer": "No. Namandarshan does not provide VIP Darshan at Mahakaleshwar Temple. We offer Darshan guidance and pilgrimage assistance to help devotees plan their visit in accordance with the temple's official guidelines.",
                        "_id": "6a44eef1435f906f66cb755c"
                    }
                ],
                "googleMapLink": "https://maps.app.goo.gl/mYazH4SZV1ofQfLQ8"
            }
        },
        "/darshan/kashi-vishwanath-temple-vipdarshan": {
            "slug": "kashi-vishwanath-temple-vipdarshan",
            "defaultData": {
                "id": 53,
                "name": "Kashi Vishwanath",
                "slug": "kashi-vishwanath-temple-vipdarshan",
                "location": " Varanasi (Kashi), Uttar Pradesh, India",
                "description": "Kashi Vishwanath Temple Darshan offers devotees the divine opportunity to worship Lord Kashi Vishwanath, one of the twelve sacred Jyotirlingas of Lord Shiva and a symbol of eternal faith and liberation. Located in the ancient city of Varanasi, the temple is revered as one of Hinduism's holiest shrines, where countless devotees arrive to seek Lord Shiva's blessings and immerse themselves in the spiritual aura of Kashi.\nThe temple is especially crowded during Mahashivaratri, the holy month of Shravan, Mondays, Kartik Purnima, Dev Deepawali, and other auspicious festivals, resulting in longer Darshan queues. Namandarshan does not provide VIP Darshan. We offer Darshan guidance and pilgrimage assistance to help devotees plan a seamless, peaceful, and spiritually enriching visit while adhering to the temple's official guidelines.",
                "seoTitle": "Kashi Vishwanath Temple Darshan Assistance | Varanasi",
                "seoDescription": "Get guided Kashi Vishwanath Darshan with temple timings, pilgrimage planning and visit support. Namandarshan does not provide VIP Darshan.\n",
                "seoKeywords": "kashi vishwanath vip darshan, varanasi temple darshan booking, shiva temple vip entry, skip queue kashi darshan, kashi temple darshan booking, online darshan booking",
                "historyArchitectureDesc": "A visit to Shri Kashi Vishwanath Temple is far more than a ritual—it is a profound spiritual encounter with Lord Shiva at one of Hinduism’s holiest Jyotirlingas. Nestled within the sacred lanes of Varanasi, the temple follows a precise cycle of daily sevas and aartis, beginning with the Mangala Aarti before sunrise and concluding with the serene Shayan Aarti at night, each filled with deep devotional significance.\n\nDarshan aligns strictly with ritual timings, pausing during offerings and resuming afterward as per tradition. On peak days like Mondays and Mahashivratri, queues may extend 2–6 hours. Sugam VIP Darshan offers smoother access, helping devotees attend key rituals such as Bhog Aarti and Saptarishi Aarti peacefully, while maintaining focus, devotion, and a powerful spiritual connection.",
                "image": "https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/file-1775655086106-973800535.jpeg",
                "scheduleDescription": "The temple follows a strictly timed Vedic ritual schedule. Public entry pauses briefly during Aartis and Bhog offerings.",
                "scheduleNote": "Early morning darshan is highly recommended for a peaceful experience.",
                "schedule": [
                    {
                        "label": "Sugam Darshan",
                        "time": "6:00 AM – 6:00 PM",
                        "_id": "6985d43c685070ac8c77c944"
                    },
                    {
                        "label": "Rudrabhishek (1 Shastri)",
                        "time": "4:00 AM – 11:00 AM",
                        "_id": "6985d43c685070ac8c77c945"
                    },
                    {
                        "label": "Mangla Aarti",
                        "time": "3:00 AM – 4:00 AM",
                        "_id": "6985d43c685070ac8c77c946"
                    },
                    {
                        "label": "Bhog / Aarti",
                        "time": "11:15 AM – 12:20 PM",
                        "_id": "6985d43c685070ac8c77c947"
                    },
                    {
                        "label": "Saptarishi Aarti",
                        "time": "7:00 PM – 8:15 PM",
                        "_id": "6985d43c685070ac8c77c948"
                    },
                    {
                        "label": "Night Shringar / Bhog Aarti",
                        "time": "9:00 PM – 10:15 PM",
                        "_id": "6985d43c685070ac8c77c949"
                    },
                    {
                        "label": "Night Shayan Aarti",
                        "time": "10:30 PM – 11:00 PM",
                        "_id": "6996a2dbac9110bad18b4105"
                    }
                ],
                "scheduleSummer": [],
                "scheduleWinter": [],
                "darshanOptions": [
                    {
                        "title": "General Darshan",
                        "description": "Standard free entry through public queue; waiting time may be longer during peak hours.",
                        "price": "",
                        "_id": "6985d43c685070ac8c77c94a"
                    },
                    {
                        "title": "Aarti Darshan",
                        "description": " Ticketed access to witness sacred rituals such as Mangla or Saptarishi Aarti.",
                        "_id": "6985d5b8685070ac8c77cb9d"
                    },
                    {
                        "title": "Sparsh Darshan",
                        "description": "Opportunity to touch the Jyotirlinga, subject to permitted timings and dress guidelines.",
                        "_id": "6985d5b8685070ac8c77cb9e"
                    },
                    {
                        "title": "Sarva Darshan",
                        "description": " (General Darshan) Regular darshan available to all devotees through the general queue at the sacred Jyotirlinga of Lord Vishwanath.\n",
                        "_id": "6a26a36db394ada7e490c9fe"
                    },
                    {
                        "title": "Sugam DarshanSugam Darshan",
                        "description": " A ticket-based darshan that enables devotees to use a faster queue line with reduced waiting time, ideal during peak hours and crowded periods.",
                        "_id": "6a26a36db394ada7e490c9ff"
                    },
                    {
                        "title": "VIP Darshan",
                        "description": "Yes, Kashi Vishwanath Temple provides VIP darshan (Sugam Darshan), which allows devotees to have a more organized and comfortable experience without long waiting times.",
                        "_id": "6a4f426469f4b9fca3fd40ac"
                    }
                ],
                "services": {
                    "title": "What Naman Darshan Provides",
                    "description": "",
                    "items": [
                        {
                            "title": "Personal Pickup Assistance",
                            "description": "Pickup from nearby temple points or pre-decided locations.",
                            "_id": "6985d5b8685070ac8c77cb8c"
                        },
                        {
                            "title": "Crowd Management",
                            "description": "Guidance through the optimal entry gates to reduce waiting time.",
                            "_id": "6985d5b8685070ac8c77cb8d"
                        },
                        {
                            "title": "Logistical Support",
                            "description": "Help with locker facilities for belongings where items are restricted.",
                            "_id": "6985d5b8685070ac8c77cb8e"
                        },
                        {
                            "title": "Senior-Friendly Care",
                            "description": "Priority support ensuring elders reach comfortably with minimal strain.",
                            "_id": "6985d5b8685070ac8c77cb8f"
                        },
                        {
                            "title": "Holistic Itinerary Guidance",
                            "description": "Assistance planning visits to nearby sacred sites and temples.",
                            "_id": "6985d7debacfea1ba6a6f826"
                        },
                        {
                            "title": "Dedicated Darshan Assistance",
                            "description": "End-to-end coordination from arrival to successful darshan.",
                            "_id": "6996a2dbac9110bad18b40f9"
                        }
                    ]
                },
                "faqs": [
                    {
                        "question": "Do you provide temple entry tickets? ",
                        "answer": "No. We provide expert guidance and on-ground assistance to help you navigate the temple’s official Sugam/VIP systems efficiently.",
                        "_id": "6985d5b8685070ac8c77cb90"
                    },
                    {
                        "question": "Is VIP Darshan available during Maha Shivratri? ",
                        "answer": "Crowds are extreme during festivals. We highly recommend booking assistance at least 15–20 days in advance for festival dates.",
                        "_id": "6985d5b8685070ac8c77cb91"
                    },
                    {
                        "question": "How long does VIP Darshan take? ",
                        "answer": "With Sugam assistance, the darshan is usually completed within 30–45 minutes, compared to several hours in the general line.",
                        "_id": "6985d5b8685070ac8c77cb92"
                    },
                    {
                        "question": "Is Naman Darshan temple-authorized? ",
                        "answer": "We are an independent devotee support service providing logistics and navigation assistance in compliance with local norms.",
                        "_id": "6985d5b8685070ac8c77cb93"
                    },
                    {
                        "question": "Does Namandarshan provide VIP Darshan at Kashi Vishwanath Temple?",
                        "answer": "No. Namandarshan does not provide VIP Darshan at Kashi Vishwanath Temple. We assist devotees with Darshan guidance and pilgrimage coordination to ensure a smooth and spiritually fulfilling temple visit in accordance with the temple's official procedures.\n",
                        "_id": "6a44dd83435f906f66cb709e"
                    }
                ],
                "googleMapLink": "https://maps.app.goo.gl/3rf6CU6XV2TxTmQk6"
            }
        },
        "/darshan/tirupati-balaji-temple-vipdarshan": {
            "slug": "tirupati-balaji-temple-vipdarshan",
            "defaultData": {
                "id": 54,
                "name": "Tirupati Balaji Temple",
                "slug": "tirupati-balaji-temple-vipdarshan",
                "location": "Tirumala, Andhra Pradesh, India",
                "description": "Tirumala Tirupati Balaji Temple Darshan  offers devotees the sacred opportunity to seek the divine blessings of Lord Venkateswara, also revered as Sri Balaji, one of the most worshipped forms of Lord Vishnu. Situated atop the holy Tirumala Hills in Andhra Pradesh, the temple is among the world's most visited pilgrimage destinations, drawing millions of devotees every year who come with faith, gratitude, and prayers for prosperity and well-being.\nThe temple experiences its highest devotee turnout during Brahmotsavam, Vaikunta Ekadashi, New Year celebrations, weekends, public holidays, and other auspicious occasions, often leading to extended Darshan waiting times. Namandarshan does not provide VIP Darshan. We offer Darshan guidance and pilgrimage assistance to help devotees plan a smooth, well-organized, and spiritually fulfilling visit while following the temple's official procedures.\n",
                "seoTitle": "Tirupati Balaji Temple Darshan Assistance | Tirumala",
                "seoDescription": "Plan your Tirupati Balaji Temple Darshan with temple timings, visit planning and guided support. Namandarshan does not provide VIP Darshan.\n\n",
                "seoKeywords": "tirupati balaji vip darshan booking, tirumala darshan booking, balaji temple vip entry, skip queue tirupati darshan, tirumala temple darshan booking, online darshan booking",
                "historyArchitectureDesc": "Perched atop the sacred Tirumala Hills in Andhra Pradesh, the Tirumala Venkateswara Temple is one of the most revered Hindu pilgrimage destinations in the world. Dedicated to Lord Venkateswara (Balaji), an incarnation of Lord Vishnu, the temple attracts millions of devotees every year who come seeking divine blessings, spiritual fulfillment, and inner peace.\nDevotees believe that a darshan of Lord Balaji helps remove obstacles, brings prosperity and well-being, fulfills sincere prayers, and grants divine grace and protection. The temple's rich traditions, powerful spiritual atmosphere, and centuries-old rituals make it a deeply cherished place of worship.\nWith Naman Darshan's assisted Tirupati darshan services, devotees can enjoy a more organized and convenient pilgrimage experience, helping them navigate the temple procedures and manage their visit more smoothly, especially during periods of high footfall.\n",
                "image": "https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/file-1775654869433-152443958.jpeg",
                "scheduleDescription": "Darshan at Tirumala operates almost throughout the day, but timings vary based on sevas, \nfestivals, and crowd levels.",
                "scheduleNote": "Darshan flow and waiting time depend heavily on crowd volume, especially on weekends and  festival days",
                "schedule": [
                    {
                        "label": "Sarva Darshan (Free Darshan)",
                        "time": "Open most of the day, subject to queue movement",
                        "_id": "69898dfb4528b8177685b3d2"
                    },
                    {
                        "label": "Sheeghra Darshan ",
                        "time": " Limited slots, faster access",
                        "_id": "69898dfb4528b8177685b3d3"
                    },
                    {
                        "label": "Divya Darshan",
                        "time": " For footpath pilgrims (Alipiri & Srivari Mettu)",
                        "_id": "69898dfb4528b8177685b3d4"
                    },
                    {
                        "label": "Suprabhatam Seva",
                        "time": "Early morning ritual (limited availability)",
                        "_id": "69898dfb4528b8177685b3d5"
                    },
                    {
                        "label": "Ekanta Seva",
                        "time": "Late night ritual",
                        "_id": "69898dfb4528b8177685b3d6"
                    }
                ],
                "scheduleSummer": [],
                "scheduleWinter": [],
                "darshanOptions": [
                    {
                        "title": "Sarva Darshan :",
                        "description": "Free darshan through long queues. Waiting time may range from several hours to over a day \nduring peak seasons.",
                        "_id": "69898dfb4528b8177685b3d7"
                    },
                    {
                        "title": "Sheeghra Darshan :",
                        "description": " Darshan option offering relatively faster access compared to Sarva Darshan",
                        "_id": "69898dfb4528b8177685b3d8"
                    },
                    {
                        "title": "Divya Darshan:",
                        "description": "Available for devotees who walk the sacred footpaths to Tirumala.",
                        "_id": "69898dfb4528b8177685b3d9"
                    },
                    {
                        "title": "Seva Darshan",
                        "description": "Special darshan linked to sevas such as Suprabhatam, Thomala, or Archana (subject to TTD \nallotment).",
                        "_id": "69898dfb4528b8177685b3da"
                    },
                    {
                        "title": "Festival Darshan",
                        "description": "Special arrangements during Brahmotsavam, Vaikunta Ekadasi, Rathasapthami, and other \nmajor events.",
                        "_id": "69898dfb4528b8177685b3db"
                    },
                    {
                        "title": "VIP Darshan",
                        "description": "The Tirupati Balaji Temple offers VIP darshan options. These include VIP Break Darshan Tickets, Srivani Trust Darshan, and NRI Darshan services.",
                        "_id": "6a4f42d069f4b9fca3fd4110"
                    }
                ],
                "services": {
                    "title": "Assisted Tirupati Balaji Darshan with Naman",
                    "description": "Tirupati is known for massive crowds and complex darshan systems. Naman Darshan helps \ndevotees navigate this smoothly.",
                    "items": [
                        {
                            "title": "Tirumala-Specific Guidance",
                            "description": "Assistance based on darshan category, reporting time, and queue allocation.",
                            "_id": "69898dfb4528b8177685b3dc"
                        },
                        {
                            "title": "On-Ground Support",
                            "description": "Help through reporting counters, waiting halls, and darshan entry points.",
                            "_id": "69898dfb4528b8177685b3dd"
                        },
                        {
                            "title": "Senior & Family Assistance",
                            "description": "Support for elderly devotees, children, and those visiting Tirumala for the first time.",
                            "_id": "69898dfb4528b8177685b3de"
                        },
                        {
                            "title": "Darshan Planning Support",
                            "description": "Advice on best days, reporting slots, and expected waiting duration.",
                            "_id": "69898dfb4528b8177685b3df"
                        },
                        {
                            "title": "End-to-End Coordination",
                            "description": "From planning your Tirupati visit to completing darshan, our team supports you throughout.",
                            "_id": "69898dfb4528b8177685b3e0"
                        }
                    ]
                },
                "faqs": [
                    {
                        "question": "Do you provide Tirupati Balaji darshan tickets?",
                        "answer": "Naman Darshan provides assistance and guidance services. Darshan tickets are governed by \ntemple authorities.",
                        "_id": "69898dfb4528b8177685b3cd"
                    },
                    {
                        "question": "Is Sheeghra Darshan guaranteed?",
                        "answer": "Darshan depends on availability and temple crowd regulations.",
                        "_id": "69898dfb4528b8177685b3ce"
                    },
                    {
                        "question": "How long does Tirupati darshan usually take?",
                        "answer": "Waiting time varies widely based on darshan type, crowd, and day of visit.",
                        "_id": "69898dfb4528b8177685b3cf"
                    },
                    {
                        "question": "Is assisted darshan helpful during Brahmotsavam?",
                        "answer": "Yes, festivals witness extremely high footfall, and guided assistance is strongly recommended.",
                        "_id": "69898dfb4528b8177685b3d0"
                    },
                    {
                        "question": "Is Naman Darshan authorized by TTD?",
                        "answer": "Naman Darshan provides independent devotee assistance services in compliance with local \nrules.",
                        "_id": "69898dfb4528b8177685b3d1"
                    },
                    {
                        "question": " Does Namandarshan provide VIP Darshan at Tirumala Tirupati Balaji Temple?",
                        "answer": "No. Namandarshan does not provide VIP Darshan at Tirumala Tirupati Balaji Temple. We offer Darshan guidance and pilgrimage assistance to help devotees plan their visit in accordance with the temple's official guidelines.\n",
                        "_id": "6a44ddf1435f906f66cb70ea"
                    }
                ],
                "googleMapLink": "https://maps.app.goo.gl/Lix4qqrRccUT1HCD8"
            }
        },
        "/darshan/bhimashankar-temple-vipdarshan": {
            "slug": "bhimashankar-temple-vipdarshan",
            "defaultData": {
                "id": 13,
                "name": "Bhimashankar Temple",
                "slug": "bhimashankar-temple-vipdarshan",
                "location": " Pune, Maharashtra",
                "description": "Experience the divine blessings of Bhimashankar Temple, one of the sacred 12 Jyotirlingas of Lord Shiva, with a peaceful and well-planned Darshan. The temple remains open throughout the year (January to December) and does not have a seasonal closure. The best time to visit is from October to February, when the weather is pleasant and ideal for pilgrimage. Devotees can opt for General Darshan, Mukh Darshan, and Seva/Puja Darshan (subject to temple administration rules and availability). \nNamandarshan does not provide VIP Darshan. Instead, we assist devotees with guided Darshan support and complete visit coordination to help ensure an organized, hassle-free, and spiritually fulfilling pilgrimage experience in accordance with temple guidelines. \n",
                "seoTitle": "Bhimashankar Jyotirlinga Darshan Assistance ",
                "seoDescription": "Get guided Bhimashankar Temple Darshan support with Jyotirlinga visit planning and local coordination. Namandarshan does not provide VIP Darshan.\n",
                "seoKeywords": "bhimashankar vip darshan booking, bhimashankar temple darshan, jyotirlinga bhimashankar darshan, skip queue bhimashankar darshan, shiva temple vip entry, online darshan booking",
                "historyArchitectureDesc": "Bhimashankar Temple, nestled in the Sahyadri hills of Maharashtra, is one of the 12 sacred Jyotirlingas of Lord Shiva. Surrounded by dense forests and serene nature, the temple offers a deeply spiritual and peaceful darshan experience for devotees from across India.\n\nNestled deep within the lush green Sahyadri ranges of Maharashtra, the temple is surrounded by mist-covered hills, dense forests, and a naturally serene atmosphere that elevates the spiritual experience of every devotee.",
                "image": "https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/file-1775651243877-423699204.jpeg",
                "scheduleDescription": "",
                "scheduleNote": "",
                "schedule": [
                    {
                        "label": "Opening Time",
                        "time": "4:30 AM",
                        "_id": "697b12473e1a46bab6e416a2"
                    },
                    {
                        "label": "Morning Darshan",
                        "time": "5:00 AM – 12:00 PM",
                        "_id": "697b12473e1a46bab6e416a3"
                    },
                    {
                        "label": "Afternoon Darshan",
                        "time": "12:30 PM – 3:00 PM",
                        "_id": "697b12473e1a46bab6e416a4"
                    },
                    {
                        "label": "Evening Darshan",
                        "time": "4:00 PM – 9:30 PM",
                        "_id": "697b12473e1a46bab6e416a5"
                    },
                    {
                        "label": "Closing Time",
                        "time": "Around 9:30 PM",
                        "_id": "697b12473e1a46bab6e416a6"
                    }
                ],
                "scheduleSummer": [],
                "scheduleWinter": [],
                "darshanOptions": [
                    {
                        "title": "Sarva Darshan (General Darshan)",
                        "description": "Regular darshan available to all devotees through the general queue.\n",
                        "_id": "6a2032c2ee758acdfe0d3f0e"
                    },
                    {
                        "title": "Special Darshan",
                        "description": "A ticketed darshan facility that allows devotees to have darshan with reduced waiting time, subject to temple guidelines.",
                        "_id": "6a2032c2ee758acdfe0d3f0f"
                    },
                    {
                        "title": "Abhishek Darshan",
                        "description": "\nDevotees may participate in or witness sacred Abhishek rituals performed for Lord Bhimashankar and receive darshan as part of the seva.",
                        "_id": "6a2032c2ee758acdfe0d3f10"
                    },
                    {
                        "title": "Festival Darshan",
                        "description": "\nSpecial darshan arrangements may be made during Mahashivaratri, Shravan month, and other major religious festivals, depending on temple administration guidelines.",
                        "_id": "6a2032c2ee758acdfe0d3f11"
                    },
                    {
                        "title": "VIP Darshan",
                        "description": "Bhimashankar Temple no longer offers VIP darshan.The Shri Bhimashankar Temple Trust has abolished VIP darshan to ensure fairness, transparency, and better crowd management",
                        "_id": "6a4f525f69f4b9fca3fd4981"
                    }
                ],
                "services": {
                    "items": []
                },
                "faqs": [
                    {
                        "question": "Is there a dress code?",
                        "answer": "Yes, traditional wear is recommended (Dhoti/Kurta for men, Saree for women).",
                        "_id": "697b12473e1a46bab6e4169b"
                    },
                    {
                        "question": "Is photography allowed?",
                        "answer": "No, photography is strictly prohibited inside the main sanctum.",
                        "_id": "697b12473e1a46bab6e4169c"
                    },
                    {
                        "question": "What is the best time to visit Bhimashankar?",
                        "answer": "The best time to visit is from September to February when the weather is pleasant. The monsoon season (June to August) offers lush green views but travel can be foggy and slippery.",
                        "_id": "697b12473e1a46bab6e4169d"
                    },
                    {
                        "question": "How much time does Darshan take?",
                        "answer": "On regular days, Darshan takes about 1-2 hours. However, on Mondays and festivals like Mahashivratri, the wait can go up to 4-6 hours. Naman Darshan helps manage this experience efficiently.",
                        "_id": "697b12473e1a46bab6e4169e"
                    },
                    {
                        "question": "Are mobile phones allowed inside?",
                        "answer": "Mobile phones and cameras are strictly prohibited inside the main sanctum (Garbhagriha). You can submit them at the locker counters near the temple entrance.",
                        "_id": "697b12473e1a46bab6e4169f"
                    },
                    {
                        "question": "Is there accommodation available near the temple?",
                        "answer": "Yes, there are Bhakta Niwas (pilgrim lodges) managed by the temple trust, as well as private hotels and resorts nearby. We can assist you in finding suitable accommodation.",
                        "_id": "697b12473e1a46bab6e416a0"
                    },
                    {
                        "question": "Is the temple accessible for senior citizens?",
                        "answer": "The temple involves some steps which can be difficult for wheelchairs. However, 'Doli' (palanquin) services are available for senior citizens and differently-abled devotees to reach the temple comfortably.",
                        "_id": "697b12473e1a46bab6e416a1"
                    },
                    {
                        "question": "Does Namandarshan provide VIP Darshan at Bhimashankar Temple?",
                        "answer": " No. Namandarshan does not provide VIP Darshan at Bhimashankar Temple. We offer guided Darshan support and complete visit coordination to help devotees enjoy a smooth, well-organized, and spiritually fulfilling temple visit while strictly adhering to the temple's rules and regulations.\n",
                        "_id": "6a43be97435f906f66ca8b29"
                    }
                ],
                "googleMapLink": ""
            }
        },
        "/darshan/kalighat-kali-temple-darshan-vipdarshan": {
            "slug": "kalighat-kali-temple-darshan-vipdarshan",
            "defaultData": {
                "id": 19,
                "name": "Kalighat Kali Temple Darshan",
                "slug": "kalighat-kali-temple-darshan-vipdarshan",
                "location": " Kolkata, West Bengal",
                "description": "Kalighat Kali Temple Darshan offers devotees the opportunity to seek the blessings of Goddess Kali at one of India's most revered Shakti Peethas in Kolkata. The temple welcomes pilgrims throughout the year, with the best time to visit being October to March, when the weather is pleasant and major festivals like Durga Puja and Kali Puja are celebrated with great devotion. The temple remains open year-round and closes only during exceptional administrative or maintenance requirements. \nNamandarshan does not provide VIP Darshan. Instead, we assist devotees with guided Darshan support and complete visit coordination to help ensure an organized, hassle-free, and spiritually fulfilling pilgrimage experience in accordance with temple guidelines. \n",
                "seoTitle": "Kalighat Kali Temple Darshan Assistance | Temple Visit Guidance",
                "seoDescription": "Experience a seamless Jagannath Puri Temple Darshan with temple timings, visit planning, local guidance, and darshan support. Namandarshan does not provide VIP Darshan.\n",
                "seoKeywords": "kalighat kali temple vip darshan, kalighat temple darshan booking, kali temple kolkata darshan, skip queue kalighat darshan, vip darshan booking, online darshan booking",
                "historyArchitectureDesc": "About Kalighat Kali Temple\nKalighat Kali Temple, located in Kolkata, West Bengal, is one of the most sacred and powerful Shakti Peethas in India. Dedicated to Goddess Kali, the fierce yet compassionate form of Divine Mother, the temple holds immense spiritual significance for devotees across the country. According to Hindu belief, the right toe of Goddess Sati fell here, making Kalighat one of the holiest pilgrimage destinations for Shakta worship.\n\nExperience divine blessings and a spiritually intense, well-guided darshan at Kalighat Kali Temple, where faith, devotion, and ancient rituals come together. The temple is known for its powerful aura, traditional tantric rituals, and continuous flow of devotees seeking protection, strength, and fulfillment of wishes. A darshan of Maa Kali at Kalighat is believed to remove negativity, fulfill heartfelt prayers, and bestow courage, prosperity, and spiritual awakening.",
                "image": "https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/file-1775652586078-570201817.jpeg",
                "scheduleDescription": "",
                "scheduleNote": "",
                "schedule": [
                    {
                        "label": "Morning Darshan",
                        "time": "5:00 AM – 2:00 PM",
                        "_id": "697dd29a514fe5beea354c2e"
                    },
                    {
                        "label": "Afternoon Break",
                        "time": " 2:00 PM – 5:00 PM (Closed)",
                        "_id": "697dd29a514fe5beea354c2f"
                    },
                    {
                        "label": "Evening Darshan",
                        "time": "5:00 PM – 10:30 PM",
                        "_id": "697dd29a514fe5beea354c30"
                    },
                    {
                        "label": "Mangala Aarti",
                        "time": "5:00 AM – 6:00 AM",
                        "_id": "697dd29a514fe5beea354c31"
                    },
                    {
                        "label": "Morning Bhog",
                        "time": " 11:00 AM – 1:00 PM",
                        "_id": "697dd29a514fe5beea354c32"
                    },
                    {
                        "label": "Sandhya Aarti",
                        "time": "Around 7:00 PM",
                        "_id": "697dd29a514fe5beea354c33"
                    },
                    {
                        "label": "Evening Bhog",
                        "time": " 8:30 PM – 9:30 PM",
                        "_id": "697dd29a514fe5beea354c34"
                    }
                ],
                "scheduleSummer": [],
                "scheduleWinter": [],
                "darshanOptions": [
                    {
                        "title": "Sarva Darshan (General Darshan)",
                        "description": "Regular darshan available to all devotees through the general queue.\n",
                        "_id": "6a2036b5ee758acdfe0d4041"
                    },
                    {
                        "title": "Special Darshan",
                        "description": "A designated darshan facility that may help devotees have darshan more conveniently during busy periods, subject to temple administration guidelines.\n",
                        "_id": "6a2036b5ee758acdfe0d4042"
                    },
                    {
                        "title": "Seva Darshan",
                        "description": "Devotees participating in special pujas, offerings, and temple rituals may receive darshan as part of their devotional experience.\n",
                        "_id": "6a2036b5ee758acdfe0d4043"
                    },
                    {
                        "title": "Festival Darshan",
                        "description": "Special darshan arrangements may be introduced during Kali Puja, Durga Puja, Navaratri, and other major religious occasions, depending on crowd and temple regulations.\n",
                        "_id": "6a2036b5ee758acdfe0d4044"
                    },
                    {
                        "title": "VIP Darshan",
                        "description": "Kalighat Kali Temple does not provide VIP darshan. The temple offers free darshan for all devotees, and any claims of a VIP darshan pass or paid entry are unofficial and not authorized by the temple authorities.",
                        "_id": "6a4f572c69f4b9fca3fd4bf2"
                    }
                ],
                "services": {
                    "items": []
                },
                "faqs": [
                    {
                        "question": " Is photography allowed?",
                        "answer": "\nNo, photography inside the main temple sanctum is strictly prohibited.\n\n",
                        "_id": "697dd29a514fe5beea354c2a"
                    },
                    {
                        "question": "What offerings can we make?",
                        "answer": "Devotees usually offer red hibiscus flowers, sweets (peda/sandesh), and incense. We can help arrange the puja thali.",
                        "_id": "697dd29a514fe5beea354c2b"
                    },
                    {
                        "question": "Is there a dress code?",
                        "answer": "Conservative clothing is recommended. Avoid shorts or sleeveless tops out of respect for the sacred place.",
                        "_id": "697dd29a514fe5beea354c2c"
                    },
                    {
                        "question": "When is the temple closed?",
                        "answer": "The temple is closed for Bhog from 2:00 PM to 5:00 PM daily. Plan your visit accordingly.\n\n",
                        "_id": "697dd29a514fe5beea354c2d"
                    },
                    {
                        "question": "Does Namandarshan provide VIP Darshan at Kalighat Kali Temple?",
                        "answer": "No. Namandarshan does not provide VIP Darshan at Kalighat Kali Temple. We assist devotees with guided Darshan support and complete visit coordination to help ensure a smooth, organized, and spiritually fulfilling temple visit while strictly adhering to the temple's rules and regulations.\n",
                        "_id": "6a44b99d435f906f66cb635a"
                    }
                ],
                "googleMapLink": "https://maps.app.goo.gl/aEfPi1AE3Zo5SZZr8"
            }
        },
        "/darshan/dakshineswar-kali-temple-darshan-vipdarshan": {
            "slug": "dakshineswar-kali-temple-darshan-vipdarshan",
            "defaultData": {
                "id": 15,
                "name": "Dakshineswar Kali Temple",
                "slug": "dakshineswar-kali-temple-darshan-vipdarshan",
                "location": "Kolkata, West Bengal",
                "description": "Dakshineswar Kali Temple, located on the banks of the Hooghly River in Kolkata, is one of India's most revered Shakti temples, dedicated to Goddess Bhavatarini Kali. The temple is closely associated with Sri Ramakrishna Paramahamsa and attracts thousands of devotees seeking blessings, peace, and spiritual fulfillment throughout the year.\nNamandarshan does not provide VIP Darshan. Instead, we assist devotees with guided Darshan support and complete visit coordination to help ensure an organized, hassle-free, and spiritually fulfilling pilgrimage experience in accordance with temple guidelines. \n",
                "seoTitle": "Dakshineswar Kali Temple Darshan Assistance ",
                "seoDescription": "Get guided Dakshineswar Kali Temple Darshan support with temple guidance, and local coordination. Namandarshan does not provide VIP Darshan.\n",
                "seoKeywords": "dakshineswar kali temple vip darshan, dakshineswar temple darshan booking, kali temple kolkata darshan, skip queue dakshineswar darshan, vip darshan booking, online darshan booking",
                "historyArchitectureDesc": "Dakshineswar Kali Temple, situated on the banks of the sacred Hooghly River in Kolkata, West Bengal, is one of India's most revered temples dedicated to Goddess Bhavatarini (Maa Kali). Built in 1855 by Rani Rashmoni, the temple is closely associated with Sri Ramakrishna Paramahamsa, who attained profound spiritual experiences here.\nThe temple complex features the main Kali shrine, twelve Shiva temples, and a Radha-Krishna temple, making it an important center of worship and devotion. Its peaceful riverside setting, devotional chants, temple bells, and daily aartis create a deeply spiritual atmosphere for devotees.\nThousands of pilgrims visit Dakshineswar each year to seek Maa Kali's blessings for protection, strength, prosperity, and inner peace. A darshan at this sacred temple is considered a spiritually uplifting experience that inspires faith, devotion, and divine connection.\n",
                "image": "https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/file-1775651547558-449488181.jpeg",
                "scheduleDescription": "",
                "scheduleNote": "",
                "schedule": [
                    {
                        "label": "Opening Time",
                        "time": " 6:00 AM",
                        "_id": "697dc3f8514fe5beea351ffe"
                    },
                    {
                        "label": "Morning Darshan",
                        "time": "6:00 AM – 12:30 PM",
                        "_id": "697dc3f8514fe5beea351fff"
                    },
                    {
                        "label": "Afternoon Break",
                        "time": "12:30 PM – 3:00 PM (Closed)",
                        "_id": "697dc3f8514fe5beea352000"
                    },
                    {
                        "label": "Evening Darshan",
                        "time": "3:00 PM – 8:30 PM",
                        "_id": "697dc3f8514fe5beea352001"
                    },
                    {
                        "label": "Closing Time",
                        "time": "8:30 PM",
                        "_id": "697dc3f8514fe5beea352002"
                    },
                    {
                        "label": "Mangal Aarti",
                        "time": "5:00 AM",
                        "_id": "697dc3f8514fe5beea352003"
                    },
                    {
                        "label": "Bhog Aarti",
                        "time": "12:00 PM",
                        "_id": "697dc3f8514fe5beea352004"
                    },
                    {
                        "label": "Sandhya Aarti",
                        "time": "6:30 PM – 7:00 PM",
                        "_id": "697dc3f8514fe5beea352005"
                    },
                    {
                        "label": "Shayan Aarti",
                        "time": "8:30 PM",
                        "_id": "697dc3f8514fe5beea352006"
                    }
                ],
                "scheduleSummer": [],
                "scheduleWinter": [],
                "darshanOptions": [
                    {
                        "title": "Sarva Darshan (General Darshan)",
                        "description": "Regular darshan available to all devotees through the general queue.",
                        "price": "",
                        "_id": "6a20343eee758acdfe0d3f80"
                    },
                    {
                        "title": "Priority Darshan",
                        "description": "A designated darshan facility that may help devotees have darshan more conveniently during busy periods, subject to temple administration guidelines.\n",
                        "_id": "6a20343eee758acdfe0d3f81"
                    },
                    {
                        "title": "Seva Darshan",
                        "description": "Devotees participating in temple rituals and special pujas may receive darshan as part of their devotional experience.\n",
                        "_id": "6a20343eee758acdfe0d3f82"
                    },
                    {
                        "title": "Festival Darshan",
                        "description": "Special darshan arrangements may be introduced during Kali Puja, Durga Puja, Sri Ramakrishna Jayanti, and other major religious occasions, depending on crowd and temple regulations.\n",
                        "_id": "6a20343eee758acdfe0d3f83"
                    },
                    {
                        "title": "VIP Darshan",
                        "description": "The Dakshineswar Kali Temple does not provide VIP darshan. All devotees follow the same general queue system, and there is no official VIP darshan facility available.",
                        "_id": "6a4f54d369f4b9fca3fd4a9c"
                    }
                ],
                "services": {
                    "items": []
                },
                "faqs": [
                    {
                        "question": "Is photography allowed?",
                        "answer": "Photography is strictly prohibited inside the main temple complex and sanctum sanctorum",
                        "_id": "697dc3f8514fe5beea351ffa"
                    },
                    {
                        "question": "What is the best time to visit?",
                        "answer": "Early morning (around 6 AM) or late evening for Aarti are the best times to avoid peak heat and crowds.",
                        "_id": "697dc3f8514fe5beea351ffb"
                    },
                    {
                        "question": "Are mobile phones allowed?",
                        "answer": "Mobile phones must be deposited at the temple counters before entering the main complex.",
                        "_id": "697dc3f8514fe5beea351ffc"
                    },
                    {
                        "question": "Is there a dress code?",
                        "answer": "Conservative and respectful attire is recommended. Avoid shorts or sleeveless clothing.",
                        "_id": "697dc3f8514fe5beea351ffd"
                    },
                    {
                        "question": " Does Namandarshan provide VIP Darshan at Dakshineswar Kali Temple?",
                        "answer": "No. Namandarshan does not provide VIP Darshan at Dakshineswar Kali Temple. We offer guided Darshan support and complete visit coordination to help devotees enjoy a smooth, well-organized, and spiritually fulfilling temple visit while strictly following the temple's rules and regulations.\n",
                        "_id": "6a43c49c435f906f66ca9272"
                    }
                ],
                "googleMapLink": "https://maps.app.goo.gl/imvCyBgBJTtTHQX39"
            }
        },
        "/darshan/divine-darshan-at-shree-krishna-janmabhoomi-vipdarshan": {
            "slug": "divine-darshan-at-shree-krishna-janmabhoomi-vipdarshan",
            "defaultData": {
                "id": 79,
                "name": "Shree Krishna Janmabhoomi",
                "slug": "divine-darshan-at-shree-krishna-janmabhoomi-vipdarshan",
                "location": "Mathura, Uttar Pradesh, India",
                "description": "Shree Krishna Janmabhoomi Darshan offers devotees the sacred blessing of visiting the divine birthplace of Lord Krishna, the Supreme Lord whose life and teachings continue to inspire millions of devotees around the world. Nestled in the holy city of Mathura, Uttar Pradesh, this revered temple marks the sacred spot where Lord Krishna manifested on Earth. Filled with profound spiritual significance, the temple draws devotees seeking the Lord's divine grace, peace, and eternal blessings. \nThe temple attracts a large number of pilgrims during Janmashtami, Holi, Radhashtami, Govardhan Puja, and other major Krishna festivals. Devotees planning their pilgrimage may arrange their darshan in advance through Naman Darshan for a more organized and convenient temple visit.\nPlease note that Naman Darshan does not provide VIP Darshan or privileged temple entry. We assist devotees with darshan guidance and pilgrimage support while ensuring that all visits are conducted in accordance with the temple's official procedures and regulations.",
                "seoTitle": "Book Krishna Janmabhoomi VIP Darshan | Naman Darshan",
                "seoDescription": "Experience Shree Krishna Janmabhoomi Darshan with temple timings, Mathura visit guidance and support. Namandarshan does not provide VIP Darshan.\n",
                "seoKeywords": "krishna janmabhoomi vip darshan, mathura temple darshan booking, krishna janmasthan darshan, skip queue janmabhoomi darshan, mathura temple visit, online darshan booking",
                "historyArchitectureDesc": "Experience the divine presence of Shree Krishna Janmabhoomi, the sacred birthplace of Lord Krishna in the holy city of Mathura. Revered as one of the most important pilgrimage sites in Hinduism, the temple complex marks the exact location where Lord Krishna was born to Devaki and Vasudeva. A visit to this sacred shrine offers devotees a profound spiritual connection to the life and teachings of Lord Krishna.\nWith Naman Darshan’s assisted services, devotees can enjoy a smooth and well-coordinated visit to the temple, especially during peak seasons and major festivals such as Janmashtami, Holi, and Radhashtami. Our support helps pilgrims focus on devotion while avoiding the challenges of long queues and crowded temple premises.",
                "image": "https://i.postimg.cc/9QKpp9JT/krishan-darshan.jpg",
                "scheduleDescription": "Note: Timings may vary during Janmashtami, Holi, and other special temple festivals.",
                "scheduleNote": "",
                "schedule": [
                    {
                        "label": "Morning Darshan ",
                        "time": "5:00 AM – 12:00 PM (Summer) / 5:30–6:00 AM – 12:00 PM (Winter)",
                        "_id": "6a2419c08fb781c189dff47d"
                    },
                    {
                        "label": "Afternoon Break",
                        "time": "12:00 PM – 4:00 PM (Summer) / 12:00 PM – 3:00 PM (Winter)",
                        "_id": "6a2419c08fb781c189dff47e"
                    },
                    {
                        "label": "Evening Darshan",
                        "time": "4:00 PM – 9:30 PM (Summer) / 3:00 PM – 8:30 PM (Winter)",
                        "_id": "6a2419c08fb781c189dff47f"
                    },
                    {
                        "label": "Mangala Aarti",
                        "time": "5:30 AM (Summer) / 6:00 AM (Winter)",
                        "_id": "6a2419c08fb781c189dff480"
                    },
                    {
                        "label": "Shringar Aarti",
                        "time": "7:30 AM – 7:40 AM",
                        "_id": "6a2419c08fb781c189dff481"
                    },
                    {
                        "label": "Rajbhog Aarti",
                        "time": "11:45 AM – 12:00 PM",
                        "_id": "6a2419c08fb781c189dff482"
                    },
                    {
                        "label": "Sandhya Aarti",
                        "time": "6:00 PM (Summer) / 5:00 PM (Winter)",
                        "_id": "6a2419c08fb781c189dff483"
                    },
                    {
                        "label": "Shayan Aarti",
                        "time": "9:15 PM (Summer) / 8:15 PM (Winter)",
                        "_id": "6a2419c08fb781c189dff484"
                    }
                ],
                "scheduleSummer": [],
                "scheduleWinter": [],
                "darshanOptions": [
                    {
                        "title": "Sarva Darshan",
                        "description": " (General Darshan) Regular darshan available to all devotees through the general queue at the sacred birthplace of Lord Krishna.\n",
                        "_id": "699ff21f74fb0103be169920"
                    },
                    {
                        "title": "Janmasthan Darshan:",
                        "description": " Devotees can visit the revered prison cell (Garbha Griha) believed to be the exact birthplace of Lord Krishna, making it one of the most significant parts of the temple complex.\n",
                        "_id": "6a2419c08fb781c189dff486"
                    },
                    {
                        "title": "Aarti Darshan",
                        "description": " Devotees may participate in Mangala Aarti, noon rituals, and evening lamp ceremony conducted at designated times throughout the day.\n",
                        "_id": "6a2419c08fb781c189dff487"
                    },
                    {
                        "title": "Seva Darshan ",
                        "description": "Devotees participating in temple sevas such as Abhishekam, Archana, and other ritual offerings may receive darshan as part of their devotional experience.\n",
                        "_id": "6a2419c08fb781c189dff489"
                    },
                    {
                        "title": "Festival Darshan",
                        "description": " Special darshan arrangements are introduced during Janmashtami, Holi, Radhashtami, and other major religious occasions, subject to temple administration guidelines.\n",
                        "_id": "6a2419c08fb781c189dff48a"
                    },
                    {
                        "title": "VIP Darshan",
                        "description": "Shree Krishna Janmabhoomi provides VIP darshan. This service allows devotees to enter the temple through a designated entrance, reducing wait times and ensuring a smoother experience.",
                        "_id": "6a4f4b1e69f4b9fca3fd4606"
                    }
                ],
                "services": {
                    "title": "Assisted Mathura Darshan with Naman",
                    "description": "Our team provides localized support to make your visit to this high-security zone stress-free.\nSecurity Protocol Guidance: Due to high security, certain items are restricted. We help you manage your belongings and navigate checks efficiently.\nCrowd Management: We assist in timing your entry to avoid the heaviest peak-hour rushes.\nGuided Storytelling: Learn about the deep history of the Keshavdeva Temple and the various excavations that revealed the site's antiquity.\nComprehensive Braj Tours: Assistance extends to nearby sites like Vishram Ghat and Dwarkadhish Temple.",
                    "items": []
                },
                "faqs": [
                    {
                        "question": "Is there an entry fee for Krishna Janmabhoomi?",
                        "answer": "No, the general entry to the temple is free for all devotees.",
                        "_id": "699ff21f74fb0103be16991b"
                    },
                    {
                        "question": "Are lockers available for my phone and bags?",
                        "answer": "Yes, the temple provides cloakroom facilities. However, during festivals, these can be very crowded. Naman Darshan can assist in managing your belongings securely.\n",
                        "_id": "699ff21f74fb0103be16991c"
                    },
                    {
                        "question": "How far is the temple from Mathura Junction?",
                        "answer": "The temple is approximately 2–3 km from the railway station. It is easily accessible by auto-rickshaws and cabs.\n\n",
                        "_id": "699ff21f74fb0103be16991d"
                    },
                    {
                        "question": "Can we visit the nearby Mosque?",
                        "answer": "The Shahi Eidgah Mosque is adjacent to the temple complex. Access is restricted and regulated by security forces; devotees usually focus their visit on the temple premises.",
                        "_id": "699ff21f74fb0103be16991e"
                    },
                    {
                        "question": "Is the temple open on festivals like Holi?",
                        "answer": "\nYes! In fact, Holi at Janmabhoomi is world-famous. Be prepared for very large crowds and vibrant celebrations.\n",
                        "_id": "699ff21f74fb0103be16991f"
                    },
                    {
                        "question": "Does Naman Darshan provide VIP Darshan at Shree Krishna Janmabhoomi?",
                        "answer": "No. Naman Darshan does not provide VIP Darshan. We offer darshan guidance and pilgrimage assistance while ensuring devotees follow the temple's official guidelines.",
                        "_id": "6a44f6bf435f906f66cb8021"
                    }
                ],
                "googleMapLink": " https://maps.app.goo.gl/1CBA6qBQb8f4E2P59  "
            }
        },
        "/darshan/mahanandi-temple-vipdarshan": {
            "slug": "mahanandi-temple-vipdarshan",
            "defaultData": {
                "id": 39,
                "name": "Mahanandi Temple",
                "slug": "mahanandi-temple-vipdarshan",
                "location": "Nallamala Hills, Andhra Pradesh",
                "description": "Mahanandi Temple is one of the most revered Lord Shiva temples in Andhra Pradesh, located amidst the scenic Nallamala Hills near Nandyal. Dating back to the 7th century, the temple is famous for its self-manifested (Swayambhu) Shiva Lingam and the crystal-clear perennial spring that fills its sacred temple tank throughout the year. As the principal shrine among the Nava Nandis, it attracts thousands of devotees seeking blessings, spiritual peace, and a holy dip in its sacred waters. The temple is generally open from 5:30 AM to 9:30 PM (with a brief afternoon break on some days). \nNamandarshan does not provide VIP Darshan. Instead, we assist devotees with guided Darshan support and complete visit coordination to help ensure an organized, hassle-free, and spiritually fulfilling pilgrimage experience in accordance with temple guidelines.",
                "seoTitle": "Mahanandi Temple Darshan Assistance | Sacred Nandi & Springs Guide",
                "seoDescription": "Get guided Mahanandi Temple Darshan with temple timings, pilgrimage planning and visit support. Namandarshan does not provide VIP Darshan.\n\n",
                "seoKeywords": "mahanandi temple vip darshan booking, mahanandi darshan, nandyal temple vip entry, skip queue mahanandi darshan, andhra temple darshan booking, online darshan booking",
                "historyArchitectureDesc": "About Mahanandi Temple\nMahanandi Temple, located in the serene Nallamala Hills of Andhra Pradesh, is one of the most ancient and powerful Shiva temples in India. Dedicated to Lord Mahanandeeshwara Swamy, this sacred shrine is also one of the revered Nava Nandi Temples and holds immense spiritual importance among Shaivite devotees.\n\nSurrounded by natural springs, lush greenery, and peaceful temple surroundings, Mahanandi Temple offers a deeply calming and divine atmosphere. Devotees believe that sincere prayers here remove obstacles, bring mental peace, and bless devotees with prosperity and health.\n\nExperience a spiritually uplifting and completely hassle-free darshan at Mahanandi Temple with Naman Darshan, where devotion meets comfort, care, and divine guidance.\n\n",
                "image": "https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/file-1775654447834-971578265.jpeg",
                "scheduleDescription": "",
                "scheduleNote": "",
                "schedule": [
                    {
                        "label": "Morning Hours",
                        "time": " 6:30 AM – 1:00 PM",
                        "_id": "69804734ca37502c0981af41"
                    },
                    {
                        "label": "Afternoon Hours",
                        "time": " 2:00 PM – 8:00 PM",
                        "_id": "69804734ca37502c0981af42"
                    },
                    {
                        "label": "No Darshan After",
                        "time": "8:00 PM",
                        "_id": "69804734ca37502c0981af43"
                    },
                    {
                        "label": "Suprabhatha Seva",
                        "time": "4:30 AM – 5:00 AM",
                        "_id": "69804734ca37502c0981af44"
                    },
                    {
                        "label": "Abhishekam",
                        "time": "5:00 AM – 5:30 AM",
                        "_id": "69804734ca37502c0981af45"
                    },
                    {
                        "label": "Maha Mangala Harathi",
                        "time": " 5:30 AM – 6:30 AM",
                        "_id": "69804734ca37502c0981af46"
                    },
                    {
                        "label": "Sarva Darshan Starts",
                        "time": "6:30 AM",
                        "_id": "69804734ca37502c0981af47"
                    },
                    {
                        "label": "Nijaroopa Darshan",
                        "time": "8:00 AM – 9:00 AM",
                        "_id": "69804734ca37502c0981af48"
                    }
                ],
                "scheduleSummer": [],
                "scheduleWinter": [],
                "darshanOptions": [
                    {
                        "title": "General Darshan (Sarva Darshan)",
                        "description": " Open access for all devotees to visit the historic temple complex and have darshan of the unique Swayambhu Linga, which is carved out of a rough rock format. Entry is free and managed through organized crowd channels.\n",
                        "_id": "6a26801f3cf246157bc2f01c"
                    },
                    {
                        "title": "Darshan Inside Sanctum (Garbhagriha Darshan) ",
                        "description": "Devotees enter the central temple chamber to pray before the dynamic deity. Unlike many traditional temples, pilgrims here are permitted to touch the sacred stone linga and offer direct prayers in a powerful spiritual atmosphere.\n",
                        "_id": "6a26801f3cf246157bc2f01d"
                    },
                    {
                        "title": "Pushkarini Parikrama Darshan",
                        "description": " Visiting the famous temple water tanks (Pushkarinis), noted for their continuous inflow of pure, crystalline water flowing from natural underground springs. Walking around or taking a holy dip in these dynamic tanks is highly sacred and typically done before or after the main darshan.\n",
                        "_id": "6a26801f3cf246157bc2f01e"
                    },
                    {
                        "title": "Morning (Abhishekam) Darshan",
                        "description": " Early morning hours offer a calm and deeply peaceful spiritual experience. Devotees can witness the daily morning Abhishekam and the first dynamic aartis of the day when crowd density is lower.\n",
                        "_id": "6a26801f3cf246157bc2f01f"
                    },
                    {
                        "title": "Evening (Pradosha Puja) Darshan",
                        "description": " The evening hours feature special ritual decorations of the deity and the main dynamic aarti. The illuminated ancient structural pillars combined with the surrounding forest backdrop create a serene and divine evening experience.\n\n",
                        "_id": "6a26801f3cf246157bc2f020"
                    },
                    {
                        "title": "VIP Darshan",
                        "description": "Mahanandi Temple does not provode VIP darshan",
                        "_id": "6a4e4c2669f4b9fca3fcefa3"
                    }
                ],
                "services": {
                    "items": []
                },
                "faqs": [
                    {
                        "question": "What is unique about this temple?",
                        "answer": "The temple is famous for its fresh water pools, called Kalyani or Pushkarini, where water flows throughout the year.",
                        "_id": "69804734ca37502c0981af3d"
                    },
                    {
                        "question": " Is there a dress code? ",
                        "answer": "Yes, traditional and decent clothing is required for entering the temple premises.\n\n",
                        "_id": "69804734ca37502c0981af3e"
                    },
                    {
                        "question": "Best time to visit?",
                        "answer": "October to March is pleasant. Mondays, Pradosham days, and Mahashivratri are highly auspicious.\n\n",
                        "_id": "69804734ca37502c0981af3f"
                    },
                    {
                        "question": "Are there specific rituals for couples?",
                        "answer": "Yes, Rudrabhishekam and Ksheerabhishekam are special rituals performed by couples.\n\n",
                        "_id": "69804734ca37502c0981af40"
                    },
                    {
                        "question": "Does Namandarshan provide VIP Darshan at Mahanandi Temple?",
                        "answer": "No. Currently, Namandarshan does not provide VIP Darshan services at Mahanandi Temple. Please check the Namandarshan platform for the latest list of supported temples and services.",
                        "_id": "6a44ca58435f906f66cb6a74"
                    }
                ],
                "googleMapLink": "https://maps.app.goo.gl/SV2iQzNs63kwN7Eb7"
            }
        }
    };


    // Dedicated SSR Migration for Chadhava page
    const chadhavaSlug = 'sri-amaralingeswara-swamy-maha-rudrabhishekam--vip-darshan-seva-chadhava';
    if (path === `/chadhava/${chadhavaSlug}`) {
        try {
            let data: any = null;
            try {
                const apiRes = await fetch(`https://api.namandarshan.com/api/chadhava/${chadhavaSlug}`, { headers: { 'Accept': 'application/json' } });
                if (apiRes.ok) {
                    const json = await apiRes.json();
                    data = json.data || json;
                }
            } catch (e) {
                console.warn(`API fetch error for chadhava: `, e);
            }

            if (!data || !data.name) {
                data = {
                    name: "Sri Amaralingeswara Swamy Maha Rudrabhishekam & VIP Darshan Seva",
                    templeName: "Sri Amaralingeswara Swamy Temple (Amararama), Amaravati, Andhra Pradesh",
                    description: "Connect with the divine energy of Lord Shiva at the legendary Amaravati Pancharama Kshetra.",
                    longDescription: "The Sri Amaralingeswara Swamy Temple, situated on the banks of the sacred Krishna River, is the foremost of the five Pancharama Kshetras.",
                    image: "https://i.postimg.cc/cJJ0813B/Screenshot-2026-03-24-131755.png",
                    tag: "Special",
                    features: [
                        "Traditional Vedic Rituals: Complete Rudrabhishekam performed by authorized temple priests.",
                        "Sankalp in Your Name: A personalized prayer with your Name, Gothra, and Nakshatra.",
                        "VIP Darshan Access: Includes VIP pass entry for a quick and peaceful viewing of the deity.",
                        "Prasadam Delivery: Home delivery of sanctified Ladoo prasad, Vibhuti, and Akshata.",
                        "Video Update: A recorded clip or photo of your personalized Sankalp ceremony."
                    ],
                    significance: [
                        { title: "Sin Removal:", description: "Taking part in rituals at this Pancharama site is said to cleanse one of lifelong sins." },
                        { title: "Health & Longevity:", description: "Lord Shiva as Amareswara (the Lord of Immortals) is the bestower of vitality and health." },
                        { title: "Family Harmony:", description: "Worshipping the divine couple, Shiva and Bala Chamundika, fosters peace and unity within the household." },
                        { title: "Spiritual Awakening:", description: "The vibration of the 15-foot Lingam is uniquely powerful for those seeking higher consciousness." }
                    ],
                    faqs: [
                        { question: "How can I book a VIP Darshan at Amaralingeswara Swamy Temple?", answer: "You can book your VIP Darshan and VIP pass through the Namandarshan portal." },
                        { question: "What is the best time to perform Rudrabhishekam at Amaravati?", answer: "The most auspicious time is during the morning hours, from 6:00 AM to 8:00 AM." },
                        { question: "Can I get the Prasad if I am unable to visit the temple physically?", answer: "Yes! When you book the Chadhawa or Seva online, our team ensures the Sankalp is performed." },
                        { question: "Why is the Shiva Lingam in Amaravati so tall?", answer: "The 15-foot marble Lingam is one of the tallest in India." },
                        { question: "Is there a specific dress code for VIP Darshan?", answer: "Yes, devotees are encouraged to wear traditional Indian attire." }
                    ],
                    seoTitle: "Amaralingeswara Swamy Temple Seva | Maha Rudrabhishekam Amaravati",
                    seoDescription: "Book Sri Amaralingeswara Swamy Maha Rudrabhishekam Seva in Amaravati Pancharama Kshetra."
                };
            }

            const parseMarkdownLinks = (text: string) => {
                if (!text) return '';
                return text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" class="text-orange-600 hover:underline">$1</a>');
            };

            const safeTitle = (data.seoTitle || `${data.name} - ${data.templeName}`).replace(/"/g, '&quot;').replace(/\n/g, ' ');
            const safeDescription = (data.seoDescription || data.description || '').substring(0, 150).replace(/"/g, '&quot;').replace(/\n/g, ' ') + '...';
            const canonicalUrl = `https://namandarshan.com${path}`;

            const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <title>${safeTitle}</title>
    <meta name="description" content="${safeDescription}" />
    <meta name="keywords" content="${data.seoKeywords || 'Chadhava, Temple Offering'}" />
    <meta property="og:title" content="${safeTitle}" />
    <meta property="og:description" content="${safeDescription}" />
    <meta property="og:image" content="${data.image || 'https://namandarshan.com/assets/logo.png'}" />
    <meta property="og:url" content="${canonicalUrl}" />
    <meta property="twitter:card" content="summary_large_image" />
    <link rel="canonical" href="${canonicalUrl}" />
    <link rel="icon" type="image/webp" href="/naman.webp" />
    <link rel="stylesheet" crossorigin href="/assets/index.css" />
</head>
<body>
    <div id="google_translate_element"></div>
    <div id="root">
        <script>
            window.__INITIAL_CHADHAVA_DATA__ = ${JSON.stringify(data)};
        </script>
        <div class="min-h-screen flex flex-col bg-background">
            <header class="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md shadow-sm safe-area-top">
                <div class="bg-primary text-primary-foreground py-1 border-b border-primary-foreground/10 text-xs md:text-sm font-medium">
                    <div class="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-2">
                        <div class="flex flex-wrap justify-center items-center gap-4">
                            <a href="tel:+919311973199" class="flex items-center gap-1.5 hover:text-white/80">+91 93119 73199</a>
                            <a href="https://wa.me/918796973199" target="_blank" rel="noopener noreferrer" class="flex items-center gap-1.5 hover:text-white/80">+91 87969 73199</a>
                            <a href="mailto:support@namandarshan.com" class="flex items-center gap-1.5 hover:text-white/80">For Grievance: support@namandarshan.com</a>
                            <a href="mailto:sales@namandarshan.com" class="flex items-center gap-1.5 hover:text-white/80">For Sales: sales@namandarshan.com</a>
                        </div>
                        <div class="flex items-center gap-3">
                            <a href="https://www.linkedin.com/company/naman-darshan/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">LinkedIn</a>
                            <a href="https://www.instagram.com/namandarshanofficial/" target="_blank" rel="noopener noreferrer" aria-label="Instagram">Instagram</a>
                            <a href="https://www.facebook.com/people/Naman-Darshan/61562897897801/" target="_blank" rel="noopener noreferrer" aria-label="Facebook">Facebook</a>
                            <a href="https://www.youtube.com/@Naman.Darshan?themeRefresh=1" target="_blank" rel="noopener noreferrer" aria-label="YouTube">YouTube</a>
                        </div>
                    </div>
                </div>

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
                            <a href="/astro-naman/kundali" class="hidden">Kundali</a>
                            <a href="/astro-naman/horoscope" class="hidden">Horoscope</a>
                            <a href="/yatra/dharamshalas" class="hidden">Dharamshalas</a>
                            <a href="/yatra/hotels" class="hidden">Hotels</a>
                            <a href="/yatra/ashrams" class="hidden">Ashrams</a>
                        </div>
                    </div>
                </div>
            </header>

            <div class="flex-grow container mx-auto px-4 md:px-8 py-8 mt-32 md:mt-44 lg:mt-48">
                <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                    <div class="flex items-center gap-2 text-sm text-muted-foreground">
                        <a href="/" class="hover:text-orange-600 transition-colors">Home</a> &gt; 
                        <a href="/chadhava" class="hover:text-orange-600 transition-colors">Chadhava</a> &gt; 
                        <span class="text-[#1a365d] font-medium">${data.name}</span>
                    </div>
                </div>

                <div class="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 mb-16">
                    <div class="space-y-8">
                        <div class="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white aspect-[4/3]">
                            <img src="${data.image}" alt="${data.name}" class="w-full h-full object-cover" />
                            ${data.tag ? `<div class="absolute top-4 right-4 bg-orange-500 text-white px-4 py-2 rounded-full text-sm font-bold shadow-lg">${data.tag}</div>` : ''}
                        </div>
                        <div>
                            <p class="text-xl text-muted-foreground leading-relaxed whitespace-pre-line mt-8">${parseMarkdownLinks(data.longDescription || data.description)}</p>
                        </div>
                    </div>

                    <div class="space-y-8">
                        <div>
                            <h1 class="font-display text-4xl md:text-5xl font-bold text-[#1a365d] leading-tight mb-6">
                                Book ${data.name} at ${data.templeName}
                            </h1>
                        </div>

                        ${data.features && data.features.length > 0 ? `
                            <div class="space-y-4">
                                <h2 class="font-display text-xl font-bold text-gray-900">What This Seva Includes</h2>
                                <div class="border border-dashed border-gray-300 rounded-xl p-6">
                                    <div class="space-y-4">
                                        ${data.features.map((f: string) => `
                                            <div class="flex items-center gap-3">
                                                <span class="text-green-600 font-bold">✓</span>
                                                <span class="text-gray-700 font-medium text-base">${f}</span>
                                            </div>
                                        `).join('')}
                                    </div>
                                </div>
                            </div>
                        ` : ''}

                        <div class="mt-8">
                            <button class="bg-[#FF7F50] hover:bg-[#FF6347] text-white rounded-full px-10 py-7 text-lg font-bold shadow-lg">
                                Book Seva Now ✨
                            </button>
                        </div>

                        ${data.significance && data.significance.length > 0 ? `
                            <div class="bg-[#FFF5F1] border-l-4 border-[#EA580C] rounded-r-xl p-6 mt-8">
                                <div class="flex items-center gap-2 mb-4">
                                    <span class="text-[#EA580C] font-bold text-2xl">ॐ</span>
                                    <h2 class="font-display text-xl font-bold text-[#9A3412]">
                                        Spiritual Significance of ${data.name}
                                    </h2>
                                </div>
                                <div class="space-y-4">
                                    ${data.significance.map((sig: any) => `
                                        <div>
                                            <p class="text-gray-700 leading-relaxed text-sm">
                                                <span class="font-bold text-gray-900">${sig.title}</span> ${sig.description}
                                            </p>
                                        </div>
                                    `).join('')}
                                </div>
                            </div>
                        ` : ''}

                        <div class="border border-dashed border-gray-200 rounded-xl p-6 mt-8">
                            <div class="grid grid-cols-3 gap-4 text-center">
                                <div class="flex flex-col items-center gap-2">
                                    <span class="text-xs md:text-sm font-bold text-gray-600">Verified Pandits</span>
                                </div>
                                <div class="flex flex-col items-center gap-2">
                                    <span class="text-xs md:text-sm font-bold text-gray-600">Live Sankalp Proof</span>
                                </div>
                                <div class="flex flex-col items-center gap-2">
                                    <span class="text-xs md:text-sm font-bold text-gray-600">100% Authentic</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="border border-dashed border-gray-300 rounded-xl p-6 md:p-8 bg-gray-50 mt-8">
                    <h2 class="font-display text-xl font-bold text-gray-900 mb-4">
                        Chadhava (Offering) Service Disclaimer
                    </h2>
                    <div class="space-y-4">
                        <div>
                            <h3 class="font-bold text-gray-900 text-sm mb-1">1. Independent Representative Service</h3>
                            <p class="text-gray-600 text-sm leading-relaxed">
                                Namandarshan is an independent, private platform that facilitates spiritual services for devotees. We are not a temple trust, nor are we affiliated with, endorsed by, or acting as official representatives of any temple administration or board.
                            </p>
                        </div>
                        <div>
                            <h3 class="font-bold text-gray-900 text-sm mb-1">2. Facilitation and Service Fees</h3>
                            <p class="text-gray-600 text-sm leading-relaxed">
                                Our Chadhava service acts strictly as a proxy, where our representatives make the offering at the temple on your behalf. The payment collected on Namandarshan includes the actual cost of the offering items (such as flowers, sweets, or garments) as well as our platform's facilitation and logistical fees.
                            </p>
                        </div>
                        <div>
                            <h3 class="font-bold text-gray-900 text-sm mb-1">3. Tax Exemptions and Receipts</h3>
                            <p class="text-gray-600 text-sm leading-relaxed">
                                Payments made for the Chadhava service through Namandarshan are for proxy facilitation and are not direct charitable donations to the temple trust. Therefore, these payments do not qualify for tax exemptions (such as Section 80G) unless explicitly stated otherwise with an official temple receipt.
                            </p>
                        </div>
                        <div>
                            <h3 class="font-bold text-gray-900 text-sm mb-1">4. Proof of Offering</h3>
                            <p class="text-gray-600 text-sm leading-relaxed">
                                While we execute every Chadhava with the utmost devotion and sincerity, temple rules often prohibit photography or videography inside the sanctum sanctorum. Consequently, Namandarshan may not always be able to provide digital media (photos/videos) as proof of the offering. We will provide updates based on our representative's confirmation of completion.
                            </p>
                        </div>
                        <div>
                            <h3 class="font-bold text-gray-900 text-sm mb-1">5. Sourcing of Chadhava Items</h3>
                            <p class="text-gray-600 text-sm leading-relaxed">
                                The items offered on your behalf are procured from local vendors surrounding the temple premises. Namandarshan ensures the items meet the standard requirements for temple offerings but does not manufacture these items.
                            </p>
                        </div>
                        <div>
                            <h3 class="font-bold text-gray-900 text-sm mb-1">6. Temple Timings and Restrictions</h3>
                            <p class="text-gray-600 text-sm leading-relaxed">
                                Chadhava executions are subject to temple operating hours, sudden administrative closures, VIP movements, or heavy crowds. In the event that an offering cannot be made on the exact requested date, Namandarshan will ensure it is completed on the next available auspicious day.
                            </p>
                        </div>
                    </div>
                </div>

                ${data.reviews && data.reviews.length > 0 ? `
                    <div class="mt-24 pt-16 border-t border-gray-100">
                        <h2 class="font-display text-3xl font-bold text-center text-gray-900 mb-12">Devotee Experiences</h2>
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                            ${data.reviews.map((r: any) => `
                                <div class="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                                    <h4 class="font-bold text-gray-900">${r.name}</h4>
                                    <p class="text-sm text-gray-500">${r.location}</p>
                                    <p class="text-gray-700 italic">"${r.comment}"</p>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                ` : ''}

                ${data.faqs && data.faqs.length > 0 ? `
                    <div class="mt-24 pt-16 border-t border-gray-100 max-w-3xl mx-auto">
                        <h2 class="font-display text-3xl font-bold text-center text-gray-900 mb-12">Common Questions About ${data.name}</h2>
                        <div class="space-y-4">
                            ${data.faqs.map((f: any) => `
                                <div class="border-b-0 mb-4 rounded-xl bg-gray-50 p-4">
                                    <h3 class="font-semibold text-gray-900 mb-2">${f.question}</h3>
                                    <div class="text-muted-foreground text-base leading-relaxed">${f.answer}</div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                ` : ''}
            </div>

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
            console.error(`SSR error for chadhava: `, e);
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
            const baseTempleName = data.name ? data.name.replace(/\s+darshan$/i, '').trim() : (config.defaultData.name ? config.defaultData.name.replace(/\s+darshan$/i, '').trim() : '');
            const safeTitle = (data.seoTitle || `${darshanName} Assistance`).replace(/"/g, '&quot;').replace(/\n/g, ' ');
            const safeDescription = (data.seoDescription || data.description || `Book your divine ${darshanName} experience.`).replace(/"/g, '&quot;').replace(/\n/g, ' ');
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

            const serializeForScript = (value: any) => {
                if (!value) return '{}';
                return JSON.stringify(value)
                    .replace(/</g, '\\u003c')
                    .replace(/>/g, '\\u003e');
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
    <script>
        window.__INITIAL_TEMPLE_DATA__ = ${serializeForScript(data)};
    </script>
</head>
<body>
    <div id="google_translate_element"></div>
    <div id="root">
        <!--
          Hand-written SEO markup, not a React render. main.tsx discards
          #seo-fallback and client-renders instead of hydrating, otherwise
          every one of these pages throws React #418 on load.
        -->
        <div id="seo-fallback">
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
        <div id="seo-fallback" class="seo-ssr-content">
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
