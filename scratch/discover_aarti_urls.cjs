const fs = require('fs');
const path = require('path');

// 1. From sitemaps.js
const sitemapsJs = fs.readFileSync('c:/webisdom/namancopy/Namandarshan-Backend/api/routes/sitemaps.js', 'utf8');
const sitemapsAartiMatch = sitemapsJs.match(/router\.get\('\/sitemap-aarti\.xml'[\s\S]*?res\.send\(generateXml\(urls\)\);/);
const urlsInSitemapsJs = [];
if (sitemapsAartiMatch) {
  const matches = sitemapsAartiMatch[0].match(/https:\/\/namandarshan\.com\/[^\",\s\)]+/g);
  if (matches) urlsInSitemapsJs.push(...matches);
}
console.log('URLs in sitemaps.js /sitemap-aarti.xml:', urlsInSitemapsJs.length);

// 2. From public/sitemap-aarti.xml
const publicSitemapXml = fs.readFileSync('c:/webisdom/namancopy/namandarshan/public/sitemap-aarti.xml', 'utf8');
const publicUrls = (publicSitemapXml.match(/<loc>(.*?)<\/loc>/g) || []).map(l => l.replace(/<\/?loc>/g, ''));
console.log('URLs in public/sitemap-aarti.xml:', publicUrls.length);

// 3. From dist/sitemap-aarti.xml (if exists)
let distUrls = [];
if (fs.existsSync('c:/webisdom/namancopy/namandarshan/dist/sitemap-aarti.xml')) {
  const distXml = fs.readFileSync('c:/webisdom/namancopy/namandarshan/dist/sitemap-aarti.xml', 'utf8');
  distUrls = (distXml.match(/<loc>(.*?)<\/loc>/g) || []).map(l => l.replace(/<\/?loc>/g, ''));
}
console.log('URLs in dist/sitemap-aarti.xml:', distUrls.length);

// 4. From audit/blank-pages-content-audit.csv
const auditCsv = fs.readFileSync('c:/webisdom/namancopy/audit/blank-pages-content-audit.csv', 'utf8');
const csvAartiUrls = [];
auditCsv.split('\n').forEach(line => {
  if (line.includes('Aarti / Bhajan')) {
    const url = line.split(',')[0].replace(/^"|"$/g, '');
    csvAartiUrls.push(url);
  }
});
console.log('URLs in blank-pages-content-audit.csv for Aarti / Bhajan:', csvAartiUrls.length);

// 5. Look for any existing JSON fixtures / seed files in Namandarshan-Backend
const backendDir = 'c:/webisdom/namancopy/Namandarshan-Backend';
const files = fs.readdirSync(path.join(backendDir, 'scripts'));
console.log('Backend scripts:', files);

// Check if any aarti json exists anywhere
const searchDirs = ['c:/webisdom/namancopy/Namandarshan-Backend', 'c:/webisdom/namancopy/namandarshan'];
let foundAartiDataFiles = [];
function findFiles(dir) {
  try {
    const list = fs.readdirSync(dir);
    for (const item of list) {
      if (item === 'node_modules' || item === '.git' || item === 'dist' || item === '.next') continue;
      const full = path.join(dir, item);
      const stat = fs.statSync(full);
      if (stat.isDirectory()) {
        findFiles(full);
      } else if (item.toLowerCase().includes('arti') || item.toLowerCase().includes('bhajan')) {
        foundAartiDataFiles.push(full);
      }
    }
  } catch (e) {}
}
searchDirs.forEach(findFiles);
console.log('Files with arti or bhajan in name:', foundAartiDataFiles);
