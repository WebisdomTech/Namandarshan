import middleware from './middleware.js';
// @ts-ignore
import fs from 'fs';

// Load vercel.json routes for simulation
const vercelConfig = JSON.parse(fs.readFileSync('./vercel.json', 'utf8'));
const rewrites = vercelConfig.rewrites;

// Convert vercel's :slug path-to-regexp to standard regex
function matchesVercelRoute(urlPath: string) {
    for (const rewrite of rewrites) {
        let pattern = rewrite.source
            .replace(/\/:[^\/]+(\(.*?\))?/g, '/[^/]+') // handle :slug
            .replace(/\(\.\*\)/g, '.*'); // handle (.*)
        
        const regex = new RegExp(`^${pattern}$`);
        if (regex.test(urlPath)) {
            return true;
        }
    }
    return false;
}

async function testRoute(urlPath: string) {
    const req = new Request(`https://namandarshan.com${urlPath}`);
    try {
        const res = await middleware(req);
        
        const isNext = res.headers.get('x-middleware-next') === '1';
        
        if (isNext) {
            // Simulated Vercel routing
            if (matchesVercelRoute(urlPath)) {
                console.log(`[${urlPath}] -> Status: 200 (Matches SPA Route in vercel.json)`);
            } else {
                console.log(`[${urlPath}] -> Status: 404 (Rejected by vercel.json -> Serves 404.html)`);
            }
        } else {
            console.log(`[${urlPath}] -> Status: ${res.status} (Caught by Middleware)`);
        }
    } catch (e: unknown) {
        if (e instanceof Error) {
            console.error(`[${urlPath}] -> Error:`, e.message);
        } else {
            console.error(`[${urlPath}] -> Error:`, String(e));
        }
    }
}

async function run() {
    console.log("--- Testing Complete Routing Simulation (Middleware + vercel.json) ---");
    
    console.log("\n1. Testing valid paths (Should be 200)");
    await testRoute('/blog/shirdi-yatra');
    
    console.log("\n2. Testing invalid dynamic slugs (Should be 404)");
    await testRoute('/blog/does-not-exist');
    await testRoute('/prasadam/afkgef');
    
    console.log("\n3. Testing invalid extra segments (Should be 404)");
    await testRoute('/puja/sanghiji-temple-shanti-vidhan-puja/dahdgaa');
    
    console.log("\n4. Testing completely fake root URL (Should be 404)");
    await testRoute('/fhaudi');
}

run();
