// Maps a URL path to its registry page type and breadcrumb trail.
//
// Both the Vercel Edge renderer (ssr/pageRecord.ts) and the React app
// (src/seo/schema/RoutePageSchema.tsx) classify through this one module, so a
// route can never be described as one thing on the server and another on the
// client.
//
// Pure and dependency-free: it is imported into the edge bundle.

import type { Crumb, PageType } from './buildPageSchema.js';

/* ------------------------------------------------------------ page types -- */

/** Exact paths whose type cannot be inferred from their shape. */
const EXACT_TYPES: Record<string, PageType> = {
  '/': 'homepage',

  '/puja': 'pujaHub',
  '/temples': 'pujaHub',
  '/darshan': 'pujaHub',
  '/prasadam': 'pujaHub',
  '/chadhava': 'pujaHub',
  '/yatra': 'pujaHub',
  '/blogs': 'pujaHub',
  '/blog': 'pujaHub',
  '/zodiac-signs': 'pujaHub',
  '/live-darshan': 'pujaHub',
  '/news-events': 'pujaHub',
  '/bhajan-aarti': 'pujaHub',
  '/international-temples': 'pujaHub',
  '/gallery': 'pujaHub',
  '/yatra/dharamshalas': 'pujaHub',
  '/yatra/hotels': 'pujaHub',
  '/yatra/ashrams': 'pujaHub',
  '/kanwar-yatra-2026/stays': 'pujaHub',
  '/exclusive-temple-darshan-packeges': 'pujaHub',
  '/vedic-consultants': 'pujaHub',

  '/aaj-ki-tithi': 'panchang',
  '/hindu-calendar': 'panchang',
  '/naman-calendar': 'panchang',

  '/disclaimer': 'legal',
  '/privacy-policy': 'legal',
  '/terms-conditions': 'legal',
  '/termsandconditionprasadam': 'legal',

  '/about-us': 'about',
  '/contact': 'contact',
};

/** Single-segment prefixes whose `/prefix/:slug` children share one type. */
const DETAIL_TYPES: Record<string, PageType> = {
  puja: 'pujaDetail',
  darshan: 'darshanAssistance',
  temples: 'templeGuide',
  'international-temples': 'templeGuide',
  'live-darshan': 'templeGuide',
  prasadam: 'prasadamDetail',
  blogs: 'article',
  blog: 'article',
  'news-events': 'article',
  'bhajan-aarti': 'article',
};

export const segmentsOf = (pathname: string): string[] =>
  pathname.split('/').filter(Boolean);

/** Normalises to the sitemap form: no query, no hash, no trailing slash. */
export const normalisePath = (pathname: string): string => {
  const clean = (pathname || '/').split('?')[0].split('#')[0];
  if (clean === '/' || clean === '') return '/';
  return clean.endsWith('/') ? clean.replace(/\/+$/, '') : clean;
};

export function classifyRoute(pathname: string): PageType {
  const path = normalisePath(pathname);

  const exact = EXACT_TYPES[path];
  if (exact) return exact;

  const parts = segmentsOf(path);
  if (parts.length >= 2) {
    const detail = DETAIL_TYPES[parts[0]];
    // Only a true leaf is a detail page; deeper paths are their own listings.
    if (detail && parts.length === 2) return detail;
  }

  return 'generic';
}

/* ----------------------------------------------------------- breadcrumbs -- */

/** Display names for path segments that do not title-case cleanly. */
const SEGMENT_LABELS: Record<string, string> = {
  temples: 'Temples',
  darshan: 'Darshan',
  puja: 'Puja',
  prasadam: 'Prasadam',
  chadhava: 'Chadhava',
  yatra: 'Yatra Packages',
  blogs: 'Blogs',
  blog: 'Blogs',
  'news-events': 'News & Events',
  'live-darshan': 'Live Darshan',
  'bhajan-aarti': 'Bhajan & Aarti',
  'daily-aarti': 'Daily Aarti',
  'zodiac-signs': 'Zodiac Signs',
  'international-temples': 'International Temples',
  'about-us': 'About Us',
  'privacy-policy': 'Privacy Policy',
  'terms-conditions': 'Terms & Conditions',
  termsandconditionprasadam: 'Prasadam Terms & Conditions',
  disclaimer: 'Disclaimer',
  gallery: 'Gallery',
  'aaj-ki-tithi': 'Aaj Ki Tithi',
  'hindu-calendar': 'Hindu Calendar',
  'naman-calendar': 'Naman Calendar',
  'exclusive-temple-darshan-packeges': 'Exclusive Darshan Packages',
  'vedic-consultants': 'Vedic Consultants',
  'astro-naman': 'Astro',
  'ai-kundali': 'AI Kundali',
  'ai-kundli': 'AI Kundali',
  'ai-yatra-planner': 'AI Yatra Planner',
  'devotee-wall': 'Sanatan Wall',
  volunteer: 'Volunteer',
  referral: 'Referral',
  consultation: 'Consultation',
  dharamshalas: 'Dharamshalas',
  hotels: 'Hotels',
  ashrams: 'Ashrams',
  stays: 'Stays',
  routes: 'Routes',
  dates: 'Dates',
  samagri: 'Samagri',
  'kanwar-yatra': 'Kanwar Yatra',
  'kanwar-yatra-2026': 'Kanwar Yatra 2026',
  'at-home-jalabhishek': 'At-Home Jalabhishek',
  'app-early-access': 'App Early Access',
  mahashivratari: 'Mahashivratri',
  'kedarnath-yatra': 'Kedarnath Yatra',
  'ayodhya-yatra': 'Ayodhya Yatra',
  'vrindavan-yatra': 'Vrindavan Yatra',
  'char-dham-yatra': 'Char Dham Yatra',
  'shirdi-yatra': 'Shirdi Yatra',
  'jagannath-yatra': 'Jagannath Yatra',
  'char-dham-yatra-helicopter-dehradun': 'Char Dham Helicopter Yatra',
};

const titleCase = (segment: string): string =>
  segment
    .split('-')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

export const labelForSegment = (segment: string): string =>
  SEGMENT_LABELS[segment] || titleCase(segment);

/**
 * Builds the trail from the path itself, so it always matches the URL hierarchy.
 * `leafName` (the page's own H1/title) labels the final crumb when supplied,
 * since a slug rarely reads well on its own.
 *
 * Returns [] for the homepage — a single "Home" crumb is not a trail.
 */
export function breadcrumbsFor(
  pathname: string,
  leafName?: string,
  origin = 'https://namandarshan.com'
): Crumb[] {
  const path = normalisePath(pathname);
  if (path === '/') return [];

  const parts = segmentsOf(path);
  const crumbs: Crumb[] = [{ name: 'Home', url: `${origin}/` }];

  parts.forEach((segment, index) => {
    const isLeaf = index === parts.length - 1;
    crumbs.push({
      name: isLeaf && leafName ? leafName : labelForSegment(segment),
      url: `${origin}/${parts.slice(0, index + 1).join('/')}`,
    });
  });

  return crumbs;
}
