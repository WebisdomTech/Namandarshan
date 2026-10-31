// Route → renderer table for server-rendered sections.
//
// Only the six marketing sections and their detail routes are listed here.
// Anything not matched falls through to the normal SPA response, which keeps
// admin, auth, dashboard, checkout, cart, booking and API routes untouched.

import type { SsrRenderer } from './types.js';
import { renderTemplesListing } from './renderers/temples.js';
import { renderDarshanListing } from './renderers/darshan.js';
import { renderPrasadamListing } from './renderers/prasadam.js';
import { renderChadhavaListing } from './renderers/chadhava.js';
import { renderPujaListing } from './renderers/puja.js';
import { renderYatraListing } from './renderers/yatra.js';
import { renderChadhavaDetail } from './renderers/chadhavaDetail.js';
import { renderTempleDetail } from './renderers/templeDetail.js';
import { renderPujaDetail } from './renderers/pujaDetail.js';
import { renderPrasadamDetail } from './renderers/prasadamDetail.js';
import { renderDarshanDetail } from './renderers/darshanDetail.js';

import { renderBlogsListing } from './renderers/blogs.js';
import { renderBlogDetail } from './renderers/blogDetail.js';
import { renderDisclaimer, renderPrivacyPolicy, renderTermsConditions } from './renderers/legal.js';
import { renderAboutUs } from './renderers/aboutUs.js';
import { renderGallery } from './renderers/gallery.js';
import { renderKedarnathYatra } from './renderers/kedarnathYatra.js';
import { renderJagannathYatra } from './renderers/jagannathYatra.js';
import { renderHelicopterCharDham } from './renderers/helicopterCharDham.js';
import { renderZodiacSignsListing } from './renderers/zodiacSigns.js';
import { renderZodiacSignDetail } from './renderers/zodiacSignDetail.js';
import { renderLiveDarshanListing } from './renderers/liveDarshan.js';
import { renderLiveDarshanDetail } from './renderers/liveDarshanDetail.js';
import { renderNewsDetail, renderNewsEventsListing } from './renderers/newsEvents.js';
import { renderExclusivePackages } from './renderers/exclusivePackages.js';
import { renderDailyAarti, renderPrasadamTerms } from './renderers/staticPages.js';
import { renderArtiListing } from './renderers/arti.js';
import { renderAartiDetail } from './renderers/aartiDetail.js';
import { renderConsultation } from './renderers/consultation.js';
import { renderInternationalTemple } from './renderers/internationalTemples.js';
import { renderEarlyAccess } from './renderers/earlyAccess.js';
import { renderMahashivratri } from './renderers/mahashivratri.js';
import { renderReferral } from './renderers/referral.js';
import { renderAccommodationLanding } from './renderers/accommodationLanding.js';
import { renderAccommodationListing } from './renderers/accommodationListing.js';
import { renderAccommodationDetail } from './renderers/accommodationDetail.js';
import { renderKanwarSamagri } from './renderers/kanwarSamagri.js';
import { renderKanwarJalabhishek } from './renderers/kanwarJalabhishek.js';
import { renderKanwarDates } from './renderers/kanwarDates.js';
import { renderKanwarRoutes } from './renderers/kanwarRoutes.js';
import { renderKanwarYatra } from './renderers/kanwarMain.js';
import { renderKanwarStays } from './renderers/kanwarStays.js';
import { renderKanwarStayDetail } from './renderers/kanwarStayDetail.js';
import {
  renderAyodhyaYatra,
  renderCharDhamYatra,
  renderShirdiYatra,
  renderVrindavanYatra,
} from './renderers/yatraLandings.js';
import { renderAiYatraPlanner } from './renderers/aiYatraPlanner.js';
import { renderDevoteeWall } from './renderers/devoteeWall.js';
import { renderVolunteer } from './renderers/volunteer.js';
import { renderAstro } from './renderers/astro.js';
import { renderAstroCall } from './renderers/astroCall.js';
import { renderAstroChat } from './renderers/astroChat.js';
import { renderVedicConsultants } from './renderers/vedicConsultants.js';
import { renderAiKundali } from './renderers/aiKundali.js';
import { renderKundaliReport } from './renderers/kundaliReport.js';
import { renderHinduCalendar } from './renderers/hinduCalendar.js';
import { renderGame } from './renderers/game.js';
import { renderHome } from './renderers/home.js';
import { renderOccasionDetail, renderOccasionsListing } from './renderers/occasions.js';
import { renderProductListing } from './renderers/productListing.js';

