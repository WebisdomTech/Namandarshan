# NamanDarshan – Razorpay Payment Integration Audit Report

| | |
|---|---|
| **Audit date** | 2026-11-02 |
| **Trigger** | Razorpay Support Ticket #21649820 – payment `Authorized`, not `Captured`, "initiated without an associated Order ID" |
| **Repository** | `namandarshan` (branch `namandarshan-old-version`, HEAD `2c4d236`) |
| **Mode** | Strictly read-only. No source, config, env, dashboard, DB or payment was modified. No payment / capture / refund was initiated. No secret values are reproduced in this report. |

---

## A. Executive Summary

**Overall health: POOR – one confirmed production-impacting defect, several critical/high risks, and a large blind spot (the production payment backend is not in this repository).**

### Confirmed root cause (code-level, with git evidence)

The shared **Product / Prasad / Occasion checkout** (`src/pages/Checkout/index.tsx`, `handlePayment`) opens Razorpay Checkout **without `order_id`**. The backend *does* create a Razorpay Order and returns its id (`paymentData.razorpayOrderId`), and the id *is* passed into `handlePayment(orderId, …)` — but the `options` object never uses it.

The line `order_id: orderId,` was **deleted in commit `7740475` (2026-10-23, "wrong prices fix , dual address temple redirection fix")**. Since that commit, every payment from `/checkout` is a "standalone" payment that Razorpay cannot link to an order. Razorpay's automatic capture only applies to order-linked payments, so these payments stay in `authorized` until someone captures them manually; uncaptured payments are later auto-refunded by Razorpay. This matches every point in the Razorpay support response.

### Second at-risk flow

The **Diwali Puja (India + NRI)** modal (`src/pages/DiwaliPuja/components/DiwaliBookingModal.tsx`) adds `order_id` **only if** order creation succeeded. In every other case it silently opens Checkout without an order, using a **hard-coded live key**. It also shows "Payment Received Successfully" regardless of the verification result.

### Flows verified as correctly linking `order_id`

- **Wallet recharge** (`WalletContext.rechargeWallet` → `/api/payments/recharge` → `/api/payments/verify`)
- **Chadhava** (`BookNow` page → `/api/package/:phone/create-payment`)

### Other critical risks found

1. `POST /api/wallet/recharge` (`backend/api/routes/wallet.js:274`) credits **any amount** to the caller's wallet **with no payment at all**.
2. `backend/.env` is **committed to git** (6 commits of history) and holds populated database URIs, the JWT secret and third-party API keys. It does **not** hold the Razorpay secret.
3. **No Razorpay webhook handler exists in this repository.** There is no `RAZORPAY_WEBHOOK_SECRET` and no capture/refund logic anywhere, so nothing reconciles `authorized` / `captured` / `failed` / `refunded` states.
4. The backend for the Product/Prasad/Chadhava flows is missing: `backend/api/routes/package.js` is referenced but not in the repo. Production traffic goes to `https://api.namandarshan.com/v1/*`, a codebase that was **not available for audit**.

---

## B. Project Payment Architecture

### Stack

| Layer | Technology | Evidence |
|---|---|---|
| Frontend | React 18 + Vite 5 + TypeScript SPA, react-router 6, shadcn/Radix UI, Capacitor (Android/iOS shells); SSR/prerender scripts | `package.json`, `src/App.tsx`, `vite.config.ts`, `ssr/` |
| Razorpay (frontend) | `checkout.js` loaded on demand via `src/utils/razorpay.ts` (`loadRazorpay`). `react-razorpay@^3.0.1` is a dependency but **unused**. | `src/utils/razorpay.ts:1-65` |
| API base | Prod: `VITE_API_URL`/`VITE_API_BASE_URL` or default `https://api.namandarshan.com`. Dev: `http://localhost:5001`. Legacy `/api/*` paths are translated to `/v1/*`. | `src/utils/api.ts:5-6, 96-153` |
| Backend (in repo) | Express 4 + Mongoose 7 (CommonJS), `razorpay@^2.9.6` SDK | `backend/package.json`, `backend/server/index.js`, `backend/api/index.js` |
| Database | MongoDB (Mongoose), with an **in-memory Map fallback** when Mongo is not ready | `backend/api/services/payments.js:9, 46-48, 104-115` |
| Hosting/CI | Vercel / AWS Amplify / Jenkins configs (frontend) | `vercel.json`, `amplify.yml`, `Jenkinsfile` |

### The in-repo backend is not production and is not runnable

`backend/server/index.js` and `backend/api/index.js` `require()` **more than 30 modules that do not exist** in the repo. Among them:

- `../api/routes/package` ← **the Product/Prasad/Chadhava payment backend**
- `../api/routes/upload`, `../api/routes/leads`, `../api/routes/crm-auth`, `../api/routes/admin-auth`
- `../api/services/activeSessionBilling`

`helmet`, `compression`, `morgan` and `express-rate-limit` are also used but missing from `backend/package.json`.

**Conclusion:** the production API (`api.namandarshan.com/v1/...`) is a different/newer codebase. Every backend statement in this report about `/api/package/*`, `/api/bookings/:id/create-payment|verify-payment|status` and `/v1/webhooks/razorpay` is therefore **"not auditable – code absent"**, not "verified".

### End-to-end flow (as implemented)

```
Customer ─► React page (Checkout / BookNow / DiwaliBookingModal / RechargeModal)
          ─► POST lead/booking  (/api/bookings → /v1/me/consultations)          [all except wallet]
          ─► POST package       (/api/package  → /v1/me/service-packages)       [Checkout, Chadhava]
          ─► POST create-payment (backend calls razorpay.orders.create)         ─► Razorpay Order (order_xxx)
          ─► window.Razorpay(options).open()
                 options.order_id   ✅ Wallet, ✅ BookNow(Chadhava),
                                    ❌ Checkout (Products/Prasad), ⚠️ Diwali (conditional)
          ─► handler(response) ─► POST verify (HMAC check)  ─► DB status "paid"/"confirmed"
          ─► Webhook ─► ❌ NOT IMPLEMENTED in repo (prod path /v1/webhooks/razorpay, code unavailable)
          ─► Capture  ─► ❌ No capture API call anywhere; relies on Razorpay auto-capture (order-linked only)
```

