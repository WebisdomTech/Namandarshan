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
            
            // Format nested paths like path="darshan" to /darshan if needed, 
            // but for simplicity, we'll prefix with a slash if missing
            if (!routePath.startsWith('/')) {
                routePath = '/' + routePath;
            }

            // Convert to a regular expression string for strict matching
            let regexStr = '^' + routePath
                // Handle optional params like /astro/:tab?
                .replace(/:[^\s/]+\?/g, '(?:/[^/]+)?')
                // Handle regular params like /darshan/:slug
                .replace(/:[^\s/]+/g, '[^/]+')
                // Handle splats/asterisks
                .replace(/\*/g, '.*')
                + '$';
            
            routes.add(regexStr);
        }
        
        // Hardcode a few known static assets/routes if they aren't in App.tsx
        routes.add('^/410$'); 
        
        // Ensure index route is matched if empty string was skipped
        routes.add('^/$');

        // Allow any sub-routes of /nested/ since they are built dynamically in DarshanNestedLayout
        routes.add('^/nested/.*$');

        const validRegexes = Array.from(routes);
        
        fs.writeFileSync(OUTPUT_PATH, JSON.stringify(validRegexes, null, 2), 'utf-8');
        console.log(`[Auto-Generate] Successfully extracted ${validRegexes.length} route regexes to validRoutes.json`);
        
    } catch (error) {
        console.error("[Auto-Generate] Failed to extract routes:", error);
        process.exit(1);
    }
}

generateRoutes();
