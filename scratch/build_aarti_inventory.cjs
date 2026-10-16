const fs = require('fs');
const path = require('path');

const rawUrlsData = JSON.parse(fs.readFileSync('c:/webisdom/namancopy/namandarshan/tmp/all_discovered_aarti_raw_urls.json', 'utf8'));

// Canonical public domain list
const publicDomainHymns = {
  'hanuman-chalisa-hindi-lyrics': {
    title: { hindi: 'हनुमान चालीसा', english: 'Hanuman Chalisa' },
    deity: { hindi: 'हनुमान जी', english: 'Lord Hanuman' },
    type: 'aarti',
    author: 'Goswami Tulsidas (16th Century)',
    rights: 'PUBLIC_DOMAIN'
  },
  'shri-hanuman-ji-ki-aarti-lyrics-hindi': {
    title: { hindi: 'श्री हनुमान जी की आरती (आरती कीजै हनुमान लला की)', english: 'Shri Hanuman Ji Ki Aarti (Aarti Kije Hanuman Lala Ki)' },
    deity: { hindi: 'हनुमान जी', english: 'Lord Hanuman' },
    type: 'aarti',
    author: 'Traditional (Sant Ramanand)',
    rights: 'PUBLIC_DOMAIN'
  },
  'sankat-mochan-hanuman-ashtak': {
    title: { hindi: 'संकट मोचन हनुमान अष्टक', english: 'Sankat Mochan Hanuman Ashtak' },
    deity: { hindi: 'हनुमान जी', english: 'Lord Hanuman' },
    type: 'aarti',
    author: 'Goswami Tulsidas (16th Century)',
    rights: 'PUBLIC_DOMAIN'
  },
  'shiv-chalisa': {
    title: { hindi: 'शिव चालीसा', english: 'Shiv Chalisa' },
    deity: { hindi: 'भगवान शिव', english: 'Lord Shiva' },
    type: 'aarti',
    author: 'Ayodhya Das (Traditional)',
    rights: 'PUBLIC_DOMAIN'
  },
  'शिव-जी-की-आरती–ॐ-जय-शिव-ओंकारा-Lyrics': {
    title: { hindi: 'शिव जी की आरती (ॐ जय शिव ओंकारा)', english: 'Shiv Ji Ki Aarti (Om Jai Shiv Omkara)' },
    deity: { hindi: 'भगवान शिव', english: 'Lord Shiva' },
    type: 'aarti',
    author: 'Traditional Puranic Stotra',
    rights: 'PUBLIC_DOMAIN'
  },
  'ॐ-जय-जगदीश-हरे-आरती': {
    title: { hindi: 'ॐ जय जगदीश हरे आरती', english: 'Om Jai Jagdish Hare Aarti' },
    deity: { hindi: 'भगवान विष्णु', english: 'Lord Vishnu' },
    type: 'aarti',
    author: 'Shraddha Ram Phillauri (1870)',
    rights: 'PUBLIC_DOMAIN'
  },
  'om-jai-jagdish-hare': {
    title: { hindi: 'ॐ जय जगदीश हरे आरती', english: 'Om Jai Jagdish Hare Aarti' },
    deity: { hindi: 'भगवान विष्णु', english: 'Lord Vishnu' },
    type: 'aarti',
    author: 'Shraddha Ram Phillauri (1870)',
    rights: 'PUBLIC_DOMAIN'
  },
  'shri-durga-chalisa': {
    title: { hindi: 'श्री दुर्गा चालीसा', english: 'Shri Durga Chalisa' },
    deity: { hindi: 'माँ दुर्गा', english: 'Goddess Durga' },
    type: 'aarti',
    author: 'Traditional Shakta Stotra',
    rights: 'PUBLIC_DOMAIN'
  },
  'durga-maa-jai-ambe-gauri-aarti-lyrics': {
    title: { hindi: 'जय अम्बे गौरी आरती', english: 'Jai Ambe Gauri Aarti' },
    deity: { hindi: 'माँ दुर्गा', english: 'Goddess Durga' },
    type: 'aarti',
    author: 'Traditional Folk Aarti',
    rights: 'PUBLIC_DOMAIN'
  },
  'sukhkarta-dukhharta-varta-vighnachi-lyrics-hindi': {
    title: { hindi: 'सुखकर्ता दुखहर्ता वार्ता विघ्नाची आरती', english: 'Sukhkarta Dukhharta Aarti' },
    deity: { hindi: 'भगवान गणेश', english: 'Lord Ganesha' },
    type: 'aarti',
    author: 'Samarth Ramdas (17th Century)',
    rights: 'PUBLIC_DOMAIN'
  },
  'shri-ganesh-chalisa-hindi-lyrics': {
    title: { hindi: 'श्री गणेश चालीसा', english: 'Shri Ganesh Chalisa' },
    deity: { hindi: 'भगवान गणेश', english: 'Lord Ganesha' },
    type: 'aarti',
    author: 'Traditional Ganapatya Liturgy',
    rights: 'PUBLIC_DOMAIN'
  },
  'ganesha-aarti': {
    title: { hindi: 'श्री गणेश जी की आरती (जय गणेश जय गणेश देवा)', english: 'Ganesha Aarti (Jai Ganesh Jai Ganesh Deva)' },
    deity: { hindi: 'भगवान गणेश', english: 'Lord Ganesha' },
    type: 'aarti',
    author: 'Traditional',
    rights: 'PUBLIC_DOMAIN'
  },
  'lakshmi-chalisa': {
    title: { hindi: 'श्री लक्ष्मी चालीसा', english: 'Shri Lakshmi Chalisa' },
    deity: { hindi: 'माँ लक्ष्मी', english: 'Goddess Lakshmi' },
    type: 'aarti',
    author: 'Traditional',
    rights: 'PUBLIC_DOMAIN'
  },
  'lakshmi-ji-aarti': {
    title: { hindi: 'माँ लक्ष्मी जी की आरती (ॐ जय लक्ष्मी माता)', english: 'Maa Lakshmi Ji Ki Aarti (Om Jai Lakshmi Mata)' },
    deity: { hindi: 'माँ लक्ष्मी', english: 'Goddess Lakshmi' },
    type: 'aarti',
    author: 'Traditional',
    rights: 'PUBLIC_DOMAIN'
  },
  'jai-santoshi-mata-aarti': {
    title: { hindi: 'जय सन्तोषी माता आरती', english: 'Jai Santoshi Mata Aarti' },
    deity: { hindi: 'माँ सन्तोषी', english: 'Goddess Santoshi' },
    type: 'aarti',
    author: 'Traditional Vrat Lore',
    rights: 'PUBLIC_DOMAIN'
  },
  'santoshi-mata-chalisa-lyrics-hindi-hinglish': {
    title: { hindi: 'सन्तोषी माता चालीसा', english: 'Santoshi Mata Chalisa' },
    deity: { hindi: 'माँ सन्तोषी', english: 'Goddess Santoshi' },
    type: 'aarti',
    author: 'Traditional Vrat Lore',
    rights: 'PUBLIC_DOMAIN'
  },
  'shri-ram-chalisa': {
    title: { hindi: 'श्री राम चालीसा', english: 'Shri Ram Chalisa' },
    deity: { hindi: 'भगवान श्री राम', english: 'Lord Rama' },
    type: 'aarti',
    author: 'Traditional',
    rights: 'PUBLIC_DOMAIN'
  },
  'shri-ramayan-ji-ki-aarti-lyrics': {
    title: { hindi: 'श्री रामायण जी की आरती (आरती श्री रामायण जी की)', english: 'Shri Ramayan Ji Ki Aarti' },
    deity: { hindi: 'भगवान श्री राम / श्री रामायण', english: 'Lord Rama / Ramayana' },
    type: 'aarti',
    author: 'Goswami Tulsidas Ramcharitmanas',
    rights: 'PUBLIC_DOMAIN'
  },
  'shri-ram-stuti-shri-ramachandra-kripalu-bhajman-lyrics': {
    title: { hindi: 'श्री रामचन्द्र कृपालु भजु मन', english: 'Shri Ramachandra Kripalu Bhajman' },
    deity: { hindi: 'भगवान श्री राम', english: 'Lord Rama' },
    type: 'aarti',
    author: 'Goswami Tulsidas Vinaya Patrika (16th Century)',
    rights: 'PUBLIC_DOMAIN'
  },
  'bhaye-pragat-kripala-deendayala-lyrics': {
    title: { hindi: 'भए प्रगट कृपाला दीनदयाला', english: 'Bhaye Pragat Kripala Deendayala' },
    deity: { hindi: 'भगवान श्री राम', english: 'Lord Rama' },
    type: 'bhajan',
    author: 'Goswami Tulsidas Ramcharitmanas',
    rights: 'PUBLIC_DOMAIN'
  },
  'raghupati-raghav-raja-ram-lyrics': {
    title: { hindi: 'रघुपति राघव राजा राम', english: 'Raghupati Raghav Raja Ram' },
    deity: { hindi: 'भगवान श्री राम', english: 'Lord Rama' },
    type: 'bhajan',
    author: 'Traditional (Derived from Sri Lakshmanacharya Nama Ramayana)',
    rights: 'PUBLIC_DOMAIN'
  },
  'maa-durga-ke-shaktishali-mantra-arth-aur-labh': {
    title: { hindi: 'माँ दुर्गा के शक्तिशाली मंत्र अर्थ और लाभ', english: 'Maa Durga Powerful Mantras Meaning & Benefits' },
    deity: { hindi: 'माँ दुर्गा', english: 'Goddess Durga' },
    type: 'aarti',
    author: 'Durga Saptashati (Markandeya Purana)',
    rights: 'PUBLIC_DOMAIN'
  },
  'maa-saraswati-aarti-hindi-lyrics': {
    title: { hindi: 'माँ सरस्वती जी की आरती (जय सरस्वती माता)', english: 'Maa Saraswati Ji Ki Aarti (Jai Saraswati Mata)' },
    deity: { hindi: 'माँ सरस्वती', english: 'Goddess Saraswati' },
    type: 'aarti',
    author: 'Traditional',
    rights: 'PUBLIC_DOMAIN'
  }
};

