import { next } from '@vercel/edge';

export const config = {
  matcher: [
    // Match all request paths except for the ones starting with:
    // - api (API routes)
    // - _vercel (Vercel internals)
    // - assets (vite static assets)
    // - any path containing a file extension (e.g., .js, .css, .jpg, .png)
    '/((?!api|_vercel|assets|.*\\..*).*)',
  ],
};

export default function middleware(request: Request) {
  const url = new URL(request.url);
  let path = url.pathname;

  // Clean path of multiple dashes and leading/trailing dashes in segments
  path = path.replace(/-+/g, '-');
  path = path.split('/').map(segment => segment.replace(/^-+/, '').replace(/-+$/, '')).join('/');

  // Omit canonical for numeric ID legacy slugs (e.g. /temples/50)
  if (/\/\d+\/?$/.test(path)) {
    return next();
  }

  // Clean trailing slash for all paths except root '/'
  if (path !== '/' && path.endsWith('/')) {
    path = path.slice(0, -1);
  }

  // Construct the absolute canonical URL using HTTPS
  const canonicalUrl = `https://namandarshan.com${path === '' ? '/' : path}`;

  // Use next() from @vercel/edge to forward the request and modify response headers
  const response = next();
  
  // Inject the Link header for server-side canonicalization
  response.headers.set('Link', `<${canonicalUrl}>; rel="canonical"`);
  
  return response;
}
