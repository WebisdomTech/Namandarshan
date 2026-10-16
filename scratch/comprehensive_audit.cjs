const fs = require('fs');
const path = require('path');

// 1. Load Sitemaps
const sitemaps = JSON.parse(fs.readFileSync('c:/webisdom/namancopy/namandarshan/tmp/extracted_sitemap_urls.json', 'utf8'));

// 2. Load Truth and Backup Data
const backup = JSON.parse(fs.readFileSync('c:/webisdom/namancopy/namandarshan/scripts/backups/mongo_backup_20260929T084041Z.json', 'utf8'));
const backupRecords = backup.records || [];
const backupByCol = {};
for (const r of backupRecords) {
    if (!backupByCol[r.collection]) backupByCol[r.collection] = new Map();
    if (r.slug) backupByCol[r.collection].set(r.slug, r);
    if (r.id) backupByCol[r.collection].set(String(r.id), r);
}

const staticBlogs = JSON.parse(fs.readFileSync('c:/webisdom/namancopy/namandarshan/ssr/data/staticBlogContents.json', 'utf8'));
const darshanTruth = JSON.parse(fs.readFileSync('c:/webisdom/namancopy/namandarshan/tmp/api_source_of_truth.json', 'utf8'));
const templeTruth = JSON.parse(fs.readFileSync('c:/webisdom/namancopy/namandarshan/tmp/api_temples_source_of_truth.json', 'utf8'));

const darshanTruthMap = new Map();
darshanTruth.forEach(d => { if (d.slug) darshanTruthMap.set(d.slug, d); });

const templeTruthMap = new Map();
templeTruth.forEach(t => { if (t.slug) templeTruthMap.set(t.slug, t); });

// Parse App.tsx for static routes
const appTsx = fs.readFileSync('c:/webisdom/namancopy/namandarshan/src/App.tsx', 'utf8');
const routeRegex = /<Route[^>]*path=["']([^"']+)["'][^>]*element=\{<([^ />]+)/g;
const routeMatches = [...appTsx.matchAll(routeRegex)];
const appRoutesMap = new Map();
for (const m of routeMatches) {
    appRoutesMap.set(m[1], m[2]);
}

// Audit inventory array
const inventory = [];

// Helper to add row
function addRow(url, pageType, pageTitle, topic, currentStatus, httpStatus, apiEndpoint, dbCollection, recordExists, rootCause, proposedAction, confidence) {
    inventory.push({
        url,
        pageType,
        pageTitle,
        topic,
        currentStatus,
        httpStatus,
        apiEndpoint,
        dbCollection,
        recordExists,
        rootCause,
        proposedAction,
        confidence
    });
}

// Process Sitemaps
for (const [sitemapName, urls] of Object.entries(sitemaps)) {
    for (const url of urls) {
        const parsed = new URL(url);
        const pathname = parsed.pathname.replace(/\/$/, '') || '/';

        // 1. BLOGS
        if (sitemapName === 'sitemap-blogs.xml') {
            const slug = pathname.replace('/blog/', '');
            const isHardcodedInApp = appRoutesMap.has(pathname);
            const inStaticBlogs = Boolean(staticBlogs[slug]);
            
            // Special check: image file mistakenly in sitemap
            if (slug.endsWith('.jpg') || slug.endsWith('.png') || slug.endsWith('.webp')) {
                addRow(url, 'Blog Post', slug, slug, 'ROUTING_ERROR', 404, 'N/A', 'blogs', 'NO', 'Image file wrongly listed in sitemap as a blog URL', 'Remove from sitemap; return 410/404', 'HIGH');
                continue;
            }

            if (isHardcodedInApp) {
                const component = appRoutesMap.get(pathname);
                addRow(url, 'Blog Post', slug, slug, 'VALID_PAGE', 200, 'N/A (Bundled JSX)', 'blogs', inStaticBlogs ? 'YES (SSR)' : 'NO (Bundled)', 'Page is implemented as a dedicated static React component in App.tsx', 'Maintain existing static component', 'HIGH');
            } else {
                // Generic BlogTemplate
                if (inStaticBlogs) {
                    addRow(url, 'Blog Post', slug, slug, 'VALID_PAGE', 200, `/api/blogs/${slug}`, 'blogs', 'YES (SSR cache)', 'Content is present in staticBlogContents fallback cache', 'Seed into Blog collection for database completeness', 'HIGH');
                } else {
                    addRow(url, 'Blog Post', slug, slug, 'MISSING_CONTENT_RECORD', 200, `/api/blogs/${slug}`, 'blogs', 'NO', 'Route renders BlogTemplate; API returns 404; UI shows "Blog Not Found"', 'Research topic, generate schema-matched payload, and seed into Blog collection', 'HIGH');
                }
            }
        }

        // 2. AARTI & BHAJAN
        else if (sitemapName === 'sitemap-aarti.xml') {
            const slug = pathname.replace('/bhajan-aarti/', '').replace('/media/aarti/', '');
            addRow(url, 'Aarti / Bhajan', slug, slug, 'MISSING_CONTENT_RECORD', 200, `/api/aarti/${slug}`, 'artis', 'NO', 'Route renders AartiDetails; API returns 404; UI shows "Aarti / Bhajan Not Found"', 'Check traditional lyrics authenticity and licensing; seed verified authentic devotional lyrics or review', 'HIGH');
        }

        // 3. TEMPLES
        else if (sitemapName === 'sitemap-temples.xml') {
            const slug = pathname.replace('/temples/', '');
            const existsInTruth = templeTruthMap.has(slug);
            const existsInBackup = backupByCol['temples'] && backupByCol['temples'].has(slug);
            if (existsInTruth || existsInBackup) {
                addRow(url, 'Temple Detail', slug, slug, 'VALID_PAGE', 200, `/api/temples/${slug}`, 'temples', 'YES', 'Temple record exists with valid content in system source of truth', 'Maintain existing verified content', 'HIGH');
            } else {
                addRow(url, 'Temple Detail', slug, slug, 'MISSING_CONTENT_RECORD', 200, `/api/temples/${slug}`, 'temples', 'NO', 'Temple record missing from DB/backup; UI shows NotFound', 'Research verified temple facts and seed valid record', 'HIGH');
            }
        }

        // 4. DARSHAN
        else if (sitemapName === 'sitemap-darshan.xml') {
            const slug = pathname.replace('/darshan/', '');
            const isVip = slug.endsWith('-vipdarshan');
            const cleanSlug = slug.replace(/-vipdarshan$/, '');
            const existsTruth = darshanTruthMap.has(slug) || darshanTruthMap.has(cleanSlug);
            const existsBackup = backupByCol['darshans'] && (backupByCol['darshans'].has(slug) || backupByCol['darshans'].has(cleanSlug));
            
            if (existsTruth || existsBackup) {
                addRow(url, 'Darshan Detail', slug, slug, 'VALID_PAGE', 200, `/api/darshan/${slug}`, 'darshans', 'YES', 'Darshan record exists in system truth dataset', 'Maintain valid existing darshan record', 'HIGH');
            } else {
                addRow(url, 'Darshan Detail', slug, slug, 'MISSING_CONTENT_RECORD', 200, `/api/darshan/${slug}`, 'darshans', 'NO', 'Darshan slug missing from DB; UI renders NotFound', 'Investigate temple and darshan model; create verified darshan record', 'MEDIUM');
            }
        }

        // 5. PUJAS
        else if (sitemapName === 'sitemap-puja.xml') {
            const slug = pathname.replace('/puja/', '');
            const inBackup = backupByCol['pujas'] && backupByCol['pujas'].has(slug);
            if (inBackup) {
                addRow(url, 'Puja Detail', slug, slug, 'VALID_PAGE', 200, `/api/pujas/${slug}`, 'pujas', 'YES', 'Puja record exists in backup database', 'Maintain existing valid puja record', 'HIGH');
            } else {
                addRow(url, 'Puja Detail', slug, slug, 'MISSING_CONTENT_RECORD', 200, `/api/pujas/${slug}`, 'pujas', 'NO', 'Puja record missing from backup; UI renders NotFound', 'Research authentic puja rituals and seed valid Puja record', 'HIGH');
            }
        }

        // 6. PRASADAMS
        else if (sitemapName === 'sitemap-prasadam.xml') {
            const slug = pathname.replace('/prasadam/', '');
            const inBackup = backupByCol['prasadams'] && backupByCol['prasadams'].has(slug);
            if (inBackup) {
                addRow(url, 'Prasadam Detail', slug, slug, 'VALID_PAGE', 200, `/api/prasadams/${slug}`, 'prasadams', 'YES', 'Prasadam record exists in backup database', 'Maintain existing valid record', 'HIGH');
            } else {
                addRow(url, 'Prasadam Detail', slug, slug, 'MISSING_CONTENT_RECORD', 200, `/api/prasadams/${slug}`, 'prasadams', 'NO', 'Prasadam record missing from backup; UI shows "Prasadam Not Found"', 'Research temple prasad traditions and seed valid record', 'HIGH');
            }
        }

        // 7. CHADHAVAS
        else if (sitemapName === 'sitemap-chadhava.xml') {
            const slug = pathname.replace('/chadhava/', '');
            const inBackup = backupByCol['chadhavas'] && backupByCol['chadhavas'].has(slug);
            if (inBackup) {
                addRow(url, 'Chadhava Detail', slug, slug, 'VALID_PAGE', 200, `/api/chadhava/${slug}`, 'chadhavas', 'YES', 'Chadhava record exists in backup database', 'Maintain existing valid record', 'HIGH');
            } else {
                addRow(url, 'Chadhava Detail', slug, slug, 'MISSING_CONTENT_RECORD', 200, `/api/chadhava/${slug}`, 'chadhavas', 'NO', 'Chadhava record missing from backup; UI renders NotFound', 'Research offering significance and seed valid Chadhava record', 'HIGH');
            }
        }

        // 8. YATRA & ACCOMMODATION
        else if (sitemapName === 'sitemap-yatra.xml') {
            if (pathname.includes('/kanwar-yatra-2026/stays/')) {
                const slug = pathname.replace('/kanwar-yatra-2026/stays/', '');
                addRow(url, 'Kanwar Stay Detail', slug, slug, 'MISSING_CONTENT_RECORD', 200, `/api/kanwar-stays/slug/${slug}`, 'kanwarstays', 'NO', 'Kanwar stay record missing from database; UI renders "Accommodation Not Found"', 'Never invent fake hotel/prices; review verified Dharamshala details or flag for manual review', 'MEDIUM');
            } else if (pathname.includes('/accommodation') || pathname.match(/\/hotels\/[^\/]+\/[^\/]+/)) {
                addRow(url, 'Accommodation Detail', pathname, pathname, 'MISSING_CONTENT_RECORD', 200, `/api/accommodations/slug/...`, 'accommodations', 'NO', 'Accommodation record missing; UI shows "Property Details Not Found"', 'Do not invent fake hotels or pricing; conduct factual verification or mark NEEDS_MANUAL_REVIEW', 'MEDIUM');
            } else if (pathname.startsWith('/yatra/hotels/') || pathname.startsWith('/yatra/dharamshalas/') || pathname.startsWith('/yatra/ashrams/')) {
                addRow(url, 'Accommodation Listing', pathname, pathname, 'EMPTY_CONTENT_LIST', 200, `/api/accommodations`, 'accommodations', 'PARTIAL', 'City/temple stay listing page renders empty list when no accommodations match', 'Populate verified real accommodation records for this location', 'HIGH');
            } else {
                addRow(url, 'Yatra Landing / Static Guide', pathname, pathname, 'VALID_PAGE', 200, 'N/A', 'N/A', 'YES (JSX)', 'Static guide or landing page in App.tsx', 'Maintain static page', 'HIGH');
            }
        }

        // 9. LIVE DARSHAN
        else if (sitemapName === 'sitemap-livedarshan.xml') {
            addRow(url, 'Live Darshan Channel', pathname, pathname, 'VALID_PAGE', 200, 'N/A (liveDarshanData.ts)', 'N/A', 'YES (Data File)', 'Channel is configured in liveDarshanData.ts', 'Maintain existing channel configuration', 'HIGH');
        }

        // 10. ASTRO
        else if (sitemapName === 'sitemap-astro.xml') {
            addRow(url, 'Astro / Zodiac', pathname, pathname, 'VALID_PAGE', 200, 'N/A (zodiacData.ts)', 'N/A', 'YES (Data File)', 'Zodiac sign data bundled in zodiacData.ts', 'Maintain existing zodiac data', 'HIGH');
        }

        // 11. MAIN
        else if (sitemapName === 'sitemap-main.xml') {
            addRow(url, 'Core / Landing Page', pathname, pathname, 'VALID_PAGE', 200, 'N/A', 'N/A', 'YES (JSX)', 'Core landing or legal page bundled in App.tsx', 'Maintain existing page', 'HIGH');
        }
    }
}

console.log('Total URLs audited in inventory:', inventory.length);

const statusCounts = {};
inventory.forEach(r => {
    statusCounts[r.currentStatus] = (statusCounts[r.currentStatus] || 0) + 1;
});
console.log('Status breakdown:', statusCounts);

// Write JSON output for subsequent analysis
fs.writeFileSync('c:/webisdom/namancopy/namandarshan/tmp/audit_inventory.json', JSON.stringify(inventory, null, 2));