---

## C. Payment Flow Inventory

| # | Flow | Entry points | Payment component | Create-order endpoint | `order_id` in Checkout? | Verify endpoint | Status |
|---|---|---|---|---|---|---|---|
| 1 | **Products** | `src/pages/Product/ProductDetails.tsx:64` (add to cart), `:79` (buy now → `/checkout`); `src/pages/Cart/index.tsx:18`; `src/pages/Occasions/OccasionDetail.tsx:322, 361` | `src/pages/Checkout/index.tsx` `handlePayment` (291-376) | `POST /api/package/:mobile/create-payment` (`Checkout:527`) | ❌ **Missing** | `POST /api/package/verify-payment` (`Checkout:304`) | **AFFECTED – ROOT CAUSE** |
| 2 | **Prasad** | `src/pages/Prasadam/PrasadamDetails.tsx:365, 415`; `src/pages/Prasadam/components/PrasadamCard.tsx` | Same `Checkout` | Same | ❌ **Missing** | Same | **AFFECTED – ROOT CAUSE** |
| 3 | **Chadhava** | `src/pages/Chadhava/components/BookingModal.tsx:141-179` → `navigate('/booking')` | `src/pages/BookNow/index.tsx` `handleBuyNow` (160-275) | `POST /api/package/:phone/create-payment` (`BookNow:174`) | ✅ `order_id: data.razorpayOrderId` (`BookNow:187`) | `POST /api/package/verify-payment` with `packageId` (`BookNow:208-218`) | Order-linked; other defects (see I) |
| 4a | **Puja (general)** | `src/pages/Puja/*`, `src/components/booking/PujaBookingModal.tsx` | — | — | n/a (inquiry/lead only) | — | No online payment (confirmed by `src/test/pujaInquiry.test.ts` cases 4-6) |
| 4b | **Diwali Puja (India / NRI)** | `src/pages/DiwaliPuja/DiwaliPujaIndia.tsx`, `DiwaliPujaNRI.tsx` | `src/pages/DiwaliPuja/components/DiwaliBookingModal.tsx` `triggerRazorpayPayment` (101-243) | `POST /api/bookings/:id/create-payment` (`:110`), maps to `/v1/me/consultations/:id/create-payment` | ⚠️ **Only if** create-payment succeeded (`:204-206`) | `POST /api/bookings/:id/verify-payment` (`:162`), result ignored | **AT RISK – can produce order-less payments** |
| 5 | **Temple services / Darshan / Yatra / Accommodation / Astro / Request service** | `src/components/booking/{BookingModal, YatraBookingModal, AccommodationBookingModal, AstroBookingModal, RequestServiceModal}.tsx` | — | — | n/a | — | Lead creation only (`POST /api/bookings`); no Razorpay usage |
| 6 | **Donations** | none found | — | — | n/a | — | No donation payment flow exists ("donat…" appears only in blog/Chadhava copy) |
| 7 | **Wallet recharge (astro consultations)** | `src/components/astrologer/RechargeModal.tsx:26` → `src/context/WalletContext.tsx:160-268` | `WalletContext.rechargeWallet` | `POST /api/payments/recharge` (`backend/api/routes/payments.js:187-222`) | ✅ `order_id: data.order.id` (`WalletContext.tsx:~230`) | `POST /api/payments/verify` (`payments.js:270-347`) | Order-linked; backend issues in F/J |
| 8 | **Consultation payment (`purpose: "consultation"`)** | none | — | **No route creates it** | — | `payments.js:316-320`, `:224-268` | Dormant/dead code path; consultations are paid from wallet balance (`bookings.js:530`) |
| 9 | **Staff payment links** | Endpoint map only: `/api/razorpay-direct-links → /v1/staff/finance/payment-links` (`src/utils/endpointMap.generated.ts:9`) | not in repo | — | — | — | Not auditable |

**Per-flow lifecycle details**

- **Products / Prasad (`Checkout.processOrder`, 378-560):**
  1. Client validates the form.
  2. `POST /api/bookings` creates a booking (`prasadamRes._id`).
  3. `POST /api/package` creates the package.
  4. `POST /api/package/:mobile/create-payment` sends body `{amount: totalAmount}`. This amount is **computed client-side**.
  5. `handlePayment` opens Razorpay **without `order_id`**.
  6. The handler calls `POST /api/package/verify-payment`, with no auth header and no `packageId`.
  7. If that succeeds, the client sends `PUT /api/bookings/:id/status {status:"confirmed", paymentId}` (also unauthenticated) and navigates to `/order-confirmation`.
  8. On failure the customer sees the toast "Payment verification failed." **The authorized money stays held at Razorpay.**
- **Chadhava:**
  1. `POST /api/bookings` (type `chadhava`).
  2. `POST /api/package`.
  3. The phone number is stored in `localStorage`, then `navigate('/booking')`.
  4. `BookNow` loads the package via `GET /api/package/:phone`, calls create-payment, and opens Checkout **with `order_id`**.
  5. Verify, then `/thank-you`.
- **Diwali:**
  1. `POST /api/bookings`. If it fails, `dbOrderId` stays the local `ND-DWL-xxxxxx` reference (`:271, 317`).
  2. If `dbOrderId` starts with `ND-DWL-`, create-payment is **skipped entirely** (`:108`), so `order_id` is guaranteed to be absent.
  3. If create-payment returns non-OK or throws, `razorpayOrderId` stays `null`, so `order_id` is again absent.
  4. Checkout opens anyway, with key `backendKeyId || VITE_RAZORPAY_KEY_ID || VITE_RZP_KEY_ID || <hard-coded live key>` (`:125-129`).
  5. The handler fires verify only when `dbOrderId` is a DB id, **swallows its result** (`.catch(() => null)`), and **always** shows success (`:176-185`).

---

## D. Order API Audit

### Order creation – in-repo backend (`backend/api/services/payments.js`)

