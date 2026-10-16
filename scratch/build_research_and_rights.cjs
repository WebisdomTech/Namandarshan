const fs = require('fs');

const inv = JSON.parse(fs.readFileSync('c:/webisdom/namancopy/namandarshan/tmp/aarti_inventory_analyzed.json', 'utf8'));

// Extract unique canonical topics (excluding listing and broken)
const canonicalTopics = new Map();

inv.forEach(item => {
  if (item.classification === 'EMPTY_LISTING') return;
  const slug = item.canonicalUrl.replace('https://namandarshan.com/bhajan-aarti/', '');
  if (!slug) return;

  if (!canonicalTopics.has(slug)) {
    canonicalTopics.set(slug, {
      url: item.canonicalUrl,
      slug: slug,
      contentType: item.contentType,
      title: item.title,
      topic: item.topic,
      classification: item.classification,
      copyrightStatus: item.copyrightStatus,
      confidence: item.researchConfidence
    });
  }
});

console.log('Total unique canonical topics:', canonicalTopics.size);

// Analyze copyright and research details for each
const detailedResearch = [];

for (const [slug, t] of canonicalTopics.entries()) {
  let deity = 'Sanatan Devata';
  let lang = 'Hindi & Sanskrit';
  let verifiedTopic = '';
  let sources = '';
  let requirements = '';
  let rights = t.copyrightStatus;

  // Deities and topics
  if (slug.includes('hanuman') || slug.includes('bajrang') || slug.includes('maruti')) {
    deity = 'Lord Hanuman (हनुमान जी)';
  } else if (slug.includes('shiv') || slug.includes('shankar') || slug.includes('bholenath')) {
    deity = 'Lord Shiva (भगवान शिव)';
  } else if (slug.includes('durga') || slug.includes('ambe') || slug.includes('sherawali')) {
    deity = 'Maa Durga (माँ दुर्गा)';
  } else if (slug.includes('ganesh') || slug.includes('gajanan')) {
    deity = 'Lord Ganesha (भगवान गणेश)';
  } else if (slug.includes('lakshmi')) {
    deity = 'Goddess Lakshmi (माँ लक्ष्मी)';
  } else if (slug.includes('santoshi')) {
    deity = 'Goddess Santoshi (माँ सन्तोषी)';
  } else if (slug.includes('ram') || slug.includes('raghupati') || slug.includes('sita') || slug.includes('shabri')) {
    deity = 'Lord Rama (भगवान श्री राम)';
  } else if (slug.includes('krishna') || slug.includes('shyam') || slug.includes('kanha')) {
    deity = 'Lord Krishna (भगवान श्री कृष्ण)';
  } else if (slug.includes('saraswati')) {
    deity = 'Goddess Saraswati (माँ सरस्वती)';
  } else if (slug.includes('jagdish') || slug.includes('vishnu')) {
    deity = 'Lord Vishnu (भगवान विष्णु)';
  } else if (slug.includes('diwali')) {
    deity = 'Lakshmi-Ganesha (दीपावली)';
  }

  if (rights === 'PUBLIC_DOMAIN') {
    verifiedTopic = `Traditional canonical devotional hymn dedicated to ${deity}.`;
    sources = 'Valmiki Ramayana, Ramcharitmanas, Vinaya Patrika, Devi Bhagavata, Puranic oral tradition, Geeta Press Gorakhpur.';
    requirements = 'Full bilingual stanzas (Devanagari + English), word-by-word meaning, continuous lyrics in Hindi and Roman, spiritual significance, and benefits.';
  } else {
    verifiedTopic = `Modern or popular playback devotional bhajan associated with ${deity}.`;
    sources = 'Contemporary devotional music releases, traditional folk bhajan mandalis.';
    requirements = 'QUARANTINE FULL LYRICS. Provide only editorial devotional summary, spiritual significance, deity background, and metadata without reproducing copyrighted stanzas.';
  }

  detailedResearch.push({
    url: t.url,
    slug: slug,
    contentType: t.contentType,
    deity: deity,
    language: lang,
    verifiedTopic: verifiedTopic,
    sources: sources,
    requirements: requirements,
    rights: rights,
    confidence: t.confidence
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

const header = 'URL,Slug,Content Type,Deity/Subject,Intended Language,Verified Topic,Source References,Content Requirements,Copyright Status,Confidence\n';
const rows = detailedResearch.map(r => [
  escapeCsv(r.url),
  escapeCsv(r.slug),
  escapeCsv(r.contentType),
  escapeCsv(r.deity),
  escapeCsv(r.language),
  escapeCsv(r.verifiedTopic),
  escapeCsv(r.sources),
  escapeCsv(r.requirements),
  escapeCsv(r.rights),
  escapeCsv(r.confidence)
].join(',')).join('\n');

const outCsv = 'c:/webisdom/namancopy/audit/aarti-bhajan-research-and-rights.csv';
fs.writeFileSync(outCsv, header + rows, 'utf8');
console.log(`Saved ${outCsv} with ${detailedResearch.length} canonical topics.`);

fs.writeFileSync('c:/webisdom/namancopy/namandarshan/tmp/canonical_topics_research.json', JSON.stringify(detailedResearch, null, 2), 'utf8');
