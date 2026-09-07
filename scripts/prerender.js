import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import http from 'http';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const outDir = path.resolve(__dirname, '../dist');

// Serve the dist directory statically, imitating Vercel/Vite fallback routing
function startStaticServer(port) {
    return new Promise((resolve) => {
        const server = http.createServer((req, res) => {
            let urlPath = req.url.split('?')[0];
            let filePath = path.join(outDir, urlPath);

            // Handle SPA routing: if file doesn't exist, serve fallback.html
            if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
                filePath = path.join(outDir, 'fallback.html');
            }

            const mimeTypes = {
                '.html': 'text/html',
                '.js': 'text/javascript',
                '.css': 'text/css',
                '.json': 'application/json',
                '.png': 'image/png',
                '.jpg': 'image/jpg',
                '.svg': 'image/svg+xml'
            };

            if (fs.existsSync(filePath)) {
                const ext = path.extname(filePath).toLowerCase();
                const contentType = mimeTypes[ext] || 'application/octet-stream';
                res.writeHead(200, { 'Content-Type': contentType });
                res.end(fs.readFileSync(filePath));
            } else {
                res.writeHead(404);
                res.end('Not Found');
            }
        });
        server.listen(port, () => resolve(server));
    });
}

async function fetchSitemapUrls() {
    console.log("Fetching sitemap index from https://namandarshan.com/sitemap.xml ...");
    const res = await fetch('https://namandarshan.com/sitemap.xml');
    const xml = await res.text();
    // Find all <sitemap> or <loc> elements
    const locRegex = /<loc>(.*?)<\/loc>/g;
    let match;
    const urls = new Set();
    const childSitemaps = [];

    while ((match = locRegex.exec(xml)) !== null) {
        const url = match[1];
        if (url.endsWith('.xml')) {
            childSitemaps.push(url);
        } else {
            urls.add(url);
        }
    }

    for (const childUrl of childSitemaps) {
        // Allowed puja sitemap to be fetched

        console.log(`Fetching child sitemap: ${childUrl} ...`);
        try {
            const childRes = await fetch(childUrl);
            const childXml = await childRes.text();
            let childMatch;
            while ((childMatch = locRegex.exec(childXml)) !== null) {
                urls.add(childMatch[1]);
            }
        } catch (e) {
            console.warn(`Failed to fetch child sitemap ${childUrl}:`, e.message);
        }
    }

    // Filter valid routes
    const validRoutes = [];
    for (let fullUrl of urls) {
        try {
            const parsed = new URL(fullUrl);
            const route = parsed.pathname;

            // Exclude rules
            if (route.match(/\.(jpg|png|webp|xml|txt)$/)) continue; // Exclude static assets
            if (route === '' || route === '/index') continue; // Exclude blank/alias routes

            validRoutes.push(route);
        } catch (e) { }
    }

    return validRoutes;
}

// Serialize JSON for an inline <script> without letting it break out of the tag.
function serializeForScript(value) {
    return JSON.stringify(value)
        .replace(/</g, '\\u003c')
        .replace(/>/g, '\\u003e');
}

// Inline the API payload the page just fetched, so that on the next visit the
// client's *first* render already has the data and matches this markup.
// It goes in <head>, outside #root, so it is not part of the hydrated tree.
function injectInitialData(html, data) {
    if (!data) return html;
    if (html.includes('__INITIAL_TEMPLE_DATA__')) return html;

    const script = `<script>window.__INITIAL_TEMPLE_DATA__ = ${serializeForScript(data)};</script>`;
    if (html.includes('</head>')) {
        // Replacer function, not a string: `$&`/`` $` ``/`$'` occurring in the
        // temple copy would otherwise be expanded as replacement patterns.
        return html.replace('</head>', () => `${script}\n</head>`);
    }
    return script + html;
}