| Check | Result | Evidence |
|---|---|---|
| Orders API called | ✅ `getRazorpayClient().orders.create({amount, currency, receipt, notes})` | `services/payments.js:83-88` |
| Created on backend | ✅ | same |
| SDK use | ✅ `new Razorpay({key_id, key_secret})` singleton | `:33-44` |
| Order id stored | ✅ `PaymentOrder.razorpayOrderId` (unique index) | `:89-105`, `models/PaymentOrder.js:5-10` |
| Returned to frontend | ✅ `publicCheckoutOrder` → `{key, order:{id, amount, currency, receipt}}` | `:59-74` |
| Amount → paise | ✅ `Math.round(Number(amount)*100)`; route rounds to whole rupees and bounds 50–50,000 | `:50-52`, `routes/payments.js:182-196` |
| Currency | `RAZORPAY_CURRENCY` or `INR` | `:81` |
| Receipt unique | ⚠️ Mostly: `prefix_<base36 ts>_<6 random chars>`, ≤40 chars. Not tied to an internal order id. | `:54-57` |
| `payment_capture` | ❌ **Not sent.** Capture behaviour is left entirely to the account's Dashboard setting. | `:83-88` |
| Linked to internal order | ✅ for wallet (`PaymentOrder` doc). The consultation link is dead code. | |
| Persistence | ⚠️ Falls back to a **process-memory Map** if Mongo is not ready. Lost on restart, not shared across instances. | `:104-115, 118-124` |

### Order creation – production package/booking endpoints

`/api/package/:mobile/create-payment` and `/api/bookings/:id/create-payment` are **not in the repo**. From the frontend contract we can infer they return `{razorpayOrderId, amount (paise), currency, key_id|key, packageId?}` (`Checkout:536-537`, `BookNow:181-218`, `Diwali:116-118`). Whether they send `payment_capture`, recompute the amount server-side, or persist the order id **cannot be verified**.

### Order ID mapping into Checkout – every `new Razorpay(options)` call

| File:line | `order_id` | Key source | Amount source | Verdict |
|---|---|---|---|---|
| `src/pages/Checkout/index.tsx:295-362, 365` | **absent** (`orderId` param unused; removed in `7740475`) | backend `key_id`/`key` → `VITE_RAZORPAY_KEY_ID` → `VITE_RZP_KEY_ID` → `""` | backend paise or `Math.round(total*100)` | ❌ **Critical** |
| `src/pages/DiwaliPuja/components/DiwaliBookingModal.tsx:137-208` | conditional (`:204-206`) | backend → env → **hard-coded live key literal** (`:129`) | `priceINR*100` (client) | ⚠️ **Critical** |
| `src/pages/BookNow/index.tsx:181-244` | ✅ `data.razorpayOrderId` | **only** `VITE_RZP_KEY_ID` (ignores the backend key) | `data.amount` | ✅ order-linked; ⚠️ key-mismatch risk |
| `src/context/WalletContext.tsx:~222-248` | ✅ `data.order.id` (guarded: aborts if missing) | backend `key` → `VITE_RZP_KEY_ID` | `data.order.amount` | ✅ |

There are no other `Razorpay(` instantiations in `src/`. `react-razorpay` is imported nowhere.

---

## E. Capture Configuration Audit

| Item | Finding |
|---|---|
| `payment_capture` on orders | Not set in any in-repo `orders.create` call (`services/payments.js:83-88`). Unknown for the production package/booking endpoints. |
| Manual capture (`razorpay.payments.capture`) | **Not implemented anywhere** (grep for `.capture(` / `payments.capture` returns zero hits in `src/` and `backend/`). |
| Webhook-driven capture | None. No webhook handler in the repo. |
| Account-level setting | Cannot be verified from code. It must be checked in the Razorpay Dashboard → *Account & Settings → Payment Capture* (read-only check by the account owner). |
| What the project relies on | **Implicitly on Razorpay automatic capture.** That only works for payments created against an Order. A payment made without `order_id` (Checkout flow; Diwali fallback) cannot be auto-captured, regardless of `payment_capture` or the dashboard setting. It remains `authorized` until captured via the API/Dashboard, or until Razorpay auto-refunds it after the capture window. |
| Differences between flows | Wallet and Chadhava: order-linked, so auto-capture applies if the account/order setting is on. Products/Prasad: never order-linked. Diwali: order-linked only on the happy path. |

**Important:** adding `payment_capture: 1` to the backend alone would **not** fix the incident. The defect is that the frontend never attaches the order to the payment. Both must be correct: `order_id` passed in Checkout, **and** auto-capture enabled (per order or at account level), or explicit server-side capture after verification.

---

## F. Payment Verification Audit

### In-repo `POST /api/payments/verify` (`backend/api/routes/payments.js:270-347`) – wallet/consultation

| # | Check | Result |
|---|---|---|
| 1-2 | payment id / order id received | ✅ required, else 400 (`:281-283`) |
| 3-4 | HMAC-SHA256 of `order_id|payment_id` on the backend | ✅ `services/payments.js:162-175` |
| 5 | Correct secret | ✅ `RZP_KEY_SECRET` (the API key secret; correct for checkout signatures) |
| 6 | Constant-time compare | ✅ length check + `crypto.timingSafeEqual` |
| 7 | Invalid signature rejected | ✅ 400 and order marked failed (`:309-312`) |
| 8 | Amount verified against the order | ❌ No `payments.fetch` – paid amount never compared with `amountPaise` |
| 9 | Currency verified | ❌ |
| 10 | Status checked server-side (`captured` vs `authorized`) | ❌ **A valid signature alone marks the order `paid` and credits the wallet**, even if the payment is only `authorized` and later auto-refunded. |
| 11 | Client callback not trusted alone | ✅ for wallet (server HMAC). ❌ for Diwali (UI success regardless). ⚠️ Checkout (`PUT …/status` is client-driven). |
| 12 | Duplicate verification | ⚠️ `status==='paid'` short-circuit (`:295-301`), but check → credit → mark-paid is **not atomic**. Concurrent requests can double-credit (see J-M01). |
| 13 | Payment id reuse across orders | ✅ The HMAC binds payment to order; ⚠️ `razorpayPaymentId` has no unique index. |
| 14 | Unauthorized marking as paid | ✅ JWT customer + email ownership check (`:271-293`); ⚠️ JWT secret has a hard-coded fallback (J-H07). |

