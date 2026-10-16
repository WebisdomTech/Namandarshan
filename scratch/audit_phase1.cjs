const fs = require('fs');
const path = require('path');

const appTsx = fs.readFileSync('c:/webisdom/namancopy/namandarshan/src/App.tsx', 'utf8');
const routeRegex = /<Route[^>]*path=["']([^"']+)["'][^>]*element=\{<([^ />]+)/g;
const routeMatches = [...appTsx.matchAll(routeRegex)];
console.log('App.tsx Route elements count:', routeMatches.length);

const hardcodedBlogRoutes = new Map();
for (const match of routeMatches) {
    const routePath = match[1];
    const component = match[2];
    if (routePath.startsWith('/blog/') && routePath !== '/blog/:slug') {
        const slug = routePath.replace('/blog/', '');
        hardcodedBlogRoutes.set(slug, component);
    }
}
console.log('Hardcoded blog routes in App.tsx:', hardcodedBlogRoutes.size);

const sitemaps = JSON.parse(fs.readFileSync('c:/webisdom/namancopy/namandarshan/tmp/extracted_sitemap_urls.json', 'utf8'));
const blogUrls = sitemaps['sitemap-blogs.xml'] || [];

let blogInHardcoded = 0, blogInBlogTemplate = 0;
const blogTemplateSlugs = [];
for (const u of blogUrls) {
    const slug = u.replace('https://namandarshan.com/blog/', '').replace(/\/$/, '');
    if (hardcodedBlogRoutes.has(slug)) {
        blogInHardcoded++;
    } else {
        blogInBlogTemplate++;
        blogTemplateSlugs.push(slug);
    }
}
console.log('Blogs with hardcoded component in App.tsx:', blogInHardcoded);
console.log('Blogs falling into generic BlogTemplate (/blog/:slug):', blogInBlogTemplate);
console.log('Total BlogTemplate slugs count:', blogTemplateSlugs.length);
console.log('BlogTemplate slugs (first 25):', blogTemplateSlugs.slice(0, 25));

fs.writeFileSync('c:/webisdom/namancopy/namandarshan/tmp/blog_template_slugs.json', JSON.stringify(blogTemplateSlugs, null, 2));
