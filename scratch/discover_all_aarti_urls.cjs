const fs = require('fs');
const path = require('path');

// Gather URLs from all sources
const sources = {};

// Source 1: public/sitemap-aarti.xml
const publicXml = fs.readFileSync('c:/webisdom/namancopy/namandarshan/public/sitemap-aarti.xml', 'utf8');
const publicUrls = (publicXml.match(/<loc>(.*?)<\/loc>/g) || []).map(l => l.replace(/<\/?loc>/g, '').trim());
publicUrls.forEach(u => {
  sources[u] = sources[u] || [];
  sources[u].push('public/sitemap-aarti.xml');
});

// Source 2: sitemaps.js
const sitemapsJs = fs.readFileSync('c:/webisdom/namancopy/Namandarshan-Backend/api/routes/sitemaps.js', 'utf8');
const sitemapsAartiMatch = sitemapsJs.match(/router\.get\('\/sitemap-aarti\.xml'[\s\S]*?res\.send\(generateXml\(urls\)\);/);
if (sitemapsAartiMatch) {
  const matches = sitemapsAartiMatch[0].match(/https:\/\/namandarshan\.com\/[^\",\s\)]+/g);
  if (matches) {
    matches.forEach(u => {
      sources[u] = sources[u] || [];
      sources[u].push('backend/sitemaps.js');
    });
  }
}

// Source 3: Listing page itself
sources['https://namandarshan.com/bhajan-aarti'] = sources['https://namandarshan.com/bhajan-aarti'] || [];
sources['https://namandarshan.com/bhajan-aarti'].push('frontend-listing-route');
sources['https://namandarshan.com/media/aarti'] = sources['https://namandarshan.com/media/aarti'] || [];
sources['https://namandarshan.com/media/aarti'].push('frontend-legacy-redirect');

// Source 4: Hardcoded in ArtiDetails.tsx redirects
const detailsRedirects = [
  'https://namandarshan.com/bhajan-aarti/maa-saraswati-aarti-om-jai-veene-wali',
  'https://namandarshan.com/bhajan-aarti/solah-shukrawar-vidhi-anusar-lyrics',
  'https://namandarshan.com/bhajan-aarti/maa-saraswati-aarti-hindi-lyrics',
  'https://namandarshan.com/bhajan-aarti/शिव-जी-की-आरती–ॐ-जय-शिव-ओंकारा-Lyrics'
];
detailsRedirects.forEach(u => {
  sources[u] = sources[u] || [];
  sources[u].push('ArtiDetails-code');
});

console.log('Total unique raw URLs discovered:', Object.keys(sources).length);
const sampleUrls = Object.keys(sources).slice(0, 15);
console.log('Sample discovered URLs:', sampleUrls);

fs.writeFileSync('c:/webisdom/namancopy/namandarshan/tmp/all_discovered_aarti_raw_urls.json', JSON.stringify(sources, null, 2), 'utf8');