### Production `/api/package/verify-payment` and `/api/bookings/:id/verify-payment`

Not in the repo, so they could not be audited. The frontend sends no `Authorization` header to either. Checkout also sends no `packageId`. With `order_id` missing, the Checkout handler's `response.razorpay_order_id` is `undefined`, so a correct server implementation **must** reject the request. That leaves the customer charged (authorized) with an unconfirmed order.

---

## G. Webhook Audit

| Item | Finding |
|---|---|
| Webhook route in repo | **None.** The only reference is the endpoint-map entry `"/api/razorpay-direct/webhook" → "/v1/webhooks/razorpay"` (`src/utils/endpointMap.generated.ts:8`), so a handler may exist in the production API, but its code is unavailable. |
| `RAZORPAY_WEBHOOK_SECRET` | Not referenced anywhere; absent from `backend/.env` and `backend/.env.example`. |
| Raw body for signature | The in-repo server applies `express.json({limit:"100mb"})` globally (`backend/server/index.js:319`), before any route. A future webhook route needs `express.raw()` mounted **before** this. |
| `payment.authorized` / `payment.captured` / `payment.failed` / `order.paid` / `refund.created` / `refund.processed` | **Not handled in repo.** |
| Idempotency / retries / event log | None; there is no event-id storage model. |
| Consequence | Delayed, dismissed or closed-tab payments are never reconciled. An `authorized` payment never becomes `captured` in the DB. Refunds are not reflected. Orders can stay stuck in `pending`/`new lead`, or be shown as paid while Razorpay later auto-refunds. |

---

## H. Database Audit

| Model | Payment fields | Status vocabulary | Issues |
|---|---|---|---|
| `backend/api/models/PaymentOrder.js` | `razorpayOrderId` (unique), `razorpayPaymentId`, `amount`, `amountPaise`, `currency`, `receipt`, `status`, `result`, `paidAt` | `created / paid / failed` | No `authorized / captured / refunded`; `purpose` enum only `consultation / wallet` – products/prasad/chadhava/diwali are **not** tracked here |
| `backend/api/models/Booking.js:142-150` (`payment` sub-doc) | `payment.status`, `payment.razorpayOrderId`, `payment.razorpayPaymentId` | `pending / paid / failed` | No capture/refund states, no amount/currency in the sub-doc |
| `Booking.js:151-180` (`status`) | Lead/CRM status mixed with payment status (`"paid"`, `"confirmed"`, `"converted/won"`, `""` …) | 25+ values | Payment state and sales-pipeline state share one field, so status mapping is ambiguous |
| `Booking.js:228-241` (consultation fields) | `amountPaid`, `paymentStatus` (free string), `razorpayOrderId`, `razorpayPaymentId`, `paidAt` | free text | Duplicates the `payment` sub-doc; two sources of truth |
| `backend/api/models/Order.js:10-14` | `amount`, `paymentStatus` (default `pending`, free string), `razorpayOrderId`, `razorpayPaymentId` | free text | Router `orders.js` is empty (4 lines), so the model is unused in-repo |
| `WalletTransaction.js:33` | `sourceId` (razorpay payment/order id) | — | **Not unique**, so it cannot enforce one credit per payment |
| Package model | — | — | **Not in repo** (prod `service-packages`) |

**Lifecycle chain:** Customer → Checkout → Booking (`/api/bookings`) → Package (`/api/package`) → Razorpay Order → Payment → DB.
For Products/Prasad the chain **breaks between Razorpay Order and Payment**: the order exists but no payment is ever linked to it. The payment exists unlinked, and the DB status depends on a verify call that cannot succeed. Expected data symptoms in production (to be checked **read-only** by the DB owner):

- Razorpay orders in state `created` with 0 attempts, one per `/checkout` attempt since 2026-10-23.
- Standalone payments (no `order_id`) in `authorized` state.
- Bookings/packages stuck in `pending`/`new lead`.
- Duplicate bookings and packages from retries (see I-H06).

---

## I. Frontend Audit

| ID | Issue | Evidence |
|---|---|---|
| I-1 | `order_id` missing from options | `Checkout/index.tsx:295-362` |
| I-2 | **Duplicate initiation**: `handlePayment(...)` is **not awaited** (`:537`). `finally { setIsLoading(false) }` (`:556-558`) re-enables "Proceed to buy" while the Razorpay modal is open or after dismissal. Each click makes a new booking, package and Razorpay order. | `Checkout:537, 556-558, 1311` |
| I-3 | No `modal.ondismiss` in Checkout; `payment.failed` only shows a toast – no backend failure record | `Checkout:367-369` |
| I-4 | Order confirmation depends on an unauthenticated client `PUT /api/bookings/:id/status {status:"confirmed"}`, and its failure is swallowed (`.catch(() => null)`) | `Checkout:315-322` |
| I-5 | Diwali shows "Payment Received Successfully" and `isPaid: true` **regardless of the verify response**, and fabricates `paymentId: PAY-xxxxxx` if absent | `DiwaliBookingModal.tsx:158-185` |
| I-6 | Diwali silently degrades to an order-less payment, or to a "PENDING-OFFLINE" success screen | `:108-123, 204-206, 230-241` |
| I-7 | Diwali "Complete Online Payment Now" retry calls `triggerRazorpayPayment` again, creating a **new** order each time, with no check for an existing authorized payment | `:450-457` |
| I-8 | BookNow shows the toast "Order … placed successfully!" immediately after `rzp.open()` – **before** payment | `BookNow/index.tsx:~266-269` |
| I-9 | BookNow prefill is hard-coded dummy data (`"Your Name"`, `your.email@example.com`, `9999999999`) | `BookNow:188-192` |
| I-10 | BookNow `payment.failed` posts `orderId: id` from `useParams()`, but the `/booking` route has no `:id` param (`App.tsx:477-479`), so it is always `undefined` | `BookNow:16, 250-258` |
| I-11 | BookNow relies on `localStorage.phoneNumber` to find the package (shared device / multi-tab ⇒ wrong package) | `BookNow:171-174` |
| I-12 | BookNow key comes only from `VITE_RZP_KEY_ID`. If the frontend build key ≠ the backend key that created the order, Checkout fails with an order/key mismatch. | `BookNow:182` |
| I-13 | No order-history / admin capture / refund UI in this repo (CRM is a separate app) | grep |
| I-14 | `RechargeModal` comment says the recharge "should … only call rechargeWallet() after payment success webhook" – there is no webhook | `RechargeModal.tsx:24-25` |

