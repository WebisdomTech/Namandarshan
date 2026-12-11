/**
 * Exact closed allow-list classifier for robots meta tag and X-Robots-Tag HTTP header.
 * Only approved public SEO routes across the 7 designated marketing areas:
 * 1. Temple
 * 2. Darshan
 * 3. Yatra
 * 4. Prasadam
 * 5. Chadhawa
 * 6. Astro
 * 7. Kundali (/ai-kundali only)
 */

const EXCLUDED_EXACT_ROUTES = new Set<string>([
  '/astro-chat',
  '/ai-kundali/report',
  '/AIkundali',
  '/ai-kundli',
  '/temples/new',
  '/suggest-temple',
]);

const EXACT_APPROVED_ROUTES = new Set<string>([
  // HOME
  '/',

  // TEMPLE
  '/temples',

  // DARSHAN
  '/darshan',

  // YATRA
  '/yatra',
  '/shirdi-yatra',
  '/kedarnath-yatra',
  '/char-dham-yatra',
  '/yatra/dharamshalas',
  '/yatra/hotels',
  '/yatra/ashrams',
  '/kanwar-yatra',
  '/kanwar-yatra-2026/samagri',
  '/kanwar-yatra-2026/at-home-jalabhishek',
  '/kanwar-yatra-2026/dates',
  '/kanwar-yatra-2026/stays',
  '/kanwar-yatra-2026/stays/haridwar',
  '/kanwar-yatra-2026/stays/deoghar',
  '/kanwar-yatra-2026/routes',

  // PRASADAM
  '/prasadam',

  // CHADHAWA
  '/chadhava',

  // ASTRO
  '/astro-naman',
  '/vedic-consultants',
  '/astro-call',

  // KUNDALI (exact canonical lowercase only)
  '/ai-kundali',
]);

/**
 * Checks whether a given path is an approved public SEO route.
 * Strictly checks exact route boundaries to prevent prefix collisions
 * (e.g. /temples-admin, /darshan-admin, /yatra-admin).
 */
export const isApprovedRobotsRoute = (path: string): boolean => {
  if (!path || typeof path !== 'string') return false;

  // Immediate check against explicit exclusions
  if (EXCLUDED_EXACT_ROUTES.has(path)) return false;

  // Exact static routes
  if (EXACT_APPROVED_ROUTES.has(path)) return true;

  // TEMPLE DETAIL: /temples/:slug
  if (/^\/temples\/[a-zA-Z0-9_-]+$/.test(path)) {
    return path !== '/temples/new';
  }

  // DARSHAN DETAIL: /darshan/:slug
  if (/^\/darshan\/[a-zA-Z0-9_-]+$/.test(path)) {
    return true;
  }

  // PRASADAM DETAIL: /prasadam/:slug
  if (/^\/prasadam\/[a-zA-Z0-9_-]+$/.test(path)) {
    return true;
  }

  // CHADHAWA DETAIL: /chadhava/:slug
  if (/^\/chadhava\/[a-zA-Z0-9_&%-]+$/.test(path)) {
    return true;
  }

  // YATRA ACCOMMODATION DETAIL: /yatra/(dharamshalas|hotels|ashrams)/:a/:b
  if (/^\/yatra\/(dharamshalas|hotels|ashrams)\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9_-]+$/.test(path)) {
    return true;
  }

  // KANWAR YATRA 2026 DYNAMIC SUBPATHS:
  // /kanwar-yatra-2026/stays/city/:slug
  if (/^\/kanwar-yatra-2026\/stays\/city\/[a-zA-Z0-9_-]+$/.test(path)) {
    return true;
  }
  // /kanwar-yatra-2026/stays/:slug
  if (/^\/kanwar-yatra-2026\/stays\/[a-zA-Z0-9_-]+$/.test(path)) {
    return true;
  }

  return false;
};
