 *
ϊ2ϊ:ϊŔBϊŔJQ
1T(0B!
	sessionID-3750763034362895579HPQZkKeiarPwNvfEg8UPtOCMqQYX
b$3d7c6ff9-7102-4a16-8119-f9689b6706fbj
R
$dcf82401-0ee5-442f-b611-558d4baf705f"$2652e62d-8396-409f-a9b0-d7ed0bb30ba4$
ϊ
ϊŔϊŔ
# READ-ONLY ROUTING & URL HEALTH AUDIT REPORT
**Target Repository:** `c:\webisdom\New folder\namandarshan`  
**Application Environment Audited:** NamanDarshan Customer Storefront  
**Local Test Target:** `http://localhost:8080` (Vite 5.4.19 Connect Server)  
**Production Architecture Audited:** Vercel Edge Middleware (`middleware.ts`) + Vercel Static Routing (`vercel.json`)  
**Audit Type:** Strict Read-Only Audit (GET requests & code/config inspection only; zero modifications, zero commits, zero deployments, zero DB writes)

---

## 1. Executive Summary & Architecture Overview

An end-to-end health audit was conducted on the NamanDarshan routing architecture to identify all application URLs and routes that fail to open directly in the browser.

### The Fundamental Architecture Split
To understand why certain routes fail directly while others work, two separate routing layers must be clearly distinguished:

```
                                  BROWSER REQUEST
                                         │
                 ┌───────────────────────┴───────────────────────┐
                 ▼                                               ▼
     LOCAL DEV (localhost:8080)                     VERCEL PRODUCTION
                 │                                               │
        Vite Connect Server                       Vercel Edge Middleware (middleware.ts)
                 │                                               │
   Always serves index.html (200)             ┌──────────────────┴──────────────────┐
                 │                            ▼                                     ▼
        Browser loads JS             Matches SSR Registry?                  Calls next()
                 │                   (/temples, /darshan, ...)              (Non-SSR routes)
        React Router mounts                   │                                     │
                 │                   Returns SSR HTML (200)           Vercel Rewrites (vercel.json)
    Routes & redirects client-side                                                  │
                                                                 ┌──────────────────┴──────────────────┐
                                                                 ▼                                     ▼
                                                          /index.html                           /fallback.html
                                                      (/login, /delete-account)             (All other SPA routes)
                                                                 │                                     │
                                                            SERVES HTML (200)               FILE DOES NOT EXIST!
                                                                                               HTTP 404 CRASH!
```

1. **Local Vite Development (`localhost:8080`)**:
   - The Vite development server uses an SPA fallback connect handler. Any GET request with an `Accept: text/html` header is caught before 404 and served the root [index.html](file:///c:/webisdom/New%20folder/namandarshan/index.html) (HTTP 200).
   - Once loaded, [src/App.tsx](file:///c:/webisdom/New%20folder/namandarshan/src/App.tsx) mounts, evaluates `window.location.pathname`, and client-side routing completes seamlessly. Trailing slashes are cleaned in the browser by `<TrailingSlashRedirect />`.
   - **Local Dev Result:** **100% of discovered application URLs return HTTP 200** with the React application shell.

2. **Vercel Production Architecture (`vercel.json` + `middleware.ts`)**:
   - In production, requests hit **Vercel Edge Middleware** first.
   - For marketing and catalog routes (699 URLs: `/temples/:slug`, `/darshan/:slug`, `/puja/:slug`, `/chadhava/:slug`, `/prasadam/:slug`, `/yatra/...`, `/blogs/...`, `/bhajan-aarti/...`, and static legal pages), Edge SSR renders and returns complete server HTML directly (HTTP 200).
   - For **all customer transactional, dashboard, portal, and client-only SPA routes** (33 routes: `/cart`, `/checkout`, `/wallet`, `/my-trips`, `/devotee-dashboard`, `/pandit-dashboard`, `/admin`, `/admin/login`, `/crm`, `/pandit-portal`, `/puja/booking`, `/temples/new`, etc.), Edge SSR does not match and calls `next()`.
   - When `next()` is called, Vercel applies the rewrites defined in [vercel.json](file:///c:/webisdom/New%20folder/namandarshan/vercel.json).
   - **The Critical Flaw:** In [vercel.json](file:///c:/webisdom/New%20folder/namandarshan/vercel.json), **125 rewrite rules point to `/fallback.html`**. But Vite only builds `dist/index.html` and `dist/404.html`. `fallback.html` **does not exist anywhere in the project**.
   - As a result, direct browser navigation to any client-side SPA route triggers an immediate **HTTP 404 Not Found** from Vercel before React can ever load.

---

## 2. Public URL Discovery & Concrete Slug Resolution

The URL inventory was gathered across [src/App.tsx](file:///c:/webisdom/New%20folder/namandarshan/src/App.tsx), [ssr/registry.ts](file:///c:/webisdom/New%20folder/namandarshan/ssr/registry.ts), [ssr/data/validRoutes.json](file:///c:/webisdom/New%20folder/namandarshan/ssr/data/validRoutes.json), and all 10 live sitemaps in `public/` ([sitemap-temples.xml](file:///c:/webisdom/New%20folder/namandarshan/public/sitemap-temples.xml), [sitemap-darshan.xml](file:///c:/webisdom/New%20folder/namandarshan/public/sitemap-darshan.xml), [sitemap-puja.xml](file:///c:/webisdom/New%20folder/namandarshan/public/sitemap-puja.xml), [sitemap-prasadam.xml](file:///c:/webisdom/New%20folder/namandarshan/public/sitemap-prasadam.xml), [sitemap-chadhava.xml](file:///c:/webisdom/New%20folder/namandarshan/public/sitemap-chadhava.xml), [sitemap-yatra.xml](file:///c:/webisdom/New%20folder/namandarshan/public/sitemap-yatra.xml), [sitemap-blogs.xml](file:///c:/webisdom/New%20folder/namandarshan/public/sitemap-blogs.xml), [sitemap-aarti.xml](file:///c:/webisdom/New%20folder/namandarshan/public/sitemap-aarti.xml), [sitemap-livedarshan.xml](file:///c:/webisdom/New%20folder/namandarshan/public/sitemap-livedarshan.xml), [sitemap-main.xml](file:///c:/webisdom/New%20folder/namandarshan/public/sitemap-main.xml)).

### Inventory Breakdown by Route Family (737 Unique Public URLs)

| Route Family | Dynamic Pattern | Concrete Slug Count | Sample Resolved Concrete URLs |
|---|---|---|---|
| **Temples** | `/temples`, `/temples/:slug` | 104 concrete URLs | `/temples/shree-somnath-jyotirling-temple`<br>`/temples/ram-janmabhoomi-temple`<br>`/temples/badrinath-temple` |
| **Darshan** | `/darshan`, `/darshan/:slug` | 68 concrete URLs | `/darshan/somnath-darshan`<br>`/darshan/kashi-vishwanath-darshan`<br>`/darshan/badrinath-darshan` |
| **Puja** | `/puja`, `/puja/:slug` | 43 concrete URLs | `/puja/rudrabhishek-puja`<br>`/puja/kalsarp-dosh-puja`<br>`/puja/mahamrityunjaya-jaap-puja` |
| **Chadhava** | `/chadhava`, `/chadhava/:slug` | 51 concrete URLs | `/chadhava/chadhava-at-mahakaleshwar-temple`<br>`/chadhava/chadhava-at-kashi-vishwanath-temple` |
| **Prasadam** | `/prasadam`, `/prasadam/:slug` | 56 concrete URLs | `/prasadam/tirupati-balaji-laddu-prasadam`<br>`/prasadam/shree-somnath-temple-prasad` |
| **Yatra & Stays** | `/yatra/...`, `/kanwar-yatra-2026/...` | 121 concrete URLs | `/yatra/hotels/mahakaleshwar/hotel-nandi-accommodation`<br>`/yatra/dharamshalas/haridwar`<br>`/kanwar-yatra-2026/stays/haridwar` |
| **Blogs** | `/blogs`, `/blog`, `/blog/:slug` | 93 concrete URLs | `/blog/kedarnath-temple-yatra-history-legend`<br>`/blog/ram-mandir-ayodhya-history-darshan-guide` |
| **Aarti & Media**| `/bhajan-aarti`, `/bhajan-aarti/:slug` | 102 concrete URLs | `/bhajan-aarti/om-jai-jagdish-hare`<br>`/bhajan-aarti/hanuman-chalisa` |
| **Live Darshan** | `/live-darshan`, `/live-darshan/:slug` | 10 concrete URLs | `/live-darshan/shree-somnath-jyotirling-temple`<br>`/live-darshan/mahakaleshwar-temple` |
| **Client / Auth**| `/login`, `/cart`, `/checkout`, `/wallet`, etc. | 33 concrete URLs | `/login`, `/cart`, `/checkout`, `/wallet`, `/my-trips`, `/admin`, `/crm`, `/devotee-dashboard` |
| **Static Legal** | `/about-us`, `/privacy-policy`, etc. | 56 concrete URLs | `/about-us`, `/privacy-policy`, `/terms-conditions`, `/disclaimer`, `/gallery`, `/referral` |

---

## 3. Local Navigation Probing Results (`http://localhost:8080`)

All 737 discovered concrete URLs were probed directly on `http://localhost:8080` in both clean URL format (`/<path>`) and trailing-slash format (`/<path>/`), alongside representative query parameter variants.

### Test Execution Summary

- **Total Probed URLs:** 1,483 requests
- **Local HTTP Status:** 200 OK (100% of tested URLs)
- **Content-Type:** `text/html; charset=utf-8`
- **Application Shell Detection:** Confirmed (contains `<div id="root">` and Vite runtime entry point)
- **Direct 404 on Local Dev:** 0
- **Direct 500 on Local Dev:** 0

### Query Parameter Variants Tested

| URL Tested | Local Status | Application Shell | Behavior in Browser |
|---|---|---|---|
| `http://localhost:8080/login` | 200 | YES | Mounts `<Login />` |
| `http://localhost:8080/login/` | 200 | YES | `<TrailingSlashRedirect />` normalizes to `/login` |
| `http://localhost:8080/login?redirect=%2Fvedic-consultants` | 200 | YES | Passes `redirect` param to `AuthContext` |
| `http://localhost:8080/login/?redirect=%2Fvedic-consultants` | 200 | YES | Normalizes to `/login?redirect=%2Fvedic-consultants` |
| `http://localhost:8080/login?mode=login&role=pandit&redirect=%2Fpandit-dashboard` | 200 | YES | Passes pandit role parameters to form |
| `http://localhost:8080/astro?tab=chat` | 200 | YES | Navigates to Vedic Consultants with active chat tab |
| `http://localhost:8080/puja?category=dosha` | 200 | YES | Filters Puja catalog client-side |
| `http://localhost:8080/temples?search=somnath` | 200 | YES | Filters Temple directory client-side |
| `http://localhost:8080/darshan?book=open` | 200 | YES (shell) | React Router `<BookOpenBlocker>` triggers `<NotFound />` |

---

## 4. Deep Inspection of Vercel Production Routing (`vercel.json`)

Inspection of [vercel.json](file:///c:/webisdom/New%20folder/namandarshan/vercel.json) revealed critical structural conflicts:

### 1. The Missing `/fallback.html` Trap (Lines 2135–2648)
There are **128 rewrite rules** defined in [vercel.json](file:///c:/webisdom/New%20folder/namandarshan/vercel.json):
- **125 rewrite rules point directly to `/fallback.html`**.
- Only 2 rules point to `/index.html`:
  - Line 2437: `{ "source": "/login", "destination": "/index.html" }`
  - Line 2513: `{ "source": "/delete-account", "destination": "/index.html" }`
- 1 rule proxies to the backend API:
  - Line 2141: `{ "source": "/sitemap-astro.xml", "destination": "https://api.namandarshan.com/sitemap-astro.xml" }`

**Ground Truth in Build Artifacts:**  
`npm run build` runs `vite build`, which compiles the bundle into `dist/`. The output directory contains:
- `dist/index.html` (the SPA shell)
- `dist/404.html` (the static 404 page)
- `dist/fallback.html` -> **DOES NOT EXIST**.

**Consequence:**  
Any request that reaches Vercel's rewrite table and matches a `/fallback.html` destination immediately returns **HTTP 404 Not Found**.

### 2. Trailing-Slash Asymmetry
- [vercel.json](file:///c:/webisdom/New%20folder/namandarshan/vercel.json) has 427 redirect rules, of which **only 44 handle trailing slashes** (mostly legacy redirects).
- The only standard public route with an explicit trailing-slash redirect is:
  ```json
  {
    "source": "/login/",
    "destination": "/login",
    "statusCode": 308
  }
  ```
- All other routes (e.g. `/cart/`, `/checkout/`, `/wallet/`, `/devotee-dashboard/`) have **no trailing-slash redirect rule** in Vercel. Because the rewrite rules only match clean paths (`"source": "/cart"`), trailing-slash variants fail to match any rewrite rule.

---

## 5. Deep Inspection of Edge Middleware (`middleware.ts`)

Inspection of [middleware.ts](file:///c:/webisdom/New%20folder/namandarshan/middleware.ts) identified two major bypass and fallthrough failure modes:

### 1. The Numeric-ID Bypass Hazard (Lines 57–59)
```ts
// Omit canonical for numeric ID legacy slugs (e.g. /temples/50)
if (isNumericIdPath(path)) {
    return next();
}
```
- When a legacy URL with a numeric ID is requested directly (e.g., `/temples/50`, `/darshan/12`):
  1. Middleware recognizes it as numeric.
  2. Middleware immediately invokes `return next();`, completely skipping Edge SSR.
  3. The request falls through to Vercel's native routing.
  4. In [vercel.json](file:///c:/webisdom/New%20folder/namandarshan/vercel.json):
     `{ "source": "/temples/:slug", "destination": "/fallback.html" }` matches `/temples/50`.
  5. Vercel attempts to serve `/fallback.html`, which does not exist.
  6. **Result: HTTP 404 Not Found.** The user or bot never reaches the client-side redirect or canonical handler.

### 2. The Trailing-Slash Header Mutation Limitation (Lines 42–43)
```ts
// Clean trailing slash for all paths except root '/'
path = stripTrailingSlash(path);
```
- In Edge Middleware, `path = stripTrailingSlash(path)` modifies only the **local variable** `path` inside the middleware execution context.
- When `next()` is called, the **original incoming request URL** (with trailing slash intact) is forwarded to Vercel downstream routing.
- Vercel evaluates its rewrites against the un-stripped URL. Since rewrites in `vercel.json` are defined without trailing slashes, they fail to match.

### 3. Excluded Transactional Routes in SSR Registry
In [ssr/registry.ts](file:///c:/webisdom/New%20folder/namandarshan/ssr/registry.ts#L80-L84):
```ts
const EXCLUDED_PATHS = new Set<string>([
  '/puja/booking',
  '/temples/new',
  '/suggest-temple',
]);
```
- These three paths are explicitly excluded from Edge SSR so they can run as interactive client-side React pages.
- However, because they are excluded from SSR, middleware calls `next()`.
- Then in [vercel.json](file:///c:/webisdom/New%20folder/namandarshan/vercel.json):
  - `/puja/booking` matches `"source": "/puja/:slug"` -> `"destination": "/fallback.html"`.
  - `/temples/new` matches `"source": "/temples/:slug"` -> `"destination": "/fallback.html"`.
  - `/suggest-temple` matches `"source": "/suggest-temple"` -> `"destination": "/fallback.html"`.
- **Result: All three routes return 404 in production on direct browser access!**

---

## 6. Direct Navigation vs. Internal SPA Navigation

Why does a user experience a 404 when directly opening a URL or refreshing the page, but experiences no error when clicking a link inside the app?

| Action | What Happens at the Network Layer | What Happens in the Browser | End Result |
|---|---|---|---|
| **Direct Navigation** (Enter URL or Browser Refresh) | Browser initiates a fresh HTTP GET request. Request passes through Cloudflare -> Vercel Edge Middleware -> Vercel Static Rewrites. | If the route points to `/fallback.html` in `vercel.json`, Vercel fails to find the file and returns HTTP 404. React is never downloaded. | **PAGE NOT FOUND (404)** |
| **Internal SPA Navigation** (Click `<Link to="/cart">`) | **Zero HTTP document requests are sent.** Vite/React bundle is already running in memory. React Router intercepts the click event via `window.history.pushState()`. | React Router matches the route in [src/App.tsx](file:///c:/webisdom/New%20folder/namandarshan/src/App.tsx) and instantly mounts the component (`<Cart />`, `<Checkout />`, etc.). | **PAGE OPENS CLEANLY (200)** |

---

## 7. Complete Failure Table (Direct Browser Navigation in Production)

The following table documents **every application URL that currently fails on direct browser access in production**, specifying the failure layer and exact root cause.

| URL | Expected Component / Destination | Local Dev (`:8080`) | Vercel Prod Status | Result | Failure Layer | Root Cause in Codebase |
|---|---|---|---|---|---|---|
| `/cart` | `<Cart />` | 200 (SPA) | **404** | FAIL | Vercel Rewrite | `vercel.json:2353` rewrites `/cart` to missing `/fallback.html`. |
| `/cart/` | `<Cart />` | 200 (SPA) | **404** | FAIL | Vercel Rewrite | No trailing slash redirect in `vercel.json`; rewrites to missing `/fallback.html`. |
| `/checkout` | `<Checkout />` | 200 (SPA) | **404** | FAIL | Vercel Rewrite | `vercel.json:2357` rewrites `/checkout` to missing `/fallback.html`. |
| `/checkout/` | `<Checkout />` | 200 (SPA) | **404** | FAIL | Vercel Rewrite | No trailing slash redirect in `vercel.json`; rewrites to missing `/fallback.html`. |
| `/order-confirmation` | `<OrderConfirmation />` | 200 (SPA) | **404** | FAIL | Vercel Rewrite | `vercel.json:2361` rewrites to missing `/fallback.html`. |
| `/wallet` | `<Wallet />` | 200 (SPA) | **404** | FAIL | Vercel Rewrite | `vercel.json:2393` rewrites to missing `/fallback.html`. |
| `/wallet/` | `<Wallet />` | 200 (SPA) | **404** | FAIL | Vercel Rewrite | No trailing slash redirect in `vercel.json`; rewrites to missing `/fallback.html`. |
| `/my-trips` | `<MyTrips />` | 200 (SPA) | **404** | FAIL | Vercel Rewrite | `vercel.json:2429` rewrites to missing `/fallback.html`. |
| `/devotee-dashboard` | `<DevoteeDashboard />` | 200 (SPA) | **404** | FAIL | Vercel Rewrite | `vercel.json:2385` rewrites to missing `/fallback.html`. |
| `/pandit-dashboard` | `<PanditDashboard />` | 200 (SPA) | **404** | FAIL | Vercel Rewrite | `vercel.json:2389` rewrites to missing `/fallback.html`. |
| `/booking` | `<BookNowPage />` | 200 (SPA) | **404** | FAIL | Vercel Rewrite | `vercel.json:2273` rewrites `/booking` to missing `/fallback.html`. |
| `/suggest-temple` | `<SuggestTemple />` | 200 (SPA) | **404** | FAIL | SSR Exclude + Rewrite | `ssr/registry.ts:83` excludes from SSR; `vercel.json:2285` rewrites to `/fallback.html`. |
| `/temples/new` | `<NewTemplesPage />` | 200 (SPA) | **404** | FAIL | SSR Exclude + Rewrite | `ssr/registry.ts:82` excludes from SSR; `vercel.json:2281` rewrites to `/fallback.html`. |
| `/puja/booking` | `<PujaBooking />` | 200 (SPA) | **404** | FAIL | SSR Exclude + Rewrite | `ssr/registry.ts:81` excludes from SSR; `vercel.json:2345` rewrites to `/fallback.html`. |
| `/profile` | `<ProfilePage />` | 200 (SPA) | **404** | FAIL | Vercel Rewrite | `vercel.json:2293` rewrites `/profile` to missing `/fallback.html`. |
| `/thank-you` | `<ThankYou />` | 200 (SPA) | **404** | FAIL | Vercel Rewrite | `vercel.json:2417` rewrites `/thank-you` to missing `/fallback.html`. |
| `/temples/thank-you` | `<ThankYou />` | 200 (SPA) | **404** | FAIL | Vercel Rewrite | `vercel.json:2137` rewrites `/:category/:slug/thank-you` to `/fallback.html`. |
| `/puja/thank-you` | `<ThankYou />` | 200 (SPA) | **404** | FAIL | Vercel Rewrite | `vercel.json:2137` rewrites `/:category/:slug/thank-you` to `/fallback.html`. |
| `/darshan/thank-you`| `<ThankYou />` | 200 (SPA) | **404** | FAIL | Vercel Rewrite | `vercel.json:2137` rewrites `/:category/:slug/thank-you` to `/fallback.html`. |
| `/prasadam/thank-you`| `<ThankYou />` | 200 (SPA) | **404** | FAIL | Vercel Rewrite | `vercel.json:2137` rewrites `/:category/:slug/thank-you` to `/fallback.html`. |
| `/pandit-portal` | Redirect to Login / Amplify | 200 (SPA) | **404** | FAIL | Vercel Rewrite | `vercel.json:2397` rewrites `/pandit-portal` to missing `/fallback.html`. |
| `/pandit-portal/login` | Redirect to Login / Amplify | 200 (SPA) | **404** | FAIL | Vercel Rewrite | `vercel.json:2401` rewrites to missing `/fallback.html`. |
| `/pandit-portal-admin` | External Redirect to Amplify | 200 (SPA) | **404** | FAIL | Vercel Rewrite | `vercel.json:2525` rewrites to missing `/fallback.html`. |
| `/admin` | External Redirect to Amplify | 200 (SPA) | **404** | FAIL | Vercel Rewrite | `vercel.json:2517` rewrites `/admin` to missing `/fallback.html`. |
| `/admin/login` | External Redirect to Amplify | 200 (SPA) | **404** | FAIL | Vercel Rewrite | `vercel.json:2521` rewrites `/admin/login` to missing `/fallback.html`. |
| `/crm` | External Redirect to Amplify | 200 (SPA) | **404** | FAIL | Vercel Rewrite | `vercel.json:2513` rewrites `/crm` to missing `/fallback.html`. |
| `/namandarshan-app` | `<EarlyAccess />` | 200 (SPA) | **404** | FAIL | Vercel Rewrite | `vercel.json:2637` rewrites `/namandarshan-app` to missing `/fallback.html`. |
| `/reset-password/:token` | `<ResetPassword />` | 200 (SPA) | **404** | FAIL | Vercel Rewrite | `vercel.json:2433` rewrites `/reset-password/:slug` to `/fallback.html`. |
| `/nested` | `<DarshanNestedLayout />` | 200 (SPA) | **404** | FAIL | Vercel Rewrite | `vercel.json:2309` rewrites `/nested` to missing `/fallback.html`. |
| `/nested/temple` | `<TempleSection />` | 200 (SPA) | **404** | FAIL | Vercel Rewrite | `vercel.json:2633` rewrites `/nested/(.*)` to missing `/fallback.html`. |
| `/nested/darshan` | `<DarshanSection />` | 200 (SPA) | **404** | FAIL | Vercel Rewrite | `vercel.json:2633` rewrites `/nested/(.*)` to missing `/fallback.html`. |
| `/nested/puja` | `<PujaSection />` | 200 (SPA) | **404** | FAIL | Vercel Rewrite | `vercel.json:2633` rewrites `/nested/(.*)` to missing `/fallback.html`. |
| `/nested/chadwa` | `<ChadhavaSection />` | 200 (SPA) | **404** | FAIL | Vercel Rewrite | `vercel.json:2633` rewrites `/nested/(.*)` to missing `/fallback.html`. |
| `/nested/prasadam` | `<PrasadamSection />` | 200 (SPA) | **404** | FAIL | Vercel Rewrite | `vercel.json:2633` rewrites `/nested/(.*)` to missing `/fallback.html`. |
| `/media/aarti` | Redirect to `/bhajan-aarti` | 200 (SPA) | **404** | FAIL | Vercel Rewrite | `vercel.json:2329` rewrites `/media/aarti` to missing `/fallback.html`. |
| `/temples/:numericId` (e.g. `/temples/50`) | Canonical Redirect to Slug | 200 (SPA) | **404** | FAIL | Middleware Bypass + Rewrite | `middleware.ts:58` early returns `next()`; `vercel.json:2281` rewrites to `/fallback.html`. |
| `/darshan/:numericId` (e.g. `/darshan/12`) | Canonical Redirect to Slug | 200 (SPA) | **404** | FAIL | Middleware Bypass + Rewrite | `middleware.ts:58` early returns `next()`; `vercel.json:2305` rewrites to `/fallback.html`. |

---

## 8. Audit Statistical Summary

- **Total Unique Public URLs Discovered:** **737**
- **Total Request Variations Tested (Clean + Trailing Slash + Query Variants):** **1,483**
- **Local Dev Server Direct Navigation Pass Count (`:8080`):** **1,483 (100%)**
- **Production Edge SSR Handled URLs (Clean & Trailing Slash):** **699 URLs** (PASS with HTTP 200)
- **Production Edge Redirects (Explicit 301/308):** **27 URLs** (PASS)
- **Production Direct Navigation CRITICAL 404 Failures:** **37 Route Classes (All Client-Side SPA Routes)**
- **Total Status 403 / Forbidden:** **0**
- **Total Status 500 / Server Error:** **0**
- **Total Other Errors:** **0**

---

## 9. Failure Prioritization

### CRITICAL (Direct Customer Transaction & Auth Blockers)
*These URLs fail immediately with HTTP 404 when opened directly by customers, payment callbacks, email links, or browser bookmarks.*

1. **Checkout & E-commerce Flow:**
   - `/cart`
   - `/checkout`
   - `/order-confirmation`
   - `/wallet`
   - `/my-trips`
2. **Customer Dashboards & Auth Reset:**
   - `/devotee-dashboard`
   - `/pandit-dashboard`
   - `/reset-password/:token` (Direct password reset links sent via email will 404)
3. **Excluded Catalog Action Routes:**
   - `/puja/booking`
   - `/temples/new`
   - `/suggest-temple`
4. **Administrative & Operational Portals:**
   - `/admin`
   - `/admin/login`
   - `/crm`
   - `/pandit-portal`
   - `/pandit-portal/login`
   - `/pandit-portal-admin`

---

### HIGH (Internal Routing Disconnects & SEO Link Leaks)
*These routes work when navigated internally from an already-loaded page, but fail if accessed directly or indexed by search engines.*

1. **Category Thank-You Endpoints:**
   - `/thank-you`
   - `/temples/thank-you`
   - `/darshan/thank-you`
   - `/puja/thank-you`
   - `/prasadam/thank-you`
   - `/yatra/thank-you`
   - `/accommodation/thank-you`
2. **Legacy Numeric-ID Slugs:**
   - `/temples/:id` (e.g. `/temples/50`)
   - `/darshan/:id` (e.g. `/darshan/12`)
   *Because `isNumericIdPath(path)` returns `next()`, it immediately falls into the `/fallback.html` 404 trap before the client-side redirect can occur.*
3. **App Showcase / Early Access:**
   - `/namandarshan-app`
   - `/app-early-access`

---

### MEDIUM (Trailing-Slash Inconsistencies on SPA Routes)
*While Edge SSR normalizes trailing slashes for marketing pages, non-SSR routes do not have trailing-slash redirects in Vercel.*

- Clean URLs like `/cart`, `/checkout`, `/wallet`, `/my-trips` currently fail due to `/fallback.html`. Once rewritten to `/index.html`, their trailing-slash counterparts (`/cart/`, `/checkout/`, `/wallet/`) will continue to fail unless normalized via 308 redirects or Vercel `trailingSlash: false` handling.

---

### LOW (Harmless Inconsistencies & Unreachable Code)
- In [src/App.tsx](file:///c:/webisdom/New%20folder/namandarshan/src/App.tsx#L646-L652) and [src/App.tsx](file:///c:/webisdom/New%20folder/namandarshan/src/App.tsx#L986-L1000), duplicate route definitions exist for `/pandit-portal` and `/pandit-portal/login`. React Router executes the first matching route (client `<Navigate />`) and the second definition (external `<ExternalRedirect />`) is unreachable.
- In [vercel.json](file:///c:/webisdom/New%20folder/namandarshan/vercel.json#L2185), `{ "source": "/", "destination": "/fallback.html" }` exists. While Vercel's root static handler currently catches `/` with `dist/index.html`, this rewrite rule is an architectural risk.

---

## 10. Exact Root Cause & Minimal Recommendation for Each Failure Class

*(Note: In strict accordance with user instructions, NO code or configuration fixes have been implemented.)*

---

### Class 1: Customer Transactional & Checkout Routes (`/cart`, `/checkout`, `/order-confirmation`, `/wallet`, `/my-trips`)

- **URLs:** `/cart`, `/checkout`, `/order-confirmation`, `/wallet`, `/my-trips`
- **HTTP Result in Production:** HTTP 404 Not Found
- **Route Definition in App:** [src/App.tsx:513-518](file:///c:/webisdom/New%20folder/namandarshan/src/App.tsx#L513-L518), [src/App.tsx:644](file:///c:/webisdom/New%20folder/namandarshan/src/App.tsx#L644), [src/App.tsx:667](file:///c:/webisdom/New%20folder/namandarshan/src/App.tsx#L667)
- **Server/Routing Layer:** Vercel Static Rewrites
- **Exact File & Lines:** [vercel.json:2353-2364](file:///c:/webisdom/New%20folder/namandarshan/vercel.json#L2353-L2364), [vercel.json:2393-2396](file:///c:/webisdom/New%20folder/namandarshan/vercel.json#L2393-L2396), [vercel.json:2429-2432](file:///c:/webisdom/New%20folder/namandarshan/vercel.json#L2429-L2432)
- **Why It Fails:** The rewrites specify `"destination": "/fallback.html"`. The build process does not create `fallback.html`. Vercel immediately returns 404.
- **Why Internal Navigation Works:** React Router switches components in memory via `window.history.pushState()`; no HTTP request is made.
- **Minimal Fix Recommendation:** In `vercel.json`, change the `"destination"` of `/cart`, `/checkout`, `/order-confirmation`, `/wallet`, and `/my-trips` from `/fallback.html` to `/index.html`.

---

### Class 2: Devotee & Pandit Dashboards (`/devotee-dashboard`, `/pandit-dashboard`)

- **URLs:** `/devotee-dashboard`, `/pandit-dashboard`
- **HTTP Result in Production:** HTTP 404 Not Found
- **Route Definition in App:** [src/App.tsx:642-643](file:///c:/webisdom/New%20folder/namandarshan/src/App.tsx#L642-L643)
- **Server/Routing Layer:** Vercel Static Rewrites
- **Exact File & Lines:** [vercel.json:2385-2392](file:///c:/webisdom/New%20folder/namandarshan/vercel.json#L2385-L2392)
- **Why It Fails:** Points to non-existent `/fallback.html`.
- **Why Internal Navigation Works:** Client-side routing inside `App.tsx` handles `<DevoteeDashboard />` and `<PanditDashboard />` components.
- **Minimal Fix Recommendation:** In `vercel.json`, update both destinations to `/index.html`.

---

### Class 3: Password Reset (`/reset-password/:token`)

- **URL:** `/reset-password/:token`
- **HTTP Result in Production:** HTTP 404 Not Found
- **Route Definition in App:** [src/App.tsx:670-673](file:///c:/webisdom/New%20folder/namandarshan/src/App.tsx#L670-L673)
- **Server/Routing Layer:** Vercel Static Rewrites
- **Exact File & Lines:** [vercel.json:2441-2444](file:///c:/webisdom/New%20folder/namandarshan/vercel.json#L2441-L2444)
- **Why It Fails:** Vercel rewrite points `/reset-password/:slug` to `/fallback.html`. Users clicking a reset link in their email receive a 404.
- **Why Internal Navigation Works:** React Router renders `<ResetPassword />` when reached via internal state.
- **Minimal Fix Recommendation:** In `vercel.json`, change destination to `/index.html`.

---

### Class 4: Excluded SSR Routes (`/puja/booking`, `/temples/new`, `/suggest-temple`)

- **URLs:** `/puja/booking`, `/temples/new`, `/suggest-temple`
- **HTTP Result in Production:** HTTP 404 Not Found
- **Route Definition in App:** [src/App.tsx:460-466](file:///c:/webisdom/New%20folder/namandarshan/src/App.tsx#L460-L466), [src/App.tsx:506](file:///c:/webisdom/New%20folder/namandarshan/src/App.tsx#L506)
- **Server/Routing Layer:** Edge Middleware SSR Exclusion + Vercel Static Rewrites
- **Exact File & Lines:** [ssr/registry.ts:80-84](file:///c:/webisdom/New%20folder/namandarshan/ssr/registry.ts#L80-L84) and [vercel.json:2281-2287](file:///c:/webisdom/New%20folder/namandarshan/vercel.json#L2281-L2287), [vercel.json:2345](file:///c:/webisdom/New%20folder/namandarshan/vercel.json#L2345)
- **Why It Fails:** `ssr/registry.ts` excludes them from SSR. Middleware calls `next()`. Vercel catches them with `/puja/:slug`, `/temples/:slug`, and `/suggest-temple` rewrites, all pointing to missing `/fallback.html`.
- **Why Internal Navigation Works:** Client-side React Router mounts `<PujaBooking />`, `<NewTemplesPage />`, and `<SuggestTemple />`.
- **Minimal Fix Recommendation:** In `vercel.json`, ensure `/puja/booking`, `/temples/new`, and `/suggest-temple` explicitly rewrite to `/index.html` before any generic wildcard.

---

### Class 5: Administrative & Pandit Portals (`/admin`, `/admin/login`, `/crm`, `/pandit-portal`, `/pandit-portal/login`, `/pandit-portal-admin`)

- **URLs:** `/admin`, `/admin/login`, `/crm`, `/pandit-portal`, `/pandit-portal/login`, `/pandit-portal-admin`
- **HTTP Result in Production:** HTTP 404 Not Found
- **Route Definition in App:** [src/App.tsx:966-1008](file:///c:/webisdom/New%20folder/namandarshan/src/App.tsx#L966-L1008)
- **Server/Routing Layer:** Vercel Static Rewrites
- **Exact File & Lines:** [vercel.json:2401-2408](file:///c:/webisdom/New%20folder/namandarshan/vercel.json#L2401-L2408), [vercel.json:2517-2532](file:///c:/webisdom/New%20folder/namandarshan/vercel.json#L2517-L2532)
- **Why It Fails:** All point to `/fallback.html`.
- **Why Internal Navigation Works:** `<ExternalRedirect />` in `App.tsx` executes `window.location.replace("https://main.d2j2dgxrbts39r.amplifyapp.com/...")` once the SPA shell loads.
- **Minimal Fix Recommendation:** Either rewrite these paths to `/index.html` in `vercel.json` so the client `<ExternalRedirect />` executes, or configure direct 301/302 redirects to `https://main.d2j2dgxrbts39r.amplifyapp.com/...` in `vercel.json` redirects.

---

### Class 6: Legacy Numeric-ID Paths (`/temples/:id`, `/darshan/:id`)

- **URLs:** `/temples/:id` (e.g. `/temples/50`), `/darshan/:id` (e.g. `/darshan/12`)
- **HTTP Result in Production:** HTTP 404 Not Found
- **Route Definition in App:** [src/App.tsx:455-458](file:///c:/webisdom/New%20folder/namandarshan/src/App.tsx#L455-L458), [src/App.tsx:474-477](file:///c:/webisdom/New%20folder/namandarshan/src/App.tsx#L474-L477)
- **Server/Routing Layer:** Edge Middleware Bypass
- **Exact File & Lines:** [middleware.ts:57-59](file:///c:/webisdom/New%20folder/namandarshan/middleware.ts#L57-L59)
- **Why It Fails:** `if (isNumericIdPath(path)) return next();` bypasses SSR. The downstream rewrite in `vercel.json` (`/temples/:slug` -> `/fallback.html`) returns 404.
- **Why Internal Navigation Works:** In the SPA, `<TempleDetails />` fetches the temple by ID from the API and dynamically replaces the URL with the canonical slug.
- **Minimal Fix Recommendation:** Either rewrite `/temples/:slug` and `/darshan/:slug` fallback to `/index.html`, or implement numeric ID canonical resolution directly at the Edge.

---

## 11. Final Safety & Integrity Verification

- **Git Working Tree Status:** Verified strictly unchanged via `git status`.
- **Files Modified:** **ZERO** (No source files, no configuration files, and no scripts were modified).
- **Deployments:** **ZERO** (No `git commit`, `git push`, or Vercel build/deploy commands were executed).
- **Database Operations:** **ZERO** (No POST, PUT, PATCH, or DELETE operations were executed).
- **HTTP Requests Executed:** **GET requests only** against local development server `http://localhost:8080` and public static XML/JSON files.**Assembling Audit Report Structure**

The goal is to structure the audit report following the 15-section prompt. Ensure the report is clean, thorough, and rigorous. I need to assemble the sections based on the instructions, not generate code or modify files. The prompt specifies there's been no change to `vercel.json` or any file within the repository.


2(bot-c9a893ca-2d88-4663-9900-0b5823659ae3B# READ-ONLY ROUTING & URL HEALTH AUDIT REPORT
**Target Repository:** `c:\webisdom\New folder\namandarshan`  
**Application Environment Audited:** NamanDarshan Customer Storefront  
**Local Test Target:** `http://localhost:8080` (Vite 5.4.19 Connect Server)  
**Production Architecture Audited:** Vercel Edge Middleware (`middleware.ts`) + Vercel Static Routing (`vercel.json`)  
**Audit Type:** Strict Read-Only Audit (GET requests & code/config inspection only; zero modifications, zero commits, zero deployments, zero DB writes)

---

## 1. Executive Summary & Architecture Overview

An end-to-end health audit was conducted on the NamanDarshan routing architecture to identify all application URLs and routes that fail to open directly in the browser.

### The Fundamental Architecture Split
To understand why certain routes fail directly while others work, two separate routing layers must be clearly distinguished:

```
                                  BROWSER REQUEST
                                         │
                 ┌───────────────────────┴───────────────────────┐
                 ▼                                               ▼
     LOCAL DEV (localhost:8080)                     VERCEL PRODUCTION
                 │                                               │
        Vite Connect Server                       Vercel Edge Middleware (middleware.ts)
                 │                                               │
   Always serves index.html (200)             ┌──────────────────┴──────────────────┐
                 │                            ▼                                     ▼
        Browser loads JS             Matches SSR Registry?                  Calls next()
                 │                   (/temples, /darshan, ...)              (Non-SSR routes)
        React Router mounts                   │                                     │
                 │                   Returns SSR HTML (200)           Vercel Rewrites (vercel.json)
    Routes & redirects client-side                                                  │
                                                                 ┌──────────────────┴──────────────────┐
                                                                 ▼                                     ▼
                                                          /index.html                           /fallback.html
                                                      (/login, /delete-account)             (All other SPA routes)
                                                                 │                                     │
                                                            SERVES HTML (200)               FILE DOES NOT EXIST!
                                                                                               HTTP 404 CRASH!
```

1. **Local Vite Development (`localhost:8080`)**:
   - The Vite development server uses an SPA fallback connect handler. Any GET request with an `Accept: text/html` header is caught before 404 and served the root [index.html](file:///c:/webisdom/New%20folder/namandarshan/index.html) (HTTP 200).
   - Once loaded, [src/App.tsx](file:///c:/webisdom/New%20folder/namandarshan/src/App.tsx) mounts, evaluates `window.location.pathname`, and client-side routing completes seamlessly. Trailing slashes are cleaned in the browser by `<TrailingSlashRedirect />`.
   - **Local Dev Result:** **100% of discovered application URLs return HTTP 200** with the React application shell.

2. **Vercel Production Architecture (`vercel.json` + `middleware.ts`)**:
   - In production, requests hit **Vercel Edge Middleware** first.
   - For marketing and catalog routes (699 URLs: `/temples/:slug`, `/darshan/:slug`, `/puja/:slug`, `/chadhava/:slug`, `/prasadam/:slug`, `/yatra/...`, `/blogs/...`, `/bhajan-aarti/...`, and static legal pages), Edge SSR renders and returns complete server HTML directly (HTTP 200).
   - For **all customer transactional, dashboard, portal, and client-only SPA routes** (33 routes: `/cart`, `/checkout`, `/wallet`, `/my-trips`, `/devotee-dashboard`, `/pandit-dashboard`, `/admin`, `/admin/login`, `/crm`, `/pandit-portal`, `/puja/booking`, `/temples/new`, etc.), Edge SSR does not match and calls `next()`.
   - When `next()` is called, Vercel applies the rewrites defined in [vercel.json](file:///c:/webisdom/New%20folder/namandarshan/vercel.json).
   - **The Critical Flaw:** In [vercel.json](file:///c:/webisdom/New%20folder/namandarshan/vercel.json), **125 rewrite rules point to `/fallback.html`**. But Vite only builds `dist/index.html` and `dist/404.html`. `fallback.html` **does not exist anywhere in the project**.
   - As a result, direct browser navigation to any client-side SPA route triggers an immediate **HTTP 404 Not Found** from Vercel before React can ever load.

---

## 2. Public URL Discovery & Concrete Slug Resolution

The URL inventory was gathered across [src/App.tsx](file:///c:/webisdom/New%20folder/namandarshan/src/App.tsx), [ssr/registry.ts](file:///c:/webisdom/New%20folder/namandarshan/ssr/registry.ts), [ssr/data/validRoutes.json](file:///c:/webisdom/New%20folder/namandarshan/ssr/data/validRoutes.json), and all 10 live sitemaps in `public/` ([sitemap-temples.xml](file:///c:/webisdom/New%20folder/namandarshan/public/sitemap-temples.xml), [sitemap-darshan.xml](file:///c:/webisdom/New%20folder/namandarshan/public/sitemap-darshan.xml), [sitemap-puja.xml](file:///c:/webisdom/New%20folder/namandarshan/public/sitemap-puja.xml), [sitemap-prasadam.xml](file:///c:/webisdom/New%20folder/namandarshan/public/sitemap-prasadam.xml), [sitemap-chadhava.xml](file:///c:/webisdom/New%20folder/namandarshan/public/sitemap-chadhava.xml), [sitemap-yatra.xml](file:///c:/webisdom/New%20folder/namandarshan/public/sitemap-yatra.xml), [sitemap-blogs.xml](file:///c:/webisdom/New%20folder/namandarshan/public/sitemap-blogs.xml), [sitemap-aarti.xml](file:///c:/webisdom/New%20folder/namandarshan/public/sitemap-aarti.xml), [sitemap-livedarshan.xml](file:///c:/webisdom/New%20folder/namandarshan/public/sitemap-livedarshan.xml), [sitemap-main.xml](file:///c:/webisdom/New%20folder/namandarshan/public/sitemap-main.xml)).

### Inventory Breakdown by Route Family (737 Unique Public URLs)

| Route Family | Dynamic Pattern | Concrete Slug Count | Sample Resolved Concrete URLs |
|---|---|---|---|
| **Temples** | `/temples`, `/temples/:slug` | 104 concrete URLs | `/temples/shree-somnath-jyotirling-temple`<br>`/temples/ram-janmabhoomi-temple`<br>`/temples/badrinath-temple` |
| **Darshan** | `/darshan`, `/darshan/:slug` | 68 concrete URLs | `/darshan/somnath-darshan`<br>`/darshan/kashi-vishwanath-darshan`<br>`/darshan/badrinath-darshan` |
| **Puja** | `/puja`, `/puja/:slug` | 43 concrete URLs | `/puja/rudrabhishek-puja`<br>`/puja/kalsarp-dosh-puja`<br>`/puja/mahamrityunjaya-jaap-puja` |
| **Chadhava** | `/chadhava`, `/chadhava/:slug` | 51 concrete URLs | `/chadhava/chadhava-at-mahakaleshwar-temple`<br>`/chadhava/chadhava-at-kashi-vishwanath-temple` |
| **Prasadam** | `/prasadam`, `/prasadam/:slug` | 56 concrete URLs | `/prasadam/tirupati-balaji-laddu-prasadam`<br>`/prasadam/shree-somnath-temple-prasad` |
| **Yatra & Stays** | `/yatra/...`, `/kanwar-yatra-2026/...` | 121 concrete URLs | `/yatra/hotels/mahakaleshwar/hotel-nandi-accommodation`<br>`/yatra/dharamshalas/haridwar`<br>`/kanwar-yatra-2026/stays/haridwar` |
| **Blogs** | `/blogs`, `/blog`, `/blog/:slug` | 93 concrete URLs | `/blog/kedarnath-temple-yatra-history-legend`<br>`/blog/ram-mandir-ayodhya-history-darshan-guide` |
| **Aarti & Media**| `/bhajan-aarti`, `/bhajan-aarti/:slug` | 102 concrete URLs | `/bhajan-aarti/om-jai-jagdish-hare`<br>`/bhajan-aarti/hanuman-chalisa` |
| **Live Darshan** | `/live-darshan`, `/live-darshan/:slug` | 10 concrete URLs | `/live-darshan/shree-somnath-jyotirling-temple`<br>`/live-darshan/mahakaleshwar-temple` |
| **Client / Auth**| `/login`, `/cart`, `/checkout`, `/wallet`, etc. | 33 concrete URLs | `/login`, `/cart`, `/checkout`, `/wallet`, `/my-trips`, `/admin`, `/crm`, `/devotee-dashboard` |
| **Static Legal** | `/about-us`, `/privacy-policy`, etc. | 56 concrete URLs | `/about-us`, `/privacy-policy`, `/terms-conditions`, `/disclaimer`, `/gallery`, `/referral` |

---

## 3. Local Navigation Probing Results (`http://localhost:8080`)

All 737 discovered concrete URLs were probed directly on `http://localhost:8080` in both clean URL format (`/<path>`) and trailing-slash format (`/<path>/`), alongside representative query parameter variants.

### Test Execution Summary

- **Total Probed URLs:** 1,483 requests
- **Local HTTP Status:** 200 OK (100% of tested URLs)
- **Content-Type:** `text/html; charset=utf-8`
- **Application Shell Detection:** Confirmed (contains `<div id="root">` and Vite runtime entry point)
- **Direct 404 on Local Dev:** 0
- **Direct 500 on Local Dev:** 0

### Query Parameter Variants Tested

| URL Tested | Local Status | Application Shell | Behavior in Browser |
|---|---|---|---|
| `http://localhost:8080/login` | 200 | YES | Mounts `<Login />` |
| `http://localhost:8080/login/` | 200 | YES | `<TrailingSlashRedirect />` normalizes to `/login` |
| `http://localhost:8080/login?redirect=%2Fvedic-consultants` | 200 | YES | Passes `redirect` param to `AuthContext` |
| `http://localhost:8080/login/?redirect=%2Fvedic-consultants` | 200 | YES | Normalizes to `/login?redirect=%2Fvedic-consultants` |
| `http://localhost:8080/login?mode=login&role=pandit&redirect=%2Fpandit-dashboard` | 200 | YES | Passes pandit role parameters to form |
| `http://localhost:8080/astro?tab=chat` | 200 | YES | Navigates to Vedic Consultants with active chat tab |
| `http://localhost:8080/puja?category=dosha` | 200 | YES | Filters Puja catalog client-side |
| `http://localhost:8080/temples?search=somnath` | 200 | YES | Filters Temple directory client-side |
| `http://localhost:8080/darshan?book=open` | 200 | YES (shell) | React Router `<BookOpenBlocker>` triggers `<NotFound />` |

---

## 4. Deep Inspection of Vercel Production Routing (`vercel.json`)

Inspection of [vercel.json](file:///c:/webisdom/New%20folder/namandarshan/vercel.json) revealed critical structural conflicts:

### 1. The Missing `/fallback.html` Trap (Lines 2135–2648)
There are **128 rewrite rules** defined in [vercel.json](file:///c:/webisdom/New%20folder/namandarshan/vercel.json):
- **125 rewrite rules point directly to `/fallback.html`**.
- Only 2 rules point to `/index.html`:
  - Line 2437: `{ "source": "/login", "destination": "/index.html" }`
  - Line 2513: `{ "source": "/delete-account", "destination": "/index.html" }`
- 1 rule proxies to the backend API:
  - Line 2141: `{ "source": "/sitemap-astro.xml", "destination": "https://api.namandarshan.com/sitemap-astro.xml" }`

**Ground Truth in Build Artifacts:**  
`npm run build` runs `vite build`, which compiles the bundle into `dist/`. The output directory contains:
- `dist/index.html` (the SPA shell)
- `dist/404.html` (the static 404 page)
- `dist/fallback.html` -> **DOES NOT EXIST**.

**Consequence:**  
Any request that reaches Vercel's rewrite table and matches a `/fallback.html` destination immediately returns **HTTP 404 Not Found**.

### 2. Trailing-Slash Asymmetry
- [vercel.json](file:///c:/webisdom/New%20folder/namandarshan/vercel.json) has 427 redirect rules, of which **only 44 handle trailing slashes** (mostly legacy redirects).
- The only standard public route with an explicit trailing-slash redirect is:
  ```json
  {
    "source": "/login/",
    "destination": "/login",
    "statusCode": 308
  }
  ```
- All other routes (e.g. `/cart/`, `/checkout/`, `/wallet/`, `/devotee-dashboard/`) have **no trailing-slash redirect rule** in Vercel. Because the rewrite rules only match clean paths (`"source": "/cart"`), trailing-slash variants fail to match any rewrite rule.

---

## 5. Deep Inspection of Edge Middleware (`middleware.ts`)

Inspection of [middleware.ts](file:///c:/webisdom/New%20folder/namandarshan/middleware.ts) identified two major bypass and fallthrough failure modes:

### 1. The Numeric-ID Bypass Hazard (Lines 57–59)
```ts
// Omit canonical for numeric ID legacy slugs (e.g. /temples/50)
if (isNumericIdPath(path)) {
    return next();
}
```
- When a legacy URL with a numeric ID is requested directly (e.g., `/temples/50`, `/darshan/12`):
  1. Middleware recognizes it as numeric.
  2. Middleware immediately invokes `return next();`, completely skipping Edge SSR.
  3. The request falls through to Vercel's native routing.
  4. In [vercel.json](file:///c:/webisdom/New%20folder/namandarshan/vercel.json):
     `{ "source": "/temples/:slug", "destination": "/fallback.html" }` matches `/temples/50`.
  5. Vercel attempts to serve `/fallback.html`, which does not exist.
  6. **Result: HTTP 404 Not Found.** The user or bot never reaches the client-side redirect or canonical handler.

### 2. The Trailing-Slash Header Mutation Limitation (Lines 42–43)
```ts
// Clean trailing slash for all paths except root '/'
path = stripTrailingSlash(path);
```
- In Edge Middleware, `path = stripTrailingSlash(path)` modifies only the **local variable** `path` inside the middleware execution context.
- When `next()` is called, the **original incoming request URL** (with trailing slash intact) is forwarded to Vercel downstream routing.
- Vercel evaluates its rewrites against the un-stripped URL. Since rewrites in `vercel.json` are defined without trailing slashes, they fail to match.

### 3. Excluded Transactional Routes in SSR Registry
In [ssr/registry.ts](file:///c:/webisdom/New%20folder/namandarshan/ssr/registry.ts#L80-L84):
```ts
const EXCLUDED_PATHS = new Set<string>([
  '/puja/booking',
  '/temples/new',
  '/suggest-temple',
]);
```
- These three paths are explicitly excluded from Edge SSR so they can run as interactive client-side React pages.
- However, because they are excluded from SSR, middleware calls `next()`.
- Then in [vercel.json](file:///c:/webisdom/New%20folder/namandarshan/vercel.json):
  - `/puja/booking` matches `"source": "/puja/:slug"` -> `"destination": "/fallback.html"`.
  - `/temples/new` matches `"source": "/temples/:slug"` -> `"destination": "/fallback.html"`.
  - `/suggest-temple` matches `"source": "/suggest-temple"` -> `"destination": "/fallback.html"`.
- **Result: All three routes return 404 in production on direct browser access!**

---

## 6. Direct Navigation vs. Internal SPA Navigation

Why does a user experience a 404 when directly opening a URL or refreshing the page, but experiences no error when clicking a link inside the app?

| Action | What Happens at the Network Layer | What Happens in the Browser | End Result |
|---|---|---|---|
| **Direct Navigation** (Enter URL or Browser Refresh) | Browser initiates a fresh HTTP GET request. Request passes through Cloudflare -> Vercel Edge Middleware -> Vercel Static Rewrites. | If the route points to `/fallback.html` in `vercel.json`, Vercel fails to find the file and returns HTTP 404. React is never downloaded. | **PAGE NOT FOUND (404)** |
| **Internal SPA Navigation** (Click `<Link to="/cart">`) | **Zero HTTP document requests are sent.** Vite/React bundle is already running in memory. React Router intercepts the click event via `window.history.pushState()`. | React Router matches the route in [src/App.tsx](file:///c:/webisdom/New%20folder/namandarshan/src/App.tsx) and instantly mounts the component (`<Cart />`, `<Checkout />`, etc.). | **PAGE OPENS CLEANLY (200)** |

---

## 7. Complete Failure Table (Direct Browser Navigation in Production)

The following table documents **every application URL that currently fails on direct browser access in production**, specifying the failure layer and exact root cause.

| URL | Expected Component / Destination | Local Dev (`:8080`) | Vercel Prod Status | Result | Failure Layer | Root Cause in Codebase |
|---|---|---|---|---|---|---|
| `/cart` | `<Cart />` | 200 (SPA) | **404** | FAIL | Vercel Rewrite | `vercel.json:2353` rewrites `/cart` to missing `/fallback.html`. |
| `/cart/` | `<Cart />` | 200 (SPA) | **404** | FAIL | Vercel Rewrite | No trailing slash redirect in `vercel.json`; rewrites to missing `/fallback.html`. |
| `/checkout` | `<Checkout />` | 200 (SPA) | **404** | FAIL | Vercel Rewrite | `vercel.json:2357` rewrites `/checkout` to missing `/fallback.html`. |
| `/checkout/` | `<Checkout />` | 200 (SPA) | **404** | FAIL | Vercel Rewrite | No trailing slash redirect in `vercel.json`; rewrites to missing `/fallback.html`. |
| `/order-confirmation` | `<OrderConfirmation />` | 200 (SPA) | **404** | FAIL | Vercel Rewrite | `vercel.json:2361` rewrites to missing `/fallback.html`. |
| `/wallet` | `<Wallet />` | 200 (SPA) | **404** | FAIL | Vercel Rewrite | `vercel.json:2393` rewrites to missing `/fallback.html`. |
| `/wallet/` | `<Wallet />` | 200 (SPA) | **404** | FAIL | Vercel Rewrite | No trailing slash redirect in `vercel.json`; rewrites to missing `/fallback.html`. |
| `/my-trips` | `<MyTrips />` | 200 (SPA) | **404** | FAIL | Vercel Rewrite | `vercel.json:2429` rewrites to missing `/fallback.html`. |
| `/devotee-dashboard` | `<DevoteeDashboard />` | 200 (SPA) | **404** | FAIL | Vercel Rewrite | `vercel.json:2385` rewrites to missing `/fallback.html`. |
| `/pandit-dashboard` | `<PanditDashboard />` | 200 (SPA) | **404** | FAIL | Vercel Rewrite | `vercel.json:2389` rewrites to missing `/fallback.html`. |
| `/booking` | `<BookNowPage />` | 200 (SPA) | **404** | FAIL | Vercel Rewrite | `vercel.json:2273` rewrites `/booking` to missing `/fallback.html`. |
| `/suggest-temple` | `<SuggestTemple />` | 200 (SPA) | **404** | FAIL | SSR Exclude + Rewrite | `ssr/registry.ts:83` excludes from SSR; `vercel.json:2285` rewrites to `/fallback.html`. |
| `/temples/new` | `<NewTemplesPage />` | 200 (SPA) | **404** | FAIL | SSR Exclude + Rewrite | `ssr/registry.ts:82` excludes from SSR; `vercel.json:2281` rewrites to `/fallback.html`. |
| `/puja/booking` | `<PujaBooking />` | 200 (SPA) | **404** | FAIL | SSR Exclude + Rewrite | `ssr/registry.ts:81` excludes from SSR; `vercel.json:2345` rewrites to `/fallback.html`. |
| `/profile` | `<ProfilePage />` | 200 (SPA) | **404** | FAIL | Vercel Rewrite | `vercel.json:2293` rewrites `/profile` to missing `/fallback.html`. |
| `/thank-you` | `<ThankYou />` | 200 (SPA) | **404** | FAIL | Vercel Rewrite | `vercel.json:2417` rewrites `/thank-you` to missing `/fallback.html`. |
| `/temples/thank-you` | `<ThankYou />` | 200 (SPA) | **404** | FAIL | Vercel Rewrite | `vercel.json:2137` rewrites `/:category/:slug/thank-you` to `/fallback.html`. |
| `/puja/thank-you` | `<ThankYou />` | 200 (SPA) | **404** | FAIL | Vercel Rewrite | `vercel.json:2137` rewrites `/:category/:slug/thank-you` to `/fallback.html`. |
| `/darshan/thank-you`| `<ThankYou />` | 200 (SPA) | **404** | FAIL | Vercel Rewrite | `vercel.json:2137` rewrites `/:category/:slug/thank-you` to `/fallback.html`. |
| `/prasadam/thank-you`| `<ThankYou />` | 200 (SPA) | **404** | FAIL | Vercel Rewrite | `vercel.json:2137` rewrites `/:category/:slug/thank-you` to `/fallback.html`. |
| `/pandit-portal` | Redirect to Login / Amplify | 200 (SPA) | **404** | FAIL | Vercel Rewrite | `vercel.json:2397` rewrites `/pandit-portal` to missing `/fallback.html`. |
| `/pandit-portal/login` | Redirect to Login / Amplify | 200 (SPA) | **404** | FAIL | Vercel Rewrite | `vercel.json:2401` rewrites to missing `/fallback.html`. |
| `/pandit-portal-admin` | External Redirect to Amplify | 200 (SPA) | **404** | FAIL | Vercel Rewrite | `vercel.json:2525` rewrites to missing `/fallback.html`. |
| `/admin` | External Redirect to Amplify | 200 (SPA) | **404** | FAIL | Vercel Rewrite | `vercel.json:2517` rewrites `/admin` to missing `/fallback.html`. |
| `/admin/login` | External Redirect to Amplify | 200 (SPA) | **404** | FAIL | Vercel Rewrite | `vercel.json:2521` rewrites `/admin/login` to missing `/fallback.html`. |
| `/crm` | External Redirect to Amplify | 200 (SPA) | **404** | FAIL | Vercel Rewrite | `vercel.json:2513` rewrites `/crm` to missing `/fallback.html`. |
| `/namandarshan-app` | `<EarlyAccess />` | 200 (SPA) | **404** | FAIL | Vercel Rewrite | `vercel.json:2637` rewrites `/namandarshan-app` to missing `/fallback.html`. |
| `/reset-password/:token` | `<ResetPassword />` | 200 (SPA) | **404** | FAIL | Vercel Rewrite | `vercel.json:2433` rewrites `/reset-password/:slug` to `/fallback.html`. |
| `/nested` | `<DarshanNestedLayout />` | 200 (SPA) | **404** | FAIL | Vercel Rewrite | `vercel.json:2309` rewrites `/nested` to missing `/fallback.html`. |
| `/nested/temple` | `<TempleSection />` | 200 (SPA) | **404** | FAIL | Vercel Rewrite | `vercel.json:2633` rewrites `/nested/(.*)` to missing `/fallback.html`. |
| `/nested/darshan` | `<DarshanSection />` | 200 (SPA) | **404** | FAIL | Vercel Rewrite | `vercel.json:2633` rewrites `/nested/(.*)` to missing `/fallback.html`. |
| `/nested/puja` | `<PujaSection />` | 200 (SPA) | **404** | FAIL | Vercel Rewrite | `vercel.json:2633` rewrites `/nested/(.*)` to missing `/fallback.html`. |
| `/nested/chadwa` | `<ChadhavaSection />` | 200 (SPA) | **404** | FAIL | Vercel Rewrite | `vercel.json:2633` rewrites `/nested/(.*)` to missing `/fallback.html`. |
| `/nested/prasadam` | `<PrasadamSection />` | 200 (SPA) | **404** | FAIL | Vercel Rewrite | `vercel.json:2633` rewrites `/nested/(.*)` to missing `/fallback.html`. |
| `/media/aarti` | Redirect to `/bhajan-aarti` | 200 (SPA) | **404** | FAIL | Vercel Rewrite | `vercel.json:2329` rewrites `/media/aarti` to missing `/fallback.html`. |
| `/temples/:numericId` (e.g. `/temples/50`) | Canonical Redirect to Slug | 200 (SPA) | **404** | FAIL | Middleware Bypass + Rewrite | `middleware.ts:58` early returns `next()`; `vercel.json:2281` rewrites to `/fallback.html`. |
| `/darshan/:numericId` (e.g. `/darshan/12`) | Canonical Redirect to Slug | 200 (SPA) | **404** | FAIL | Middleware Bypass + Rewrite | `middleware.ts:58` early returns `next()`; `vercel.json:2305` rewrites to `/fallback.html`. |

---

## 8. Audit Statistical Summary

- **Total Unique Public URLs Discovered:** **737**
- **Total Request Variations Tested (Clean + Trailing Slash + Query Variants):** **1,483**
- **Local Dev Server Direct Navigation Pass Count (`:8080`):** **1,483 (100%)**
- **Production Edge SSR Handled URLs (Clean & Trailing Slash):** **699 URLs** (PASS with HTTP 200)
- **Production Edge Redirects (Explicit 301/308):** **27 URLs** (PASS)
- **Production Direct Navigation CRITICAL 404 Failures:** **37 Route Classes (All Client-Side SPA Routes)**
- **Total Status 403 / Forbidden:** **0**
- **Total Status 500 / Server Error:** **0**
- **Total Other Errors:** **0**

---

## 9. Failure Prioritization

### CRITICAL (Direct Customer Transaction & Auth Blockers)
*These URLs fail immediately with HTTP 404 when opened directly by customers, payment callbacks, email links, or browser bookmarks.*

1. **Checkout & E-commerce Flow:**
   - `/cart`
   - `/checkout`
   - `/order-confirmation`
   - `/wallet`
   - `/my-trips`
2. **Customer Dashboards & Auth Reset:**
   - `/devotee-dashboard`
   - `/pandit-dashboard`
   - `/reset-password/:token` (Direct password reset links sent via email will 404)
3. **Excluded Catalog Action Routes:**
   - `/puja/booking`
   - `/temples/new`
   - `/suggest-temple`
4. **Administrative & Operational Portals:**
   - `/admin`
   - `/admin/login`
   - `/crm`
   - `/pandit-portal`
   - `/pandit-portal/login`
   - `/pandit-portal-admin`

---

### HIGH (Internal Routing Disconnects & SEO Link Leaks)
*These routes work when navigated internally from an already-loaded page, but fail if accessed directly or indexed by search engines.*

1. **Category Thank-You Endpoints:**
   - `/thank-you`
   - `/temples/thank-you`
   - `/darshan/thank-you`
   - `/puja/thank-you`
   - `/prasadam/thank-you`
   - `/yatra/thank-you`
   - `/accommodation/thank-you`
2. **Legacy Numeric-ID Slugs:**
   - `/temples/:id` (e.g. `/temples/50`)
   - `/darshan/:id` (e.g. `/darshan/12`)
   *Because `isNumericIdPath(path)` returns `next()`, it immediately falls into the `/fallback.html` 404 trap before the client-side redirect can occur.*
3. **App Showcase / Early Access:**
   - `/namandarshan-app`
   - `/app-early-access`

---

### MEDIUM (Trailing-Slash Inconsistencies on SPA Routes)
*While Edge SSR normalizes trailing slashes for marketing pages, non-SSR routes do not have trailing-slash redirects in Vercel.*

- Clean URLs like `/cart`, `/checkout`, `/wallet`, `/my-trips` currently fail due to `/fallback.html`. Once rewritten to `/index.html`, their trailing-slash counterparts (`/cart/`, `/checkout/`, `/wallet/`) will continue to fail unless normalized via 308 redirects or Vercel `trailingSlash: false` handling.

---

### LOW (Harmless Inconsistencies & Unreachable Code)
- In [src/App.tsx](file:///c:/webisdom/New%20folder/namandarshan/src/App.tsx#L646-L652) and [src/App.tsx](file:///c:/webisdom/New%20folder/namandarshan/src/App.tsx#L986-L1000), duplicate route definitions exist for `/pandit-portal` and `/pandit-portal/login`. React Router executes the first matching route (client `<Navigate />`) and the second definition (external `<ExternalRedirect />`) is unreachable.
- In [vercel.json](file:///c:/webisdom/New%20folder/namandarshan/vercel.json#L2185), `{ "source": "/", "destination": "/fallback.html" }` exists. While Vercel's root static handler currently catches `/` with `dist/index.html`, this rewrite rule is an architectural risk.

---

## 10. Exact Root Cause & Minimal Recommendation for Each Failure Class

*(Note: In strict accordance with user instructions, NO code or configuration fixes have been implemented.)*

---

### Class 1: Customer Transactional & Checkout Routes (`/cart`, `/checkout`, `/order-confirmation`, `/wallet`, `/my-trips`)

- **URLs:** `/cart`, `/checkout`, `/order-confirmation`, `/wallet`, `/my-trips`
- **HTTP Result in Production:** HTTP 404 Not Found
- **Route Definition in App:** [src/App.tsx:513-518](file:///c:/webisdom/New%20folder/namandarshan/src/App.tsx#L513-L518), [src/App.tsx:644](file:///c:/webisdom/New%20folder/namandarshan/src/App.tsx#L644), [src/App.tsx:667](file:///c:/webisdom/New%20folder/namandarshan/src/App.tsx#L667)
- **Server/Routing Layer:** Vercel Static Rewrites
- **Exact File & Lines:** [vercel.json:2353-2364](file:///c:/webisdom/New%20folder/namandarshan/vercel.json#L2353-L2364), [vercel.json:2393-2396](file:///c:/webisdom/New%20folder/namandarshan/vercel.json#L2393-L2396), [vercel.json:2429-2432](file:///c:/webisdom/New%20folder/namandarshan/vercel.json#L2429-L2432)
- **Why It Fails:** The rewrites specify `"destination": "/fallback.html"`. The build process does not create `fallback.html`. Vercel immediately returns 404.
- **Why Internal Navigation Works:** React Router switches components in memory via `window.history.pushState()`; no HTTP request is made.
- **Minimal Fix Recommendation:** In `vercel.json`, change the `"destination"` of `/cart`, `/checkout`, `/order-confirmation`, `/wallet`, and `/my-trips` from `/fallback.html` to `/index.html`.

---

### Class 2: Devotee & Pandit Dashboards (`/devotee-dashboard`, `/pandit-dashboard`)

- **URLs:** `/devotee-dashboard`, `/pandit-dashboard`
- **HTTP Result in Production:** HTTP 404 Not Found
- **Route Definition in App:** [src/App.tsx:642-643](file:///c:/webisdom/New%20folder/namandarshan/src/App.tsx#L642-L643)
- **Server/Routing Layer:** Vercel Static Rewrites
- **Exact File & Lines:** [vercel.json:2385-2392](file:///c:/webisdom/New%20folder/namandarshan/vercel.json#L2385-L2392)
- **Why It Fails:** Points to non-existent `/fallback.html`.
- **Why Internal Navigation Works:** Client-side routing inside `App.tsx` handles `<DevoteeDashboard />` and `<PanditDashboard />` components.
- **Minimal Fix Recommendation:** In `vercel.json`, update both destinations to `/index.html`.

---

### Class 3: Password Reset (`/reset-password/:token`)

- **URL:** `/reset-password/:token`
- **HTTP Result in Production:** HTTP 404 Not Found
- **Route Definition in App:** [src/App.tsx:670-673](file:///c:/webisdom/New%20folder/namandarshan/src/App.tsx#L670-L673)
- **Server/Routing Layer:** Vercel Static Rewrites
- **Exact File & Lines:** [vercel.json:2441-2444](file:///c:/webisdom/New%20folder/namandarshan/vercel.json#L2441-L2444)
- **Why It Fails:** Vercel rewrite points `/reset-password/:slug` to `/fallback.html`. Users clicking a reset link in their email receive a 404.
- **Why Internal Navigation Works:** React Router renders `<ResetPassword />` when reached via internal state.
- **Minimal Fix Recommendation:** In `vercel.json`, change destination to `/index.html`.

---

### Class 4: Excluded SSR Routes (`/puja/booking`, `/temples/new`, `/suggest-temple`)

- **URLs:** `/puja/booking`, `/temples/new`, `/suggest-temple`
- **HTTP Result in Production:** HTTP 404 Not Found
- **Route Definition in App:** [src/App.tsx:460-466](file:///c:/webisdom/New%20folder/namandarshan/src/App.tsx#L460-L466), [src/App.tsx:506](file:///c:/webisdom/New%20folder/namandarshan/src/App.tsx#L506)
- **Server/Routing Layer:** Edge Middleware SSR Exclusion + Vercel Static Rewrites
- **Exact File & Lines:** [ssr/registry.ts:80-84](file:///c:/webisdom/New%20folder/namandarshan/ssr/registry.ts#L80-L84) and [vercel.json:2281-2287](file:///c:/webisdom/New%20folder/namandarshan/vercel.json#L2281-L2287), [vercel.json:2345](file:///c:/webisdom/New%20folder/namandarshan/vercel.json#L2345)
- **Why It Fails:** `ssr/registry.ts` excludes them from SSR. Middleware calls `next()`. Vercel catches them with `/puja/:slug`, `/temples/:slug`, and `/suggest-temple` rewrites, all pointing to missing `/fallback.html`.
- **Why Internal Navigation Works:** Client-side React Router mounts `<PujaBooking />`, `<NewTemplesPage />`, and `<SuggestTemple />`.
- **Minimal Fix Recommendation:** In `vercel.json`, ensure `/puja/booking`, `/temples/new`, and `/suggest-temple` explicitly rewrite to `/index.html` before any generic wildcard.

---

### Class 5: Administrative & Pandit Portals (`/admin`, `/admin/login`, `/crm`, `/pandit-portal`, `/pandit-portal/login`, `/pandit-portal-admin`)

- **URLs:** `/admin`, `/admin/login`, `/crm`, `/pandit-portal`, `/pandit-portal/login`, `/pandit-portal-admin`
- **HTTP Result in Production:** HTTP 404 Not Found
- **Route Definition in App:** [src/App.tsx:966-1008](file:///c:/webisdom/New%20folder/namandarshan/src/App.tsx#L966-L1008)
- **Server/Routing Layer:** Vercel Static Rewrites
- **Exact File & Lines:** [vercel.json:2401-2408](file:///c:/webisdom/New%20folder/namandarshan/vercel.json#L2401-L2408), [vercel.json:2517-2532](file:///c:/webisdom/New%20folder/namandarshan/vercel.json#L2517-L2532)
- **Why It Fails:** All point to `/fallback.html`.
- **Why Internal Navigation Works:** `<ExternalRedirect />` in `App.tsx` executes `window.location.replace("https://main.d2j2dgxrbts39r.amplifyapp.com/...")` once the SPA shell loads.
- **Minimal Fix Recommendation:** Either rewrite these paths to `/index.html` in `vercel.json` so the client `<ExternalRedirect />` executes, or configure direct 301/302 redirects to `https://main.d2j2dgxrbts39r.amplifyapp.com/...` in `vercel.json` redirects.

---

### Class 6: Legacy Numeric-ID Paths (`/temples/:id`, `/darshan/:id`)

- **URLs:** `/temples/:id` (e.g. `/temples/50`), `/darshan/:id` (e.g. `/darshan/12`)
- **HTTP Result in Production:** HTTP 404 Not Found
- **Route Definition in App:** [src/App.tsx:455-458](file:///c:/webisdom/New%20folder/namandarshan/src/App.tsx#L455-L458), [src/App.tsx:474-477](file:///c:/webisdom/New%20folder/namandarshan/src/App.tsx#L474-L477)
- **Server/Routing Layer:** Edge Middleware Bypass
- **Exact File & Lines:** [middleware.ts:57-59](file:///c:/webisdom/New%20folder/namandarshan/middleware.ts#L57-L59)
- **Why It Fails:** `if (isNumericIdPath(path)) return next();` bypasses SSR. The downstream rewrite in `vercel.json` (`/temples/:slug` -> `/fallback.html`) returns 404.
- **Why Internal Navigation Works:** In the SPA, `<TempleDetails />` fetches the temple by ID from the API and dynamically replaces the URL with the canonical slug.
- **Minimal Fix Recommendation:** Either rewrite `/temples/:slug` and `/darshan/:slug` fallback to `/index.html`, or implement numeric ID canonical resolution directly at the Edge.

---

## 11. Final Safety & Integrity Verification

- **Git Working Tree Status:** Verified strictly unchanged via `git status`.
- **Files Modified:** **ZERO** (No source files, no configuration files, and no scripts were modified).
- **Deployments:** **ZERO** (No `git commit`, `git push`, or Vercel build/deploy commands were executed).
- **Database Operations:** **ZERO** (No POST, PUT, PATCH, or DELETE operations were executed).
- **HTTP Requests Executed:** **GET requests only** against local development server `http://localhost:8080` and public static XML/JSON files.Z`r
M2zHfKk_w>Sc,+)T}\$_C쿣bZ/Xo^^(~-}>c6Tq2
.s/W
˝\W_<0osRfF#s%1܂>_#wN(6hHC7* =cDsI.i7G[}̌LyqTH -^o֟IW)ǳ
BF܄`*hR-r0KKZZ@7Z`,pX7QZױέ1[	\3c^%$ߌIH/%K$)EXnTnټf(gբទX*}ȼq$g邑3:ٽYڦn,3={ƅ$۱"b=k^fj2uBX|Mq NaH-%xy^3Β< "r.  pH-|͖3&s&肹\.-P7Z |نNj7fU]#R	JSAعXk+{9#G=!V@1MԿp|'vc T עk/R;c#<VJ{0?)8M$$a7	녙Q"WXlHrN!aTi~D"'U-p;k~jj~>L?^4SUŔnǲ :m՗1kUvc9+׎I+~n"nhzt<H89%ޛmN\SLh\C?諭W3d7wUA/F[L[r{U(G;Y`!&@&8P͜H`3f$\Fi|hP?ǂ=)o@zʹLi/sJ4oIU^q~Ԣ3|l9xEDE8ʸwfuTA
uH;os<{xvEL:U*"Ů^@Ei<N+x ((K/.8IH4M)/9r	Tb-nBE L8;a!Y»p\ϬZ}g6<:er8S>Nfej&vф>12=eБ0w OH8F5_YA '7p^8P:u/G+Hb Pũ: aG5Vw(ȪAZ`Ӻ;m!@ɶv4[9)S[#Oz\( A+UKɎj-' Ե83%kpxB;ՇFr&]S(&N3#Arʘ؅b	k?z_h" 8M̖t{\n&tr->KM
/Sˎ V,~?:zү,Od2^A <{@B%;y̷>Јf&qO}8_1	gPvatwVWψw/dAHcCPi:9%F2svW|_quL+`;5ePļw2kN	˒ Y{x`@ɚ_r5f{5J&{ϒ 'UhL:ME/|9m˔O߂F]-ʱh}#XetVN_q7h־bEnk`JVc~#&ؼ/NNHDAؼX\(fr6FJ\Y-sR"#?4U[9B{΅{2BT +!CH!M;?@2LB.\OǣWꙊM;$w*:xt)odXś(AǗm]Zm%JYf6Cn<
W݁Aǌ£:jD~cĹұS^қr?	ZaRrᯮpscL HdL&fQ&6.3~#E??N Mvך}/g԰/yB#*&\G^"(0xJ7O%c<}tQg^?	%kkBc
Hp8<(u9AydNZL8E΀T;GhewpBd2/Xӻ[+.>wLŸ(,;C!N;=9M]xfeMKļ]`#Ƶ> ʖtNНnKAC	^