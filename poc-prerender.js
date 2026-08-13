import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';

const routes = [
    '/temples/ram-janmabhoomi-temple',
    '/bhajan-aarti/shiv-chalisa',
    '/contact',
    '/puja'
];

async function runPrerender() {
    console.log("Starting Playwright POC Prerender...");
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    
    // Preview server URL
    const baseUrl = 'http://localhost:8080';
    const outDir = path.resolve('dist');

    for (const route of routes) {
        console.log(`\nNavigating to ${baseUrl}${route} ...`);
        
        try {
            await page.goto(`${baseUrl}${route}`, { waitUntil: 'networkidle', timeout: 30000 });
            await page.waitForTimeout(2000); 

            let html = await page.content();
            const filePath = path.join(outDir, route, 'index.html');
            
            fs.mkdirSync(path.dirname(filePath), { recursive: true });
            fs.writeFileSync(filePath, html);
            
            console.log(`✅ Saved HTML to: ${filePath}`);
        } catch (e) {
            console.error(`❌ Failed to prerender ${route}:`, e);
        }
    }

    await browser.close();
    console.log("\nPrerender POC complete.");
}

runPrerender().catch(console.error);