interface RouteEntry {
  /** Exact path, or a prefix with `:slug` for a single dynamic segment. */
  pattern: string;
  render: SsrRenderer;
}

/**
 * Paths that must never be server-rendered even if they sit under a section
 * prefix — they are transactional or represent a different component.
 */
const EXCLUDED_PATHS = new Set<string>([
  '/puja/booking',
  '/temples/new',
  '/suggest-temple',
]);

const ROUTES: RouteEntry[] = [
  { pattern: '/', render: renderHome },
  // Exact routes are matched in array order, so any static path that also sits
  // under a `/:slug` prefix has to be listed before that prefix. React Router
  // resolves these the same way: /blog/shirdi-yatra renders the Shirdi Yatra
  // page, not the generic blog template.
  { pattern: '/blog/shirdi-yatra', render: renderShirdiYatra },

  { pattern: '/temples', render: renderTemplesListing },
  { pattern: '/darshan', render: renderDarshanListing },
  { pattern: '/prasadam', render: renderPrasadamListing },
  { pattern: '/chadhava', render: renderChadhavaListing },
  { pattern: '/puja', render: renderPujaListing },
  { pattern: '/yatra', render: renderYatraListing },
  { pattern: '/blogs', render: renderBlogsListing },
  { pattern: '/blog', render: renderBlogsListing },
  { pattern: '/chadhava/:slug', render: renderChadhavaDetail },
  { pattern: '/temples/:slug', render: renderTempleDetail },
  { pattern: '/puja/:slug', render: renderPujaDetail },
  { pattern: '/prasadam/:slug', render: renderPrasadamDetail },
  { pattern: '/darshan/:slug', render: renderDarshanDetail },
  { pattern: '/blogs/:slug', render: renderBlogDetail },
  { pattern: '/blog/:slug', render: renderBlogDetail },

  // Static public pages. Hardcoded in React, so the renderers transcribe the JSX.
  { pattern: '/disclaimer', render: renderDisclaimer },
  { pattern: '/privacy-policy', render: renderPrivacyPolicy },
  { pattern: '/terms-conditions', render: renderTermsConditions },
  { pattern: '/about-us', render: renderAboutUs },
  { pattern: '/gallery', render: renderGallery },
  { pattern: '/kedarnath-yatra', render: renderKedarnathYatra },
  { pattern: '/ayodhya-yatra', render: renderAyodhyaYatra },
  { pattern: '/vrindavan-yatra', render: renderVrindavanYatra },
  { pattern: '/char-dham-yatra', render: renderCharDhamYatra },
  { pattern: '/shirdi-yatra', render: renderShirdiYatra },
  { pattern: '/jagannath-yatra', render: renderJagannathYatra },
  { pattern: '/char-dham-yatra-helicopter-dehradun', render: renderHelicopterCharDham },
  { pattern: '/zodiac-signs', render: renderZodiacSignsListing },
  { pattern: '/zodiac-signs/:slug', render: renderZodiacSignDetail },
  { pattern: '/live-darshan', render: renderLiveDarshanListing },
  { pattern: '/live-darshan/:slug', render: renderLiveDarshanDetail },
  { pattern: '/news-events', render: renderNewsEventsListing },
  { pattern: '/news-events/:slug', render: renderNewsDetail },
  { pattern: '/exclusive-temple-darshan-packeges', render: renderExclusivePackages },
  { pattern: '/termsandconditionprasadam', render: renderPrasadamTerms },
  { pattern: '/daily-aarti', render: renderDailyAarti },
  { pattern: '/bhajan-aarti', render: renderArtiListing },
  { pattern: '/bhajan-aarti/:slug', render: renderAartiDetail },
  { pattern: '/consultation', render: renderConsultation },
  { pattern: '/international-temples', render: renderInternationalTemple },
  { pattern: '/international-temples/:slug', render: renderInternationalTemple },
  { pattern: '/namandarshan-app', render: renderEarlyAccess },
  { pattern: '/app-early-access', render: renderEarlyAccess },
  { pattern: '/mahashivratari', render: renderMahashivratri },
  { pattern: '/referral', render: renderReferral },
  { pattern: '/yatra/dharamshalas', render: renderAccommodationLanding('Dharamshala') },
  { pattern: '/yatra/hotels', render: renderAccommodationLanding('Hotel') },
  { pattern: '/yatra/ashrams', render: renderAccommodationLanding('Ashram') },

  // Per-temple stay listings. The renderer rejects a `detail` segment itself, so
  // the detail routes below still fall through to their own entries.
  { pattern: '/yatra/dharamshalas/:slug', render: renderAccommodationListing('Dharamshala') },
  { pattern: '/yatra/hotels/:slug', render: renderAccommodationListing('Hotel') },
  { pattern: '/yatra/ashrams/:slug', render: renderAccommodationListing('Ashram') },

  // Stay detail. Covers both URL shapes the app declares — /:temple/:stay and
  // /detail/:stay — since only the last segment identifies the record.
  { pattern: '/yatra/dharamshalas/:a/:b', render: renderAccommodationDetail('Dharamshala') },
  { pattern: '/yatra/hotels/:a/:b', render: renderAccommodationDetail('Hotel') },
  { pattern: '/yatra/ashrams/:a/:b', render: renderAccommodationDetail('Ashram') },

  // Kanwar Yatra
  { pattern: '/kanwar-yatra-2026/samagri', render: renderKanwarSamagri },
  { pattern: '/kanwar-yatra-2026/at-home-jalabhishek', render: renderKanwarJalabhishek },
  { pattern: '/kanwar-yatra-2026/dates', render: renderKanwarDates },
  { pattern: '/kanwar-yatra-2026/stays', render: renderKanwarStays },
  { pattern: '/kanwar-yatra-2026/stays/haridwar', render: renderKanwarStays },
  { pattern: '/kanwar-yatra-2026/stays/deoghar', render: renderKanwarStays },
  { pattern: '/kanwar-yatra-2026/stays/city/:slug', render: renderKanwarStays },
  { pattern: '/kanwar-yatra-2026/stays/:slug', render: renderKanwarStayDetail },
  { pattern: '/kanwar-yatra', render: renderKanwarYatra },
  { pattern: '/kanwar-yatra-2026/routes', render: renderKanwarRoutes },

  // Recently Migrated Public CSR Routes
  { pattern: '/ai-yatra-planner', render: renderAiYatraPlanner },
  { pattern: '/devotee-wall', render: renderDevoteeWall },
  { pattern: '/volunteer', render: renderVolunteer },
  { pattern: '/vedic-consultants', render: renderVedicConsultants },
  { pattern: '/astro-naman', render: renderAstro },
  { pattern: '/astro-call', render: renderAstroCall },
  { pattern: '/astro-chat', render: renderAstroChat },
  { pattern: '/astro/:slug', render: renderAstro },
  { pattern: '/ai-kundali', render: renderAiKundali },
  { pattern: '/ai-kundli', render: renderAiKundali },
  { pattern: '/AIkundali', render: renderAiKundali },
  { pattern: '/ai-kundali/report', render: renderKundaliReport },
  { pattern: '/aaj-ki-tithi', render: renderHinduCalendar },
  { pattern: '/hindu-calendar', render: renderHinduCalendar },
  { pattern: '/naman-calendar', render: renderHinduCalendar },
  { pattern: '/game', render: renderGame },
  { pattern: '/occasions', render: renderOccasionsListing },
  { pattern: '/occasions/:slug', render: renderOccasionDetail },
  { pattern: '/product', render: renderProductListing },
];

