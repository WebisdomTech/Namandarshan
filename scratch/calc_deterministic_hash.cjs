const fs = require('fs');
const crypto = require('crypto');
const manifest = require('c:/webisdom/namancopy/audit/aarti-bhajan-content-manifest.json');
const candidates = manifest.filter(m => (m.operationType === 'INSERT_MISSING_RECORD' || m.proposedOperation === 'INSERT_MISSING_RECORD') && m.payload);

candidates.sort((a, b) => a.slug.localeCompare(b.slug));

console.log('Total verified candidates:', candidates.length);

const slugList = candidates.map(c => c.slug);
const canonicalPayloads = candidates.map(c => ({
  slug: c.slug,
  type: c.payload.type,
  titleHi: c.payload.title.hindi,
  titleEn: c.payload.title.english,
  deityEn: c.payload.deity.english,
  sectionsCount: c.payload.sections?.length || 0,
  faqsCount: c.payload.faqs?.length || 0,
  lyricsHiLen: c.payload.lyricsHindi?.length || 0,
  lyricsRoLen: c.payload.lyricsRoman?.length || 0
}));

// Complete raw JSON string of sorted payloads for exact SHA-256
const fullPayloadsString = JSON.stringify(candidates.map(c => c.payload));
const fullSha256 = crypto.createHash('sha256').update(fullPayloadsString).digest('hex');

// Summary string hash
const summaryString = JSON.stringify(canonicalPayloads);
const summarySha256 = crypto.createHash('sha256').update(summaryString).digest('hex');

console.log('Deterministic Full Payload Hash (SHA-256):', fullSha256);
console.log('Deterministic Summary Hash (SHA-256):     ', summarySha256);
console.log('\nSorted 22 Slugs:');
slugList.forEach((s, i) => console.log(`  ${String(i + 1).padStart(2, ' ')}. ${s}`));