---

## J. Security Audit

| ID | Severity | Finding | Evidence |
|---|---|---|---|
| J-C01 | **Critical** | `POST /api/wallet/recharge` credits **any positive amount** to the authenticated user's wallet with **no payment** (source `manual-recharge-route`). Prod path would be `/v1/me/wallet/recharge` – verify whether the production API exposes the equivalent. | `backend/api/routes/wallet.js:274-294` |
| J-C02 | **Critical** | `backend/.env` is tracked in git, despite `.gitignore` rules, with 6 commits of history. Populated: `MONGODB_URI`, `WHATSAPP_MONGODB_URI`, `JWT_SECRET`, `GEMINI_API_KEY`, `VITE_GROQ_API_KEY`, `VITE_PANCHANG_AI_API_KEY`, `VITE_RZP_KEY_ID`. `RZP_KEY_ID`/`RZP_KEY_SECRET` are empty/absent, so **the Razorpay secret is not exposed here**. Treat all populated values as compromised and rotate them. | `git ls-files backend/.env`; `.gitignore:27,71` |
| J-H01 | High | Live Razorpay **key id** hard-coded in source as a fallback (a key id is public, but hard-coding pins prod mode into every build, including dev/staging). It equals the `VITE_RZP_KEY_ID` in `backend/.env`. | `DiwaliBookingModal.tsx:129` |
| J-H02 | High | Client-computed amounts sent to create-payment (`{amount: totalAmount}`, `{amount: priceINR}`). If the server trusts them, the customer can set the price. Server code is unavailable. | `Checkout:532`, `Diwali:113` |
| J-H03 | High | Unauthenticated, client-driven booking confirmation `PUT /api/bookings/:id/status` | `Checkout:315-322` |
| J-H04 | High | Verification checks the signature only; it never fetches the payment for `status/amount/currency` | `routes/payments.js:303-337` |
| J-H05 | High | `JWT_SECRET` hard-coded fallback `'namandarshan-secret'`: if the env var is missing, anyone can forge customer JWTs and pass `requireCustomer` | `backend/api/middleware/auth.js:20` |
| J-H06 | High | CRM auth trusts the `x-user-id` header and grants role `manager` to any value | `auth.js:5-16, 82-133` |
| J-H07 | High | Catalog write routes `POST/PUT/DELETE /api/prasadams`, `/api/chadhava` have **no auth middleware** (price/catalog tampering) | `routes/prasadams.js:39,60,81`; `routes/chadhava.js:31,50,71` |
| J-M01 | Medium | Race in `/api/payments/verify`: non-atomic `status!=='paid'` → `creditWalletForSession` → `markPaymentOrderPaid`. Two concurrent verify calls with the same valid signature can credit the wallet twice. Use `findOneAndUpdate({status:'created'}→'processing')` plus a unique `WalletTransaction.sourceId`. | `routes/payments.js:295-337`, `models/WalletTransaction.js:33` |
| J-M02 | Medium | `GET /api/wallet/:userId` returns any user's wallet without auth (IDOR) | `routes/wallet.js:254-262` |
| J-M03 | Medium | `POST /api/payments/bookings/failed` opens a consultation session on a **failed** payment (dormant – no consultation orders are created) | `routes/payments.js:224-268` |
| J-L01 | Low | CORS: `app.use(cors())` (allow all) in `backend/api/index.js:177` | |

---

## K. Confirmed Root Cause

**Statement:** The customer's payment became `Authorized` but not `Captured` because the website opened Razorpay Checkout **without an `order_id`**. Razorpay therefore created a standalone payment that is not linked to any Razorpay Order. Automatic capture (account-level or `payment_capture` on an order) applies only to order-linked payments. No code in the project captures payments manually (no Capture API call, no webhook), so the payment remained `authorized`.

**Where it happens (confirmed in code):**

- **File:** `src/pages/Checkout/index.tsx`
- **Function:** `handlePayment(orderId, finalAmount, dbOrderId, gatewayKey?, orderAmountInPaise?)`, lines **291-376**; the `options` object is at **295-362**
- **Observed:** `options = { key, amount, currency, description, handler, prefill, theme, method }` – **no `order_id`**, although `orderId` (= `paymentData.razorpayOrderId`, line 537) is received.
- **Expected:** `order_id: orderId` (and abort if it is falsy).
- **Regression:** commit **`7740475`** (Harsh Tyagi, **2026-10-23**, "wrong prices fix , dual address temple redirection fix") removed `- order_id: orderId,` while changing the key/amount parameters. Before this commit the line existed (introduced in `cfa047f`, 2026-08-24).
- **Affected modules:** Product buy-now, Product cart, Prasad buy-now/cart, Occasion product buy-now – everything that routes through `/checkout`.

**Secondary possible source (code path confirmed; occurrence in prod not provable from the repo):** `DiwaliBookingModal.triggerRazorpayPayment` opens Checkout without `order_id` whenever:

1. `POST /api/bookings` fails, so the local `ND-DWL-` id skips create-payment, or
2. `POST /api/bookings/:id/create-payment` (→ `/v1/me/consultations/:id/create-payment`) fails or is absent.

**How to tell which flow produced the ticket payment (read-only Dashboard check by the account owner):** open the payment in the Razorpay Dashboard and read its *Description* / *Notes*:

- `"Product Order - …"`, `"Sacred Offering - …"` or `"Cart Order (N items)"` with **no notes** ⇒ **Checkout flow (confirmed root cause)**.
- `"<package> - Diwali Lakshmi-Ganesh Puja"` with notes `bookingRefId / dbBookingId / pujaType …` ⇒ **Diwali fallback**.
- `"Booking Payment"` (Chadhava) or `"Wallet recharge of ₹…"` ⇒ these always carry `order_id`, which would contradict Razorpay's finding. Investigate the production backend in that case.

**Possibilities evaluated individually**

