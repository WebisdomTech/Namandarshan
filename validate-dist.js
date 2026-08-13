import fs from 'fs';
import path from 'path';

function validateHtmlFiles(directory) {
    let stats = {
        total: 0,
        passing: 0,
        failingTitle: 0,
        failingDescription: 0,
        failingCanonical: 0,
        failingMain: 0,
        duplicateMetadata: 0,
        routeMismatch: 0,
        hasFallback: 0,
        injectedMain: 0,
        nativeMain: 0,
        mainInjectionFailed: 0
    };

    const genericTitle = 'Temple Darshan Assistance & Online Puja | Naman Darshan';
    const genericDesc = 'Book VIP temple darshan, online puja booking, prasad delivery and priority entry passes for major temples in India.';

    function processDir(dir) {
        const items = fs.readdirSync(dir);
        for (const item of items) {
            const fullPath = path.join(dir, item);
            if (fs.statSync(fullPath).isDirectory()) {
                if (item !== 'assets' && item !== 'images') {
                    processDir(fullPath);
                }
            } else if (item.endsWith('.html')) {
                stats.total++;
                const html = fs.readFileSync(fullPath, 'utf8');
                
                // Get Route from path
                // Remove 'dist' and '\index.html'
                let route = fullPath.replace(/^dist[\\/]/, '/').replace(/[\\/]index\.html$/, '');
                if (route === '/index.html' || route === '/' || route === '') route = '/';
                else route = route.replace(/\\/g, '/'); // normalize slashes

                const titles = [...html.matchAll(/<title[^>]*>(.*?)<\/title>/gi)];
                const descs = [...html.matchAll(/<meta[^>]*name="description"[^>]*content="([^"]*)"[^>]*>/gi)];
                const canonicals = [...html.matchAll(/<link[^>]*rel="canonical"[^>]*href="([^"]*)"[^>]*>/gi)];
                const mains = [...html.matchAll(/<main/gi)];

                // Skip non-indexable pages from validation
                if (item === '404.html' || route === '/index') continue;

                let isFailing = false;

                if (titles.length !== 1) { stats.failingTitle++; isFailing = true; }
                if (descs.length !== 1) { stats.failingDescription++; isFailing = true; }
                if (canonicals.length !== 1) { stats.failingCanonical++; isFailing = true; }
                if (mains.length !== 1) { stats.failingMain++; isFailing = true; }
                
                if (titles.length > 1 || descs.length > 1 || canonicals.length > 1 || mains.length > 1) {
                    stats.duplicateMetadata++;
                }

                if (titles.length === 1 && titles[0][1].includes(genericTitle) && route !== '/') {
                    stats.hasFallback++;
                    isFailing = true;
                }
                
                if (descs.length === 1 && descs[0][1].includes(genericDesc) && route !== '/') {
                    stats.hasFallback++;
                    isFailing = true;
                }

                if (canonicals.length === 1) {
                    let expectedUrl = 'https://namandarshan.com' + (route === '/' ? '' : route);
                    // allow trailing slash diff
                    if (canonicals[0][1].replace(/\/$/, '') !== expectedUrl.replace(/\/$/, '')) {
                        // Wait, some routes are encoded (e.g. Hindi chars). Let's decode to compare
                        let dec = decodeURIComponent(canonicals[0][1]).replace(/\/$/, '');
                        let decExp = decodeURIComponent(expectedUrl).replace(/\/$/, '');
                        
                        // Decode HTML entities (e.g. &amp; -> &)
                        dec = dec.replace(/&amp;/g, '&');
                        decExp = decExp.replace(/&amp;/g, '&');
                        
                        if (dec !== decExp) {
                            // Check if it's a known redirect exception
                            const isRedirectMatch = (
                                route.includes('neelkanth-maha-prasad') && 
                                dec.includes('neelkanth-mahadev-temple-bhang-prasad')
                            );
                            
                            if (isRedirectMatch) {
                                // Allow this mismatch as it's a valid redirect canonicalization
                            } else {
                                stats.routeMismatch++;
                                isFailing = true;
                                console.log('  Route Mismatch:');
                                console.log('    Expected: ', decExp);
                                console.log('    Found:    ', dec);
                            }
                        }
                    }
                }

                // Check injected vs native main
                // We know my script injected '<main class="flex-grow">'
                // If it has '<main class="flex-grow container' it's native (from TempleDetails)
                if (mains.length === 1) {
                    if (html.includes('<main class="flex-grow">')) {
                        stats.injectedMain++;
                    } else {
                        stats.nativeMain++;
                    }
                }

                if (!isFailing) {
                    stats.passing++;
                } else {
                    console.log('Failed:', route);
                    if (titles.length !== 1) console.log('  Titles:', titles.length);
                    if (descs.length !== 1) console.log('  Descs:', descs.length);
                    if (canonicals.length !== 1) console.log('  Canonicals:', canonicals.length);
                    if (mains.length !== 1) console.log('  Mains:', mains.length);
                }
            }
        }
    }

    processDir(directory);
    console.log(JSON.stringify(stats, null, 2));
}

validateHtmlFiles('dist');
