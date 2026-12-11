// Legacy URLs reported as 404 in the "404 Error Ipsita" sheet of the Oct 2026 SEO audit,
// mapped to the sitemap URL of the same record. Each destination is the only API record in
// its section matching the old URL's temple/product (numeric /temples/:id paths are resolved
// by API record id). Ambiguous rows are deliberately left out.
// Used by middleware.ts for 1-hop 301 redirects; keys are normalized (no trailing slash).

export const LEGACY_404_REDIRECTS: Record<string, string> = {
    // Prasadam (rows 2/4, 13/14, 108)
    '/prasadam/kashi-vishwanath': '/prasadam/kashi-vishwanath-prasad-prasadam',
    '/prasadam/mahakaleshwar-ujjain': '/prasadam/mahakaleshwar-prasad-prasadam',
    '/prasadam/jagannath-puri-khaja': '/prasadam/jagannath-puri-khaja-temple',

    // Temples (rows 32, 33, 39, 135)
    '/temples/sri-koteswara-siddeshwara-swamy-temple': '/temples/sri-trikoteswara-swamy-temple',
    '/temples/jhandewalan-mandir-delhi-temple': '/temples/jhandewalan-temple',
    '/temples/jhandewalan': '/temples/jhandewalan-temple',
    '/temples/shri-naina-devi-ji': '/temples/naina-devi-temple',
    '/temples/tirumala-venkateswara-temple': '/temples/sri-venkateswara-swami-temple',
    '/travel/sri-venkateswara-swami-temple': '/temples/sri-venkateswara-swami-temple',

    // Numeric temple ids resolved through /v1/public/temples/:id (rows 128-139)
    '/temples/7': '/temples/sri-venkateswara-swami-temple',
    '/temples/11': '/temples/ram-janmabhoomi-temple',
    '/temples/29': '/temples/sringeri-sharada-peetham-temple',
    '/temples/37': '/temples/chamundeshwari-temple',
    '/temples/38': '/temples/thillai-nataraja-temple',
    '/temples/41': '/temples/udupi-sri-krishna-matha-temple',
    '/temples/44': '/temples/parasnath-digambar-jain-temple',

    // Live darshan (row 41), same naming as /live-darshan-jagannath
    '/live-darshan-tirupati-balaji': '/live-darshan/tirupati-balaji',

    // Puja links with a stray leading space in the slug (rows 96, 98)
    '/puja/%20kotilingala-koteswara-swamy-abhisheka-vip-darshan': '/puja/kotilingala-koteswara-swamy-abhisheka-vip-darshan',
    '/puja/%20dharmasthala-shata-rudrabhisheka-vip-darshan': '/puja/dharmasthala-shata-rudrabhisheka-vip-darshan',

    // Darshan (old slugs of current darshan records)
    '/darshan/nageshwarnath-temple-ayodhya-temple': '/darshan/nageshwarnath-temple-ayodhya-darshan-assistance-vipdarshan',
    '/darshan/hanuman-garhi-temple-first-darshan-before-ram-lalla-temple': '/darshan/hanuman-garhi-temple-ayodhya-darshan-assistance-vipdarshan',
    '/darshan/hanuman-garhi-temple--first-darshan-before-ram-lalla-temple': '/darshan/hanuman-garhi-temple-ayodhya-darshan-assistance-vipdarshan',
    '/darshan/virupaksha-temple': '/darshan/virupaksha-temple-hampi-darshan-assistance-vipdarshan',
    '/darshan/shri-naina-devi-ji': '/darshan/shri-naina-devi-temple-vipdarshan',
    '/darshan/shree-somnath-jyotirlinga': '/darshan/somnath-jyotirlinga-darshan-vipdarshan',
    '/darshan/sri-punyalingeswara-swamy-kshetram-temple': '/darshan/punyalingeswara-swamy-kshetram-choutuppal-darshan-assistance-vipdarshan',
    '/darshan/udupi-sri-krishna-matha-temple': '/darshan/udupi-sri-krishna-matha-darshan-assistance-vipdarshan',
    '/darshan/udupi-sri-krishna-matha': '/darshan/udupi-sri-krishna-matha-darshan-assistance-vipdarshan',
    '/darshan/radha-raman-temple': '/darshan/radha-raman-temple-vrindavan-darshan-assistance-vipdarshan',
    '/darshan/soniji-ki-nasiyan-ajmer': '/darshan/soniji-ki-nasiyan-ajmer-darshan-assistance-vipdarshan',
    '/darshan/raghunath-temple--jammu--kashmir-temple': '/darshan/raghunath-temple-jammu-darshan-assistance-vipdarshan',
    '/darshan/shri-ram-janmabhoomi-teerth-kshetra': '/darshan/ram-mandir-darshan-vipdarshan',
    '/darshan/dwarkadhish-temple': '/darshan/dwarkadhish-darshan-vipdarshan',
    '/darshan/sanghiji-temple--temple': '/darshan/sanghiji-jain-temple-sanganer-darshan-assistance-vipdarshan',
    '/darshan/shri-nageshwar-jyotirlinga': '/darshan/nageshwar-jyotirlinga-temple-vipdarshan',
    '/darshan/guruvayur-temple': '/darshan/guruvayur-temple-darshan-assistance-vipdarshan',
    '/darshan/govind-dev-ji-temple': '/darshan/govind-dev-ji-temple-jaipur-darshan-assistance-vipdarshan',
    '/darshan/siddhivinayak-temple': '/darshan/shri-siddhivinayak-ganapati-temple-vipdarshan',
    '/darshan/jhandewalan-temple': '/darshan/jhandewalan-temple-new-delhi-darshan-assistance-vipdarshan',
    '/darshan/sri-panakala-lakshmi-narasimha-swamy': '/darshan/panakala-lakshmi-narasimha-swamy-temple-mangalagiri-darshan-assistance-vipdarshan',
    '/darshan/linga-bhairavi-temple': '/darshan/linga-bhairavi-temple-coimbatore-darshan-assistance-vipdarshan',
    '/darshan/girnar-jain-temples-junagadh': '/darshan/girnar-jain-temples-junagadh-darshan-assistance-vipdarshan',
    '/darshan/mata-tripura-sundari-temple-matabari-temple': '/darshan/tripura-sundari-temple-matabari-udaipur-darshan-assistance-vipdarshan',
    '/darshan/parasnath-digambar-jain-temple': '/darshan/parasnath-digambar-jain-temple-kolkata-darshan-assistance-vipdarshan',
    '/darshan/jal-mandir-temple': '/darshan/jal-mandir-pawapuri-darshan-assistance-vipdarshan',
    '/darshan/sacred-darshan-at-pashupatinath-temple': '/darshan/pashupatinath-temple-kathmandu-darshan-assistance-vipdarshan',
    '/darshan/shri-kshetra-dharmasthala-temple': '/darshan/shri-kshetra-dharmasthala-darshan-assistance-vipdarshan',
    '/darshan/lodhurva-jain-temple-jaisalmer': '/darshan/lodhurva-jain-temple-jaisalmer-darshan-assistance-vipdarshan',
    '/darshan/sri-malyadri-lakshmi-narasimha-swamy-temple': '/darshan/malyadri-lakshmi-narasimha-swamy-temple-malakonda-darshan-assistance-vipdarshan',
    '/darshan/kanak-bhawan--sita-ram-royal-darbar-temple': '/darshan/kanak-bhawan-ayodhya-darshan-assistance-vipdarshan',
};