function cleanHtml(html) {
    // Ensure exactly ONE <title>
    const titles = [...html.matchAll(/<title[^>]*>.*?<\/title>/g)];
    if (titles.length > 1) {
        // Keep the last one (React Helmet appends to the end)
        const correctTitle = titles[titles.length - 1][0];
        html = html.replace(/<title[^>]*>.*?<\/title>/g, '');
        html = html.replace('</head>', `${correctTitle}\n</head>`);
    }

    // Ensure exactly ONE <meta name="description">
    const descriptions = [...html.matchAll(/<meta[^>]*name="description"[^>]*>/g)];
    if (descriptions.length > 1) {
        // Find the one controlled by helmet (has data-rh) or just take the last one
        const correctDesc = descriptions.find(d => d[0].includes('data-rh="true"'))?.[0] || descriptions[descriptions.length - 1][0];
        html = html.replace(/<meta[^>]*name="description"[^>]*>/g, '');
        html = html.replace('</head>', `${correctDesc}\n</head>`);
    }

    // Ensure exactly ONE <link rel="canonical">
    const canonicals = [...html.matchAll(/<link[^>]*rel="canonical"[^>]*>/g)];
    if (canonicals.length > 1) {
        const correctCanonical = canonicals[canonicals.length - 1][0];
        html = html.replace(/<link[^>]*rel="canonical"[^>]*>/g, '');
        html = html.replace('</head>', `${correctCanonical}\n</head>`);
    }

    // Ensure exactly ONE <main> tag around the primary content
    const mainMatches = html.match(/<main/g);
    if (!mainMatches || mainMatches.length === 0) {
        // Find the boundary between Header and Footer
        const headerEnd = html.indexOf('</header>');
        const footerStart = html.indexOf('<footer');

        if (headerEnd !== -1 && footerStart !== -1 && footerStart > headerEnd) {
            const before = html.substring(0, headerEnd + 9);
            const content = html.substring(headerEnd + 9, footerStart);
            const after = html.substring(footerStart);

            html = before + '<main class="flex-grow">' + content + '</main>' + after;
        } else {
            // Fallback: If no header/footer, wrap contents of <div id="root">
            const rootStart = html.indexOf('<div id="root">');
            if (rootStart !== -1) {
                const before = html.substring(0, rootStart + 15);
                const after = html.substring(rootStart + 15);
                const closingDiv = after.lastIndexOf('</div>');
                if (closingDiv !== -1) {
                    const content = after.substring(0, closingDiv);
                    const finalAfter = after.substring(closingDiv);
                    html = before + '<main class="flex-grow">' + content + '</main>' + finalAfter;
                }
            }
        }
    }

    // Remove any leftover fallback main tag in the head or early body
    // (Wait, the above logic handles it if there was NO main. If there was a main, we leave it).
    // The problem is if the fallback main is STILL THERE. But React usually destroys it.

    return html;
}

