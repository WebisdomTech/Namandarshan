const fs = require('fs');
const glob = require('glob');

const files = glob.sync('dist/**/*.html');
for (const file of files) {
    let route = file.replace(/^dist[\\/]/, '/').replace(/[\\/]index\.html$/, '');
    if (route === '/index.html' || route === '/') route = '/';
    else route = route.replace(/\\/g, '/'); // normalize slashes
    
    const html = fs.readFileSync(file, 'utf8');
    const canonicals = [...html.matchAll(/<link[^>]*rel="canonical"[^>]*href="([^"]*)"[^>]*>/gi)];
    
    if (canonicals.length === 1) {
        let expectedUrl = 'https://namandarshan.com' + (route === '/' ? '' : route);
        const dec = decodeURIComponent(canonicals[0][1]).replace(/\/$/, '');
        const decExp = decodeURIComponent(expectedUrl).replace(/\/$/, '');
        if (dec !== decExp) {
            console.log('Mismatch:', expectedUrl, '=>', canonicals[0][1]);
        }
    }
}
