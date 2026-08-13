const fs = require('fs');
const glob = require('glob');

const files = glob.sync('dist/**/*.html');
for (const file of files) {
    const html = fs.readFileSync(file, 'utf8');
    const titles = [...html.matchAll(/<title[^>]*>(.*?)<\/title>/gi)];
    const descs = [...html.matchAll(/<meta[^>]*name="description"[^>]*content="([^"]*)"[^>]*>/gi)];
    const canonicals = [...html.matchAll(/<link[^>]*rel="canonical"[^>]*href="([^"]*)"[^>]*>/gi)];
    const mains = [...html.matchAll(/<main/gi)];
    
    if (titles.length > 1 || descs.length > 1 || canonicals.length > 1 || mains.length > 1) {
        console.log('Duplicate in:', file, {titles: titles.length, descs: descs.length, canonicals: canonicals.length, mains: mains.length});
    }
}
