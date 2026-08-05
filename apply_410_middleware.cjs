const fs = require('fs');
const path = require('path');

const extractedPathsJson = 'C:/Users/roya6/.gemini/antigravity-ide/brain/14dd9f55-0d92-4bf5-88fa-d14dcc153d14/scratch/extracted_paths.json';
const vercelJsonPath = 'c:/Users/roya6/OneDrive/Desktop/Namandarshan/namandarshan/vercel.json';
const middlewarePath = 'c:/Users/roya6/OneDrive/Desktop/Namandarshan/namandarshan/middleware.ts';

// 1. Read raw paths
const rawPaths = JSON.parse(fs.readFileSync(extractedPathsJson, 'utf8'));
const validPaths = rawPaths.filter(p => p.startsWith('/') && p !== '/(.)' && p !== '/(.*)');

// We will use a precise set of paths to match
const goneUrls = new Set();
validPaths.forEach(p => {
    // Remove trailing slash to store a canonical form in the set
    if (p !== '/' && p.endsWith('/')) {
        goneUrls.add(p.slice(0, -1));
    } else {
        goneUrls.add(p);
    }
});

const goneUrlsArray = Array.from(goneUrls);

// 2. Generate middleware.ts
const middlewareCode = `import { next } from '@vercel/edge';

// A Set of legacy URLs that must return 410 Gone strictly.
// Paths are stored without trailing slashes for easier matching.
const goneUrls = new Set(${JSON.stringify(goneUrlsArray, null, 2)});

export const config = {
  // Use a simple catch-all matcher that path-to-regexp won't choke on.
  // We'll filter out API and static assets inside the function body instead.
  matcher: [
    '/:path*'
  ],
};

export default function middleware(request: Request) {
  const url = new URL(request.url);
  let path = url.pathname;

  // Filter out internal routes, API, and static assets with extensions manually
  if (path.startsWith('/api/') || path.startsWith('/_vercel/') || path.startsWith('/assets/') || /\\.[a-zA-Z0-9]+$/.test(path)) {
    return next();
  }

  // Check for 410 Gone Match
  let cleanMatchPath = path;
  if (cleanMatchPath !== '/' && cleanMatchPath.endsWith('/')) {
      cleanMatchPath = cleanMatchPath.slice(0, -1);
  }
  
  if (goneUrls.has(cleanMatchPath)) {
      return new Response('410 Gone - This resource has been permanently removed.', {
          status: 410,
          headers: {
              'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
              'Pragma': 'no-cache',
              'Expires': '0'
          }
      });
  }

  // Clean path of multiple dashes and leading/trailing dashes in segments
  path = path.replace(/-+/g, '-');
  path = path.split('/').map(segment => segment.replace(/^-+/, '').replace(/-+$/, '')).join('/');

  // Omit canonical for numeric ID legacy slugs (e.g. /temples/50)
  if (/\\/\\d+\\/?$/.test(path)) {
    return next();
  }

  // Clean trailing slash for all paths except root '/'
  if (path !== '/' && path.endsWith('/')) {
    path = path.slice(0, -1);
  }

  // Construct the absolute canonical URL using HTTPS
  const canonicalUrl = \`https://namandarshan.com\${path === '' ? '/' : path}\`;

  // Use next() from @vercel/edge to forward the request and modify response headers
  const response = next();
  
  // Inject the Link header for server-side canonicalization
  response.headers.set('Link', \`<\${canonicalUrl}>; rel="canonical"\`);
  
  return response;
}
`;

fs.writeFileSync(middlewarePath, middlewareCode, 'utf8');
console.log("middleware.ts generated successfully.");

// 3. Clean vercel.json
const vercelData = JSON.parse(fs.readFileSync(vercelJsonPath, 'utf8'));

if (vercelData.rewrites) {
    vercelData.rewrites = vercelData.rewrites.filter(rw => rw.destination !== '/api/gone' && rw.destination !== '/api/gone/');
}
if (vercelData.redirects) {
    vercelData.redirects = vercelData.redirects.filter(rw => rw.destination !== '/api/gone' && rw.destination !== '/api/gone/');
}

fs.writeFileSync(vercelJsonPath, JSON.stringify(vercelData, null, 2), 'utf8');
console.log("vercel.json scrubbed successfully.");
