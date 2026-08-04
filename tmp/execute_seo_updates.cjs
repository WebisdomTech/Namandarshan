const fs = require('fs');
const path = require('path');

const urlPaths = fs.readFileSync('tmp/url_paths.txt', 'utf8')
  .split('\n')
  .map(l => l.trim())
  .filter(l => l)
  .filter((v, i, a) => a.indexOf(v) === i); // unique

console.log(`Processing ${urlPaths.length} URLs...`);

// 1. Update vercel.json
const vercelPath = 'vercel.json';
const vercelData = JSON.parse(fs.readFileSync(vercelPath, 'utf8'));

if (!vercelData.redirects) {
  vercelData.redirects = [];
}

const existingRedirects = new Set(vercelData.redirects.map(r => r.source));

let addedCount = 0;
for (const p of urlPaths) {
  if (!existingRedirects.has(p)) {
    vercelData.redirects.push({
      source: p,
      destination: "/api/gone"
    });
    addedCount++;
  }
}
fs.writeFileSync(vercelPath, JSON.stringify(vercelData, null, 2));
console.log(`Added ${addedCount} redirects to vercel.json.`);

// 2. Update robots.txt
const robotsPath = 'public/robots.txt';
let robotsContent = fs.readFileSync(robotsPath, 'utf8');
const disallowRule = "Disallow: /travel-category/platinum-yatra-package\nDisallow: /travel-category/platinum-yatra-package/";
if (!robotsContent.includes("Disallow: /travel-category/platinum-yatra-package")) {
  robotsContent = robotsContent.trim() + "\n" + disallowRule + "\n";
  fs.writeFileSync(robotsPath, robotsContent);
  console.log(`Added Disallow rule to robots.txt.`);
}

// 3. Update Sitemaps
const sitemaps = ['public/sitemap.xml', 'public/sitemap-yatra.xml', 'public/sitemap-livedarshan.xml'];

function removeUrlsFromSitemap(sitemapPath) {
  if (!fs.existsSync(sitemapPath)) return;
  let content = fs.readFileSync(sitemapPath, 'utf8');
  let originalLength = content.length;
  
  for (const p of urlPaths) {
    // Escape special characters in path for regex just in case, though they are mostly alphanumeric and slashes
    const escapedPath = p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    // Match <url> block containing this exact path. Assuming <loc>https://namandarshan.com/path</loc>
    const regex = new RegExp(`<url>\\s*<loc>https://namandarshan\\.com${escapedPath}</loc>[\\s\\S]*?</url>`, 'g');
    content = content.replace(regex, '');
  }
  
  if (content.length !== originalLength) {
    fs.writeFileSync(sitemapPath, content);
    console.log(`Updated sitemap: ${sitemapPath}`);
  }
}

for (const sm of sitemaps) {
  removeUrlsFromSitemap(sm);
}

console.log('SEO update script completed.');