| # | Hypothesis | Verdict |
|---|---|---|
| 1 | Order API not implemented | ❌ Rejected – it is implemented (in-repo wallet; prod create-payment endpoints return `razorpayOrderId`) |
| 2 | Order API implemented but not used in a particular checkout | ✅ **Confirmed** – Checkout (Products/Prasad); conditionally Diwali |
| 3 | `order_id` missing from Checkout options | ✅ **Confirmed** – `Checkout/index.tsx:295-362` |
| 4 | Wrong order id mapping | ❌ Not observed (BookNow and Wallet map correctly) |
| 5 | Auto-capture not configured | ⚠️ Unverifiable from code (no `payment_capture`). **Contributing factor only** – irrelevant for order-less payments. |
| 6 | Manual capture not implemented | ✅ True (no capture anywhere). **Contributing factor**: nothing rescues the authorized payment. |
| 7 | Verification/webhook issue | ✅ No webhook; verification is signature-only. **Contributing factor** (no reconciliation/alerting). |
| 8 | Frontend treats authorization as success | ⚠️ Diwali shows success unconditionally; Checkout shows "verification failed" (correctly not success) |
| 9 | Different implementations across flows | ✅ Confirmed – four independent Checkout initialisations with different key/order/verify logic |
| 10 | Other | Committed `.env`; free wallet-credit route; missing backend code in repo |

---

## L. Severity-Based Findings

| ID | Sev | Module | File : lines | Function | Observed | Expected | Customer impact | Fix |
|---|---|---|---|---|---|---|---|---|
| **F-01** | **Critical** | Products, Prasad, Occasions | `src/pages/Checkout/index.tsx:291-376` | `handlePayment` | No `order_id` in options (removed in `7740475`) | `order_id: orderId`; abort if missing | Money authorized and held; order not confirmed; auto-refund after the window; support load | Restore `order_id`; guard on missing id |
| **F-02** | **Critical** | Diwali Puja | `src/pages/DiwaliPuja/components/DiwaliBookingModal.tsx:101-243` | `triggerRazorpayPayment` | Conditional `order_id`; silent order-less fallback; hard-coded live key; success shown without verification | Never open Checkout without a server order; show success only after verified capture | Same as F-01, plus false "Payment Confirmed" | Make order creation mandatory; await and check verify |
| **F-03** | **Critical** | Wallet | `backend/api/routes/wallet.js:274-294` | `POST /recharge` | Credits arbitrary amount without payment | Remove, or restrict to admin with audit | Free wallet balance → free consultations | Delete route / check prod equivalent |
| **F-04** | **Critical** | Config | `backend/.env` (tracked) | — | Secrets committed | Untracked; secrets in a secret manager | DB/JWT/API compromise | `git rm --cached`, rotate all, purge history |
| **F-05** | High | All | (absent) | — | No Razorpay webhook / no webhook secret | Signed, idempotent webhook for `payment.authorized/captured/failed`, `order.paid`, `refund.*` | Stuck/unreconciled orders | Implement webhook |
| **F-06** | High | All | (absent) | — | No capture strategy in code | Auto-capture verified at account level **and/or** `payment_capture:1`, or server-side `payments.capture` after verify | Authorized payments never captured | Decide and implement |
| **F-07** | High | Products/Prasad/Chadhava/Diwali | `backend/api/routes/package.js` (missing), `/api/bookings/:id/*` (missing) | — | Server code not in repo | Source-controlled, reviewable | Cannot audit amount trust, persistence, verification | Bring prod API source into audit scope |
| **F-08** | High | Wallet verify | `backend/api/routes/payments.js:303-337` | `/verify` | Signature-only | Also `payments.fetch` → `status==='captured'` (or capture), `amount===order.amountPaise`, `currency` | Credits for authorized-then-refunded payments | Add server-side fetch |
| **F-09** | High | Checkout | `Checkout/index.tsx:532` / `Diwali:113` | `processOrder` | Client sends amount | Server computes from catalog | Price manipulation (if server trusts) | Server-side pricing |
| **F-10** | High | Checkout | `Checkout/index.tsx:315-322` | handler | Unauth client `PUT …/status confirmed` | Status set only by the server after verify/webhook | Anyone can confirm orders (if prod accepts) | Remove client status write |
| **F-11** | High | Checkout | `Checkout/index.tsx:537, 556-558` | `processOrder` | Not awaited; button re-enabled while modal open | Disable until terminal state; reuse the pending order | Duplicate orders / double payment | Lock and idempotency key |
| **F-12** | High | Auth | `backend/api/middleware/auth.js:20, 5-16, 82-133` | `readAuthSession`, `loadCRMUser` | Secret fallback; header-trust roles | Fail fast; real CRM auth | Account takeover / admin abuse | Fix auth |
| **F-13** | High | Catalog | `routes/prasadams.js`, `routes/chadhava.js` | POST/PUT/DELETE | No auth | Admin-only | Price/catalog tampering | Add auth |
| **F-14** | Medium | Wallet verify | `routes/payments.js:295-337`; `WalletTransaction.js:33` | `/verify` | Non-atomic; `sourceId` not unique | Atomic state transition; unique `(source, sourceId)` | Double credit | Atomic update + unique index |
| **F-15** | Medium | DB | `PaymentOrder.js:38-42`, `Booking.js:142-180, 238` | — | No `authorized/captured/refunded`; payment and CRM status mixed | Explicit payment state machine | Mis-reporting | Schema change |
| **F-16** | Medium | Persistence | `services/payments.js:104-124`; `routes/payments.js:21, 139-166` | — | In-memory fallback for orders/bookings | Fail closed when DB is down | Lost payment records | Remove fallback |
| **F-17** | Medium | Config | `Checkout:293`, `Diwali:125-129`, `BookNow:182`, `WalletContext` | — | `VITE_RAZORPAY_KEY_ID` vs `VITE_RZP_KEY_ID`; BookNow ignores the backend key; backend `.env` has an empty `RZP_KEY_ID` while the frontend key is live | Always use the key returned with the order | Key/order mismatch → checkout errors | Single source: backend response |
| **F-18** | Medium | BookNow | `BookNow/index.tsx:182-269` | `handleBuyNow` | Premature success toast; dummy prefill; `orderId` undefined in failure report; localStorage package lookup | — | Confusing UX, wrong data | Clean up |
| **F-19** | Medium | Wallet | `routes/wallet.js:254-262` | `GET /:userId` | Unauth wallet read | Session-scoped | Data exposure | Auth |
| **F-20** | Medium | Consultation | `routes/payments.js:224-268` | `/bookings/failed` | Opens session on failure (dormant) | Remove | Free sessions if revived | Delete |
| **F-21** | Low | Tests | `src/test/checkoutPricing.test.ts`, `pujaInquiry.test.ts` | — | No order-id, signature, webhook, capture or duplicate tests | — | Regressions like F-01 go unnoticed | Add tests (N) |
| **F-22** | Low | Hygiene | `package.json` | — | `react-razorpay` unused; in-repo backend unrunnable (missing modules/deps) | — | Confusion about source of truth | Clean up |