const rows = [];

for (const [url, srcList] of Object.entries(rawUrlsData)) {
  let canonicalUrl = url;
  let redirectTarget = '';
  let httpStatus = 200;
  let classification = 'MISSING_RECORD';
  let rootCause = 'Route exists; database record in aartis collection missing (API returns 404)';
  let action = 'Seed schema-matched authentic devotional content';
  let confidence = 'HIGH';
  let existingRecord = 'NO';
  let contentState = 'Aarti / Bhajan Not Found';
  let rights = 'TRADITIONAL_VERIFIED';

  // Extract slug from URL
  let parsedSlug = '';
  let isMediaAarti = false;

  if (url === 'https://namandarshan.com/bhajan-aarti') {
    canonicalUrl = 'https://namandarshan.com/bhajan-aarti';
    parsedSlug = '';
    classification = 'EMPTY_LISTING';
    rootCause = 'Database collection aartis has 0 documents; GET /api/aarti returns empty array []';
    action = 'Seed verified devotional hymns into aartis collection to populate listing';
    contentState = 'Renders "No hymns found" empty state';
    confidence = 'HIGH';
  } else if (url === 'https://namandarshan.com/media/aarti') {
    canonicalUrl = 'https://namandarshan.com/bhajan-aarti';
    redirectTarget = 'https://namandarshan.com/bhajan-aarti';
    httpStatus = 301;
    classification = 'DUPLICATE_OR_ALIAS';
    rootCause = 'Legacy category route in sitemaps.js; redirects to /bhajan-aarti';
    action = 'Preserve client-side redirect; no database record needed';
    contentState = 'Redirects';
    confidence = 'HIGH';
  } else if (url.includes('/media/aarti/')) {
    isMediaAarti = true;
    const parts = url.split('/media/aarti/');
    parsedSlug = parts[1];
    canonicalUrl = `https://namandarshan.com/bhajan-aarti/${parsedSlug}`;
    redirectTarget = canonicalUrl;
    httpStatus = 301;
    classification = 'DUPLICATE_OR_ALIAS';
    rootCause = 'Legacy route defined in backend/sitemaps.js; App.tsx redirects via ParamsRedirect to /bhajan-aarti/:slug';
    action = 'Redirects to canonical /bhajan-aarti/:slug; content managed under canonical slug';
    contentState = 'Redirects to /bhajan-aarti/' + parsedSlug;
    confidence = 'HIGH';
  } else if (url.includes('/bhajan-aarti/')) {
    const parts = url.split('/bhajan-aarti/');
    parsedSlug = parts[1];
    canonicalUrl = url;
  }

  // Handle encoding corruption or specific redirects
  if (parsedSlug && (parsedSlug.includes('%EF%BF%BD') || parsedSlug.includes('\uFFFD') || /[\uFFFD]/.test(parsedSlug))) {
    classification = 'ROUTING_ERROR';
    rootCause = 'Devanagari characters corrupted during XML sitemap generation';
    action = 'Fix sitemap generator UTF-8 encoding; redirect to valid Devanagari or Roman slug';
    contentState = 'Broken / Corrupted slug';
    confidence = 'HIGH';
  } else if (parsedSlug === 'maa-saraswati-aarti-om-jai-veene-wali') {
    canonicalUrl = 'https://namandarshan.com/bhajan-aarti/maa-saraswati-aarti-hindi-lyrics';
    redirectTarget = canonicalUrl;
    httpStatus = 301;
    classification = 'DUPLICATE_OR_ALIAS';
    rootCause = 'Hardcoded alias in ArtiDetails.tsx; redirects to maa-saraswati-aarti-hindi-lyrics';
    action = 'Preserve redirect; seed content under canonical slug maa-saraswati-aarti-hindi-lyrics';
    contentState = 'Redirects';
    confidence = 'HIGH';
  } else if (parsedSlug === 'solah-shukrawar-vidhi-anusar-lyrics') {
    canonicalUrl = 'https://namandarshan.com/bhajan-aarti';
    redirectTarget = canonicalUrl;
    httpStatus = 301;
    classification = 'DUPLICATE_OR_ALIAS';
    rootCause = 'Vrat vidhi topic previously mapped to aarti; ArtiDetails.tsx redirects to /bhajan-aarti';
    action = 'Preserve redirect to listing or blog; do not seed as aarti';
    contentState = 'Redirects to listing';
    confidence = 'HIGH';
  } else if (classification === 'MISSING_RECORD') {
    // Check rights
    if (publicDomainHymns[parsedSlug]) {
      classification = 'MISSING_RECORD';
      rights = 'PUBLIC_DOMAIN';
      action = 'Seed full authentic public-domain lyrics, bilingual title, meaning, and significance';
    } else {
      classification = 'COPYRIGHT_REVIEW';
      rights = 'MODERN_OR_FILMI_REQUIRES_REVIEW';
      rootCause = 'Modern/playback devotional song requiring copyright clearance for full lyrics';
      action = 'Quarantine full-lyrics payload; seed only editorial summary, spiritual significance, and metadata without infringing lyrics';
      confidence = 'HIGH';
    }
  }

  // Determine Title, Topic, Deity, ContentType
  let hymnInfo = publicDomainHymns[parsedSlug] || null;
  let titleStr = hymnInfo ? `${hymnInfo.title.hindi} (${hymnInfo.title.english})` : parsedSlug;
  let topicStr = parsedSlug;
  let contentType = hymnInfo ? hymnInfo.type : (parsedSlug.includes('chalisa') ? 'chalisa' : (parsedSlug.includes('bhajan') ? 'bhajan' : 'aarti'));
  let apiEndpoint = parsedSlug ? `/api/aarti/${parsedSlug}` : '/api/aarti';
  let apiStatus = parsedSlug ? 404 : 200;

  rows.push({
    url: url,
    canonicalUrl: canonicalUrl,
    slug: parsedSlug,
    contentType: contentType,
    title: titleStr,
    topic: topicStr,
    httpStatus: httpStatus,
    redirectTarget: redirectTarget,
    apiEndpoint: apiEndpoint,
    apiStatus: apiStatus,
    existingRecord: existingRecord,
    currentContentState: contentState,
    classification: classification,
    rootCause: rootCause,
    proposedAction: action,
    researchConfidence: confidence,
    copyrightStatus: rights,
    sources: srcList.join('; ')
  });
}

function escapeCsv(val) {
  if (val === null || val === undefined) return '';
  const str = String(val);
  if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
    return '"' + str.replace(/"/g, '""') + '"';
  }
  return str;
}

const csvHeader = 'URL,Canonical URL,Slug,Content Type,Title,Topic,HTTP Status,Redirect Target,API Endpoint,API Status,Existing Record,Current Content State,Classification,Root Cause,Proposed Action,Research Confidence\n';

const csvRows = rows.map(r => [
  escapeCsv(r.url),
  escapeCsv(r.canonicalUrl),
  escapeCsv(r.slug),
  escapeCsv(r.contentType),
  escapeCsv(r.title),
  escapeCsv(r.topic),
  escapeCsv(r.httpStatus),
  escapeCsv(r.redirectTarget),
  escapeCsv(r.apiEndpoint),
  escapeCsv(r.apiStatus),
  escapeCsv(r.existingRecord),
  escapeCsv(r.currentContentState),
  escapeCsv(r.classification),
  escapeCsv(r.rootCause),
  escapeCsv(r.proposedAction),
  escapeCsv(r.researchConfidence)
].join(',')).join('\n');

const outCsv = 'c:/webisdom/namancopy/audit/aarti-bhajan-url-inventory.csv';
fs.writeFileSync(outCsv, csvHeader + csvRows, 'utf8');
console.log(`Saved ${outCsv} with ${rows.length} rows.`);

// Status breakdown
const counts = {};
rows.forEach(r => counts[r.classification] = (counts[r.classification] || 0) + 1);
console.log('Classification breakdown:', counts);

// Save structured JSON for downstream scripts
fs.writeFileSync('c:/webisdom/namancopy/namandarshan/tmp/aarti_inventory_analyzed.json', JSON.stringify(rows, null, 2), 'utf8');
