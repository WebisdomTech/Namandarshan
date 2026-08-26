import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const APP_TSX_PATH = path.resolve(__dirname, '../src/App.tsx');
const OUTPUT_PATH = path.resolve(__dirname, '../ssr/data/validRoutes.json');

function generateRoutes() {
    try {
        const content = fs.readFileSync(APP_TSX_PATH, 'utf-8');
        
        // Regex to match path="..." in <Route> components
        const routeRegex = /<Route[^>]*path=["']([^"']+)["']/g;
        
        const routes = new Set();
        let match;
        
        while ((match = routeRegex.exec(content)) !== null) {
            let routePath = match[1];
            
            // Ignore wildcard routes
            if (routePath === '*' || routePath === '') continue;
            
            // For nested dynamic routes, we want to extract the static prefix 
            // e.g., '/puja/:slug' becomes '/puja'
            if (routePath.includes(':')) {
                routePath = routePath.split('/:')[0];
            }
            
            // For deeply nested static routes (like /nested/temple) handled in App.tsx layout
            // Let's just keep the full string, middleware startsWith will cover it.
            
            routes.add(routePath);
        }
        
        // Hardcode a few known static assets/routes if they aren't in App.tsx
        routes.add('/410'); // Just in case
        
        const validPrefixes = Array.from(routes);
        
        fs.writeFileSync(OUTPUT_PATH, JSON.stringify(validPrefixes, null, 2), 'utf-8');
        console.log(`[Auto-Generate] Successfully extracted ${validPrefixes.length} route prefixes to validRoutes.json`);
        
    } catch (error) {
        console.error("[Auto-Generate] Failed to extract routes:", error);
        process.exit(1);
    }
}

generateRoutes();