---

## M. Recommended Fix Plan (not implemented)

**Phase 0 – Immediate operations (account owner, outside code; today)**

1. In the Razorpay Dashboard, decide for the ticket payment: **Capture** it if the order will be fulfilled (match it to the customer's booking by email/phone/description), otherwise let it lapse or **refund** it. Do this before the auto-refund window ends.
2. Run a Dashboard search for all payments in `authorized` state since **2026-10-23** (deploy date of `7740475`) and treat each one the same way.
3. Verify (read-only) *Settings → Payment Capture* = Automatic for order-linked payments.
4. Rotate every secret present in `backend/.env` (Mongo URIs, JWT secret, Gemini/Groq/Panchang keys).
5. Confirm whether the production API exposes an unauthenticated or un-paid **wallet recharge** route equivalent to F-03; disable it if so.

**Phase 1 – Hot-fix (frontend, smallest safe change)**

1. `src/pages/Checkout/index.tsx` `handlePayment`: add `order_id: orderId`. If `!orderId`, abort with an error and do not open Checkout. Use the backend `amount` and `key` only.
2. `src/pages/DiwaliPuja/components/DiwaliBookingModal.tsx`: make create-payment mandatory; on any failure, show "payment unavailable, we'll contact you" and **do not** open Razorpay. Remove the hard-coded key. Await verify and show success only on `ok`.
3. `src/pages/BookNow/index.tsx`: use the key returned by the backend; remove the premature toast and the dummy prefill.

**Phase 2 – Backend correctness (production API repo + in-repo backend)**

1. All create-payment endpoints: compute the amount server-side from catalog/package; persist `razorpayOrderId` against the internal order; send `payment_capture: 1` (or rely on the verified account setting); use a receipt equal to the internal order id.
2. All verify endpoints: require auth/ownership. HMAC check, then `razorpay.payments.fetch(payment_id)`, then assert `order_id`, `amount`, `currency`. If `status==='authorized'`, call `payments.capture(id, amount, currency)`. Mark paid **only** when `captured`. Use an atomic state transition.
3. Remove the client-driven `PUT /api/bookings/:id/status`; the server sets status.
4. Delete `POST /api/wallet/recharge` (manual) and `/api/payments/bookings/failed`; add auth to catalog writes and wallet GET; remove the JWT secret fallback; replace header-trust CRM auth.

**Phase 3 – Webhooks and reconciliation**

1. `POST /v1/webhooks/razorpay` with `express.raw()` and `X-Razorpay-Signature` HMAC using `RAZORPAY_WEBHOOK_SECRET`. Store `event.id` (unique) for idempotency.
2. Handle `payment.authorized` (capture if not auto-captured), `payment.captured` / `order.paid` (mark paid), `payment.failed`, `refund.created/processed`.
3. Add a scheduled reconciliation job: orders `created/pending` older than N minutes → `orders.fetchPayments` → update; alert on `authorized` older than 1 hour.

**Phase 4 – Data model and UX**

1. Unified payment state machine: `CREATED → PENDING → AUTHORIZED → CAPTURED → (REFUNDED | PARTIALLY_REFUNDED)` / `FAILED`, separate from CRM lead status.
2. Unique indexes on `razorpayPaymentId` and on `WalletTransaction (source, sourceId)`.
3. Checkout idempotency: reuse an existing unpaid order for the same cart/session; disable the pay button until a terminal state; add `ondismiss` handling.
4. `git rm --cached backend/.env`; purge it from history; remove unused `react-razorpay`.

### Files requiring modification in the future

| File | Phase |
|---|---|
| `src/pages/Checkout/index.tsx` | 1, 4 |
| `src/pages/DiwaliPuja/components/DiwaliBookingModal.tsx` | 1 |
| `src/pages/BookNow/index.tsx` | 1 |
| `src/context/WalletContext.tsx` (minor: key source) | 4 |
| Production API: `package` routes (`/v1/me/service-packages/*`), booking payment routes (`/v1/me/consultations/:id/create-payment|verify-payment|status`), `/v1/webhooks/razorpay`, wallet routes | 2, 3 |
| `backend/api/services/payments.js` | 2 |
| `backend/api/routes/payments.js` | 2 |
| `backend/api/routes/wallet.js` | 0, 2 |
| `backend/api/middleware/auth.js` | 2 |
| `backend/api/routes/prasadams.js`, `backend/api/routes/chadhava.js` | 2 |
| `backend/api/models/PaymentOrder.js`, `Booking.js`, `Order.js`, `WalletTransaction.js` | 4 |
| `backend/.env` (untrack), `backend/.env.example` (add `RAZORPAY_WEBHOOK_SECRET`) | 0, 3 |
| Frontend env: standardise on one `VITE_RZP_KEY_ID` (or none – use the backend-returned key) | 1 |

### Risk assessment

| Area | Likelihood | Impact | Rating |
|---|---|---|---|
| Further order-less authorized payments via `/checkout` until hot-fix | Certain (every checkout payment) | High – money held, unfulfilled orders, chargebacks, refunds | **Critical** |
| Diwali order-less payments | Medium (only on backend error) | High; shows false success | **High** |
| Free wallet credit route (if present in prod) | Unknown | High financial loss | **Critical (verify)** |
| Leaked secrets via git | Already happened | High | **Critical** |
| Unreconciled states (no webhook) | Ongoing | Medium–High | **High** |
| Hot-fix regression risk (Phase 1) | Low – restores a removed line | Low | Low |
| Backend changes (Phase 2–3) | Medium – touches money movement | High | Use staging plus test mode before release |

---

## N. Testing Plan (staging, Razorpay **test mode** keys only)

**Common setup:** staging frontend and API both use the same `rzp_test_` key pair; a test webhook endpoint with its own secret; Dashboard (test) open to observe payment/order states.

### Products / Prasad / Occasion (`/checkout`)

| # | Case | Expected |
|---|---|---|
| P-1 | Buy-now one product, pay with test card | Checkout request contains `order_id=order_…`; Dashboard payment linked to the order; status **captured**; DB booking/package `paid`; `/order-confirmation` shown |
| P-2 | Cart with product + prasadam (mixed) | Server amount = expected total (e.g. ₹1,796); order amount = paid amount |
| P-3 | Tamper `amount` in the create-payment request | Server ignores it and uses the catalog price |
| P-4 | create-payment returns 500 | Razorpay **does not open**; error shown |
| P-5 | Dismiss modal, click Pay again | No duplicate booking/package; same or replaced order; one payment max |
| P-6 | Double-click Pay | Single order |
| P-7 | Test card failure | `payment.failed` recorded; status `failed`; retry possible |
| P-8 | Tampered signature to verify | 400; not marked paid |
| P-9 | Close tab after paying (before handler) | Webhook marks paid within SLA |
| P-10 | `PUT /api/bookings/:id/status` without auth | Rejected |

### Chadhava (`/booking`)

C-1 happy path (order-linked, captured, `/thank-you`). C-2 failure → failure recorded with a valid order reference. C-3 the backend key differs from the build env key → still works (uses the backend key). C-4 two packages for different phones in one browser → correct package paid.

### Diwali (India and NRI)

D-1 happy path → order-linked, captured, success only after verify OK. D-2 `/api/bookings` fails → **no Razorpay**, pending UI. D-3 create-payment fails → **no Razorpay**. D-4 verify returns 400 → **no success screen**. D-5 "Complete Online Payment Now" retry → no second capture for one booking. D-6 NRI international test card → INR order captured.

### Wallet recharge

W-1 ₹100 recharge → order-linked, captured, balance +100 exactly once. W-2 two concurrent `/verify` calls with the same payload → balance +100 once. W-3 amount < 50 or > 50,000 → 400. W-4 verify an order owned by another user → 403. W-5 `POST /api/wallet/recharge` → 404/403 (route removed). W-6 authorized-only payment (auto-capture off in test) → server captures, or does not credit until captured.

### Webhooks

H-1 valid signature for each event type → correct state. H-2 invalid signature → 400, no change. H-3 same event delivered twice → processed once. H-4 `payment.captured` arrives before the client verify → final state consistent. H-5 `refund.processed` → `REFUNDED`.

### Capture / refund

R-1 With account auto-capture OFF in test: order-linked payment → server/webhook captures. R-2 Full refund via Dashboard (test) → webhook updates the DB. R-3 Partial refund → `PARTIALLY_REFUNDED`. R-4 Reconciliation job surfaces an `authorized` payment older than 1 hour.

### Regression unit tests to add

- Snapshot/assert that every `new Razorpay(options)` call receives a truthy `options.order_id` (this would have caught F-01).
- `verifyRazorpaySignature` known-vector test.
- Verify-route amount/currency/status mismatch tests.

### Test execution during this audit

`npx vitest run src/test/checkoutPricing.test.ts src/test/pujaInquiry.test.ts` failed at startup with `ERR_MODULE_NOT_FOUND: vitest` because `node_modules` is not installed. `npm install` was **not** run, since it could modify lock files, which the audit rules forbid. The backend test `backend/api/utils/bookingBilling.test.js` covers wallet billing math only (not payments). No existing test covers order creation, `order_id` mapping, signature, webhook, capture, refund or duplicate payments.

---

## O. Production Deployment Checklist

### Pre-deployment

- [ ] Ticket #21649820 payment captured or refunded by the account owner; all `authorized` payments since 2026-10-23 triaged
- [ ] Razorpay Dashboard → Payment Capture setting confirmed (screenshot in the change record)
- [ ] Secrets rotated; `backend/.env` untracked; history purge scheduled
- [ ] Production API source for `service-packages`, booking payment routes and webhooks reviewed (closes F-07)
- [ ] Frontend and backend use the **same** Razorpay mode and key pair (live/live); the frontend uses the key returned with the order
- [ ] `RAZORPAY_WEBHOOK_SECRET` configured; webhook URL registered for `payment.authorized`, `payment.captured`, `payment.failed`, `order.paid`, `refund.created`, `refund.processed`
- [ ] All section N cases pass on staging in test mode; new regression tests in CI
- [ ] Rollback plan: previous frontend build artifact and API image tagged

### Deployment

- [ ] Deploy the backend/API first (backward-compatible: verify accepts order-linked payments and captures authorized ones)
- [ ] Deploy the webhook handler; send a Dashboard test webhook and confirm a 200 response plus the idempotency record
- [ ] Deploy the frontend hot-fix (Checkout, Diwali, BookNow)
- [ ] Purge the CDN cache (Vercel/Amplify) so old bundles without `order_id` stop being served

### Post-deployment verification

- [ ] One low-value **live** purchase per flow (Product, Prasad, Chadhava, Diwali, Wallet). Each Dashboard payment shows an **Order ID** and status **Captured**, then refund the test purchases
- [ ] Network tab: every Checkout request carries `order_id`
- [ ] DB: each internal record has a matching `razorpayOrderId`/`razorpayPaymentId` and status `paid/captured`
- [ ] Monitor for 72 hours: count of `authorized` payments older than 1 hour = 0; count of `created` orders with no payment trending as expected; webhook failure rate ≈ 0
- [ ] Customer-support notice: how to handle customers who were affected between 2026-10-23 and the fix date

---

*End of report. Prepared read-only. No source code, configuration, environment, database, dashboard setting or payment was changed during this audit.*