export interface MatchedRoute {
  render: SsrRenderer;
}

export const matchSsrRoute = (pathname: string): MatchedRoute | null => {
  if (EXCLUDED_PATHS.has(pathname)) return null;

  for (const route of ROUTES) {
    // Two dynamic segments, e.g. /yatra/hotels/:temple_name/:dharamshala_name.
    // Checked before the single-segment form so the more specific pattern wins.
    if (route.pattern.endsWith('/:a/:b')) {
      const prefix = route.pattern.slice(0, -'/:a/:b'.length);
      if (pathname.startsWith(`${prefix}/`)) {
        const rest = pathname.slice(prefix.length + 1).split('/');
        if (rest.length === 2 && rest[0] && rest[1]) return { render: route.render };
      }
      continue;
    }
    if (route.pattern.endsWith('/:slug')) {
      const prefix = route.pattern.slice(0, -'/:slug'.length);
      if (pathname.startsWith(`${prefix}/`)) {
        const rest = pathname.slice(prefix.length + 1);
        if (rest.length > 0 && !rest.includes('/')) return { render: route.render };
      }
      continue;
    }
    if (pathname === route.pattern) return { render: route.render };
  }

  return null;
};

export const ssrRoutePatterns = (): string[] => ROUTES.map((r) => r.pattern);
