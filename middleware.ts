import { next } from '@vercel/edge';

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
  if (path.startsWith('/api/') || path.startsWith('/_vercel/') || path.startsWith('/assets/') || /\.[a-zA-Z0-9]+$/.test(path)) {
    return next();
  }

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