async function runPrerender() {
    const port = 5173;
    console.log(`\nStarting static server on port ${port}...`);
    const server = await startStaticServer(port);

    // Copy the base index.html to fallback.html for SPA routing before we overwrite it
    fs.copyFileSync(path.join(outDir, 'index.html'), path.join(outDir, 'fallback.html'));

    const baseUrl = `http://localhost:${port}`;

    const routes = await fetchSitemapUrls();
    console.log(`\nDiscovered ${routes.length} valid routes to prerender.\n`);

    console.log("Starting Playwright...");
    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext();
    const page = await context.newPage();

    let successCount = 0;
    let failCount = 0;
    let excludedCount = 0;

    const startTime = Date.now();

    const BATCH_SIZE = 5;

    // Detail page patterns that need API calls
    const isDetailPage = (route) => {
        return route.match(/\/(temples|darshan|prasadam|chadhava|bhajan-aarti|blog)\/[^/]+$/);
    };

    // A page is "not ready" when it still shows a not-found state or never rendered
    // a heading. The original check only matched the generic 404 title, so a detail
    // page showing its own "<Thing> Not Found" — the state a slow API leaves behind —
    // was saved as a successful 200.
    const looksUnrendered = (html) =>
        /<title>[^<]*Not Found[^<]*<\/title>/i.test(html) ||
        html.includes('<h1>404</h1>') ||
        !/<h1[\s>]/i.test(html);

    const renderPage = async (route, waitMs = 3000) => {
        const page = await context.newPage();
        // Detail pages fetch their content from the API. Capture that payload so
        // it can be inlined into the saved HTML — without it the browser's first
        // render is a "Loading..." stub that cannot hydrate the saved markup
        // (React #418) and the API is fetched a second time on every visit.
        let capturedTempleData = null;
        page.on('response', async (response) => {
            const url = response.url();
            if (!/\/api\/(darshan|temples|prasadam|chadhava)\//.test(url)) return;
            if (!response.ok()) return;
            try {
                const json = await response.json();
                const data = json && json.data ? json.data : json;
                if (data && data.name) capturedTempleData = data;
            } catch {
                // non-JSON or already consumed; nothing to inline
            }
        });
        page.on('pageerror', (err) => {
            console.error(`[Page Error] [${route}]:`, err.message);
        });
        page.on('console', (msg) => {
            if (msg.type() === 'error') {
                console.error(`[Console Error] [${route}]:`, msg.text());
            }
        });
        await page.route('**/*', (route) => {
            const url = route.request().url();
            if (
                url.includes('google-analytics') ||
                url.includes('googletagmanager') ||
                url.includes('clarity.ms') ||
                url.includes('facebook.com') ||
                url.includes('facebook.net') ||
                url.includes('razorpay.com')
            ) {
                route.abort();
            } else {
                route.continue();
            }
        });
        try {
            try {
                await page.goto(`${baseUrl}${route}`, { waitUntil: 'networkidle', timeout: 15000 });
            } catch (navErr) {
                if (navErr.name === 'TimeoutError') {
                    // ignore networkidle timeout, content may still be ready
                } else {
                    throw navErr;
                }
            }
            // networkidle can resolve before a slow API call lands, so wait for the
            // page's own heading to appear rather than trusting a fixed timer. Pages
            // that legitimately have no h1 just fall through on the timeout.
            await page.waitForSelector('h1', { timeout: 12000 }).catch(() => {});
            await page.waitForTimeout(waitMs);
            const html = await page.content();
            return injectInitialData(html, capturedTempleData);
        } finally {
            await page.close();
        }
    };

    for (let i = 0; i < routes.length; i += BATCH_SIZE) {
        const batch = routes.slice(i, i + BATCH_SIZE);

        await Promise.all(batch.map(async (route) => {
            try {
                const isDetail = isDetailPage(route);
                let html = await renderPage(route, isDetail ? 4000 : 2000);

                // Retry anything that has not finished rendering, detail page or not.
                if (looksUnrendered(html)) {
                    await new Promise(r => setTimeout(r, 3000)); // back-off 3 seconds
                    html = await renderPage(route, 8000);
                }

                // Still not rendered after the retry: treat it as a missing record and
                // leave it out, so the route 404s instead of serving not-found content
                // under a 200.
                if (looksUnrendered(html)) {
                    console.log(`[${i + 1}+] ${route} -> Excluded (Rendered as 404 Not Found)`);
                    excludedCount++;
                } else {
                    html = cleanHtml(html);

                    let savePath = route;
                    if (savePath.endsWith('/')) savePath = savePath.slice(0, -1);

                    const filePath = savePath === ''
                        ? path.join(outDir, 'index.html')
                        : path.join(outDir, savePath, 'index.html');

                    fs.mkdirSync(path.dirname(filePath), { recursive: true });
                    fs.writeFileSync(filePath, html);

                    console.log(`[${i + 1}+] ${route} -> ✅ Saved`);
                    successCount++;
                }
            } catch (e) {
                console.error(`[${i + 1}+] ${route} -> ❌ Failed:`, e.message);
                failCount++;
            }
        }));
    }

    await browser.close();
    server.close();

    const duration = ((Date.now() - startTime) / 1000).toFixed(1);
    
    // We keep fallback.html so Vercel can use it as the clean SPA fallback

    console.log("\n=================================");
    console.log("PRERENDER COMPLETE");
    console.log(`Total URLs Discovered: ${routes.length}`);
    console.log(`Successfully Prerendered: ${successCount}`);
    console.log(`Excluded/404s: ${excludedCount}`);
    console.log(`Failed/Timeout: ${failCount}`);
    console.log(`Time: ${duration} seconds`);
    console.log("=================================\n");
}

runPrerender().catch(e => {
    console.error("Prerender failed:", e);
    process.exit(1);
});
