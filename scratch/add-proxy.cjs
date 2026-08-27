const fs = require('fs');

const path = './vercel.json';
const data = JSON.parse(fs.readFileSync(path, 'utf8'));

// Add proxy rewrite for sitemap-astro.xml
const sitemapProxy = {
  "source": "/sitemap-astro.xml",
  "destination": "https://api.namandarshan.com/sitemap-astro.xml"
};

// Insert at the beginning of rewrites to ensure it takes precedence
if (!data.rewrites.find(r => r.source === '/sitemap-astro.xml')) {
    data.rewrites.unshift(sitemapProxy);
    fs.writeFileSync(path, JSON.stringify(data, null, 2));
    console.log("Added sitemap-astro.xml proxy to vercel.json");
} else {
    console.log("Already exists");
}
