 *
db$89bd5d60-3ebb-402a-a2b7-0831ae2a0525R
$d4e8058f-960f-4bac-b3ac-4cf9871d0069	"$4a4f70bd-96cf-4a1b-ad1a-5f509342d323
є# NAMANKART PHASE 6D
# PRODUCTION SEO CONTENT + CATALOG HYGIENE + INDEXATION IMPLEMENTATION
# AUDIT-BACKED EXECUTION
# ZERO-REGRESSION
# NO TEST DATA
# PRODUCTION DATA SAFETY REQUIRED

============================================================
OBJECTIVE
============================================================

Implement ONLY the verified P0/P1/P2 SEO improvements identified
during Phase 6C.

Phase 6B technical SEO infrastructure is already considered stable.

Phase 6C identified the primary remaining growth constraints as:

1. Prompt/template artifacts inside live product/category metadata.
2. Thin product descriptions.
3. Thin category hub content.
4. Weak product entity signals such as missing brand/SKU.
5. Indexation acceleration for high-value commercial pages.
6. Additional structured-data opportunities.

The goal is to improve:

- Google indexation eligibility
- content quality
- search intent alignment
- CTR potential
- product entity understanding
- category topical authority
- internal organic discovery
- organic traffic potential

WITHOUT breaking:

- Product CRUD
- Retailer moderation
- Admin catalog
- Storefront
- Cart
- Checkout
- Orders
- Payments
- Fulfillment
- Sitemap
- Robots
- Canonicals
- GTM
- GA4
- Existing indexed URLs

============================================================
ABSOLUTE SAFETY RULES
============================================================

DO NOT:

- create test products
- create test categories
- create test orders
- create fake customers
- create fake reviews
- create fake analytics events
- create fake ratings
- modify production URLs
- change existing product slugs
- change existing category slugs
- remove published products
- delete production data
- change canonical URLs unless explicitly required by an existing
  verified canonical defect
- change robots.txt
- change sitemap architecture unless an actual defect is discovered
- remove existing structured data
- change GTM container
- change GA4 event names
- change payment logic
- modify retailer approval workflow

DO NOT make broad automatic SEO rewrites.

Every content mutation must be based on the verified Phase 6C findings.

============================================================
PHASE 6D.1 — PRE-IMPLEMENTATION SNAPSHOT
============================================================

Before modifying anything, inspect and record:

- total published products
- total public categories
- product slugs
- category slugs
- current metaTitle
- current metaDescription
- current description
- current aboutSection
- current brand
- current SKU
- current canonical
- current images
- current specifications
- current status
- current isActive

Create an in-memory/read-only baseline.

DO NOT create a new database collection.

DO NOT create test records.

The baseline exists only to verify that unrelated records were not
changed.

============================================================
PHASE 6D.2 — P0 PRODUCT METADATA HYGIENE
============================================================

Find every published product containing prompt/template artifacts.

Known examples from Phase 6C:

- tulsi-mahamantra-mala
- tulsi-locket-mala

Search for patterns including:

"Meta Title:"
"Meta Description:"
"Meta Description (155"
"Write a meta"
"Generate"
"characters"
"prompt"
"SEO title"
"SEO description"
"AI"
"Here is"
"Suggested"
"Output:"
"approximately"
"~144 characters"

Do NOT rely only on the known examples.

Scan ALL published product metadata.

For each affected product:

1. Identify whether the existing value is actual customer-facing SEO
   content or prompt/instruction text.
2. Preserve useful genuine content where possible.
3. Replace only confirmed prompt artifacts.
4. Generate concise, natural, customer-facing metadata based on the
   actual product data.
5. Do not invent product properties.
6. Do not invent certifications.
7. Do not invent material.
8. Do not invent origin.
9. Do not invent religious claims.
10. Do not invent pricing.

Metadata must accurately represent the product.

============================================================
PHASE 6D.3 — P0 CATEGORY METADATA HYGIENE
============================================================

Find every published category containing prompt/template metadata.

Known examples:

- tulsi-malas
- rudraksha

Search all public categories.

Remove confirmed artifacts such as:

"Meta Description"
"Meta Description:"
"155 Characters"
"Write..."
"Generate..."

Create natural category descriptions based only on the actual category
and available catalog.

Do not fabricate product inventory.

============================================================
PHASE 6D.4 — P1 PRODUCT CONTENT ENRICHMENT
============================================================

Target the 21 products identified as having descriptions below 40 words.

Priority should be based on commercial value and Phase 6C opportunity
ranking.

Known high-priority products include:

1. tulsi-japa-mala-108
2. original-iskcon-tulsi-mala-108-beads
3. rudraksha-5-mukhi-mala
4. bhagavad-gita-book
5. brass-kalash-for-puja
6. ayodhya-ram-mandir-model
7. complete-shiv-puja-samagri-kit
8. laddu-gopal-dress
9. tulsi-kanthi-mala
10. shree-yantra-brass

Also fix the weakest-content products identified by Phase 6C.

IMPORTANT:

Do not blindly force exactly 150 words.

Content must be:

- useful
- natural
- unique
- product-specific
- search-intent aligned
- readable
- commercially useful

Where product data supports it, enrich sections such as:

Overview
Key Features
Benefits
How to Use
Spiritual Significance
Care Instructions
Package Contents
Specifications
Authenticity/Material information

Do not invent missing facts.

If information is unavailable, leave the section absent rather than
fabricating information.

============================================================
PHASE 6D.5 — PRODUCT SEO METADATA OPTIMIZATION
============================================================

For priority products audit and improve:

- metaTitle
- metaDescription
- H1
- shortDescription

Rules:

- One clear primary intent.
- Natural keyword placement.
- No keyword stuffing.
- No prompt language.
- No fake claims.
- No repetitive templates.
- No unnecessary keyword lists.
- Brand name may be included where appropriate.
- Metadata must match visible page content.

Do not change URL slugs.

============================================================
PHASE 6D.6 — PRODUCT ENTITY DATA
============================================================

Audit all published products for:

brand
sku
material
dimensions
weight
availability
price
images

The Phase 6C audit identified missing explicit Brand/SKU signals.

Before adding values:

1. Verify whether the product already has an authoritative value.
2. If SKU is missing, determine whether the existing catalog/business
   system already has a generated/registered SKU.
3. NEVER generate a duplicate SKU.
4. NEVER break ProductSkuRegistry.
5. NEVER overwrite an existing seller SKU.
6. NEVER expose costPrice.

For brand:

Only set "NamanKart" where the product is genuinely sold/owned as
NamanKart's own catalog brand.

Do NOT falsely label third-party brands as NamanKart.

============================================================
PHASE 6D.7 — P1 CATEGORY HUB CONTENT
============================================================

Improve the thin category hubs identified by Phase 6C.

Priority examples:

- Kedarnath Yatra
- Puja Items
- Copper & Brass
- Dhoop & Incense

For each category:

Create useful category-level content covering:

- what the category contains
- common product types
- shopping intent
- relevant devotional context
- selection guidance
- product-use context

Do not stuff keywords.

Do not duplicate content between categories.

Do not invent products that are not actually present.

Do not change category slugs.

============================================================
PHASE 6D.8 — CATEGORY SEO METADATA
============================================================

Audit and optimize:

- category title
- metaDescription
- H1
- aboutSection
- canonical

Canonical rules:

- Preserve existing valid custom canonicals.
- Preserve self-canonical fallback.
- Do NOT introduce canonical conflicts.
- Do NOT automatically replace admin-entered custom canonicals.

Ensure exactly one canonical is rendered.

============================================================
PHASE 6D.9 — INTERNAL LINKING
============================================================

Implement only safe internal-link improvements.

Verify:

Homepage
→ Shop
→ Category
→ Product

Category
→ Products

Product
→ Category

Product
→ Related Products

Where appropriate, add contextual links between related category/product
content.

Do NOT create artificial link farms.

Do NOT add hundreds of links to every page.

Maintain natural navigation.

============================================================
PHASE 6D.10 — STRUCTURED DATA
============================================================

Re-audit Product schema after content changes.

Ensure:

Product.name
Product.description
Product.image
Product.sku
Product.brand
Product.offers
price
priceCurrency
availability

are consistent with the actual product.

Do not create:

fake AggregateRating
fake reviews
fake ratings
fake offers

Only output properties supported by actual database data.

For category pages:

Preserve BreadcrumbList.

If FAQ schema is implemented, ONLY create FAQ structured data where
the visible FAQ content actually exists on the page.

Do not create hidden FAQ content purely for Google.

============================================================
PHASE 6D.11 — IMAGE SEO
============================================================

For priority products:

Audit image alt text.

Improve only missing/poor alt text.

Alt text must describe the actual image.

Do NOT keyword stuff.

Do NOT use:

"best product online"
"buy cheap"
"SEO keyword"

unless those words genuinely describe the image.

Do not replace existing good alt text unnecessarily.

============================================================
PHASE 6D.12 — INDEXATION ACCELERATION PREPARATION
============================================================

DO NOT programmatically submit fake indexing requests.

DO NOT repeatedly request indexing for all URLs.

Prepare a prioritized Search Console action list.

Priority:

1. bhagavad-gita-book
2. tulsi-ear-tops
3. rudraksha-5-mukhi-mala
4. highest SEO opportunity products
5. optimized category hubs

For each URL provide:

URL
Current index status if known
Canonical
Sitemap presence
Content status
Recommended Search Console action

Search Console requests must remain a controlled manual/authorized
SEO-team action.

============================================================
PHASE 6D.13 — SITEMAP VERIFICATION
============================================================

After content changes verify:

- published products remain in sitemap
- published categories remain in sitemap
- no Draft products appear
- no Review products appear
- no Approved products appear
- no Archived products appear
- canonical URLs match sitemap URLs
- HTTPS host remains www.namankart.com

Do not change sitemap architecture unless an actual defect is found.

============================================================
PHASE 6D.14 — ROBOTS & CANONICAL REGRESSION
============================================================

Verify unchanged behavior:

Public:

/
 /shop
 /category/*
 /product/*

must remain crawlable.

Private:

/cart
/checkout
/account
/login
/register
/track-order
/business/*

must remain protected appropriately.

Verify exactly one canonical on every public product/category page.

============================================================
PHASE 6D.15 — GTM / GA4 REGRESSION
============================================================

Confirm:

GTM-NLMZ74Q4

remains installed exactly once.

Verify no changes to:

page_view
view_item
add_to_cart
remove_from_cart
view_cart
begin_checkout
add_payment_info
purchase
search

Verify purchase deduplication remains intact.

No analytics events should be generated merely because SEO content
was modified.

============================================================
PHASE 6D.16 — AUTOMATED TESTING
============================================================

Run:

cd backend
npm test

Expected baseline:

134 / 134 PASS

No existing test should regress.

Then:

cd admin
npm run build

Then:

cd frontend
npm run build

All must complete successfully.

============================================================
PHASE 6D.17 — SEO REGRESSION TESTING
============================================================

Verify representative pages:

/
 /shop
 /category/tulsi-malas
 /category/rudraksha
 /category/puja-items
 /product/bhagavad-gita-book
 /product/tulsi-ear-tops
 /product/rudraksha-5-mukhi-mala

For every page verify:

HTTP 200
SSR HTML
title
description
H1
canonical
robots
schema
internal links
images

============================================================
PHASE 6D.18 — CONTENT QUALITY VALIDATION
============================================================

After implementation scan the catalog again for:

prompt artifacts
duplicate metadata
empty descriptions
extremely thin descriptions
keyword stuffing
placeholder text
broken HTML
incorrect product claims

Produce before/after metrics:

Products with prompt artifacts
Products with <40 word descriptions
Categories with thin content
Missing metadata
Missing brand
Missing SKU
Schema completeness

============================================================
PHASE 6D.19 — DATABASE SAFETY VERIFICATION
============================================================

Generate a mutation report.

Report:

Records intentionally modified
Records unintentionally modified
Products modified
Categories modified
Other collections modified
Products created
Products deleted
Categories created
Categories deleted
Migrations executed

Expected:

Products created = 0
Products deleted = 0
Categories created = 0
Categories deleted = 0
Orders created = 0
Customers created = 0
Reviews created = 0

============================================================
PHASE 6D.20 — SEO BEFORE/AFTER SCORECARD
============================================================

Recalculate the internal NamanKart SEO Opportunity Score.

Do NOT call it a Google ranking score.

Compare:

Before
After

for:

Content Depth
Metadata Quality
Image Coverage
Specifications
Entity Signals
Category Content

Report:

Technical SEO
Indexability
Content SEO
Metadata
Internal Linking
Structured Data
Image SEO

============================================================
PHASE 6D.21 — FINAL REPORT
============================================================

Return:

1. Executive Summary
2. P0 Fixes Completed
3. P1 Fixes Completed
4. P2 Fixes Completed
5. Product Metadata Changes
6. Category Metadata Changes
7. Product Content Changes
8. Category Content Changes
9. Entity Data Changes
10. Internal Linking Changes
11. Structured Data Changes
12. Image SEO Changes
13. Sitemap Verification
14. Robots Verification
15. Canonical Verification
16. GTM/GA4 Verification
17. Google Indexation Action List
18. Before/After SEO Metrics
19. Database Mutation Report
20. Files Modified
21. Files Created
22. Files Deleted
23. Automated Test Results
24. Admin Build Result
25. Frontend Build Result
26. Regression Findings
27. Remaining SEO Work
28. Phase 6E Recommendations

============================================================
FINAL SAFETY CHECK
============================================================

Before declaring completion verify:

[ ] No test products created
[ ] No test categories created
[ ] No test orders created
[ ] No fake reviews created
[ ] No fake analytics generated
[ ] No URLs changed
[ ] No slugs changed
[ ] No existing canonical unnecessarily changed
[ ] No robots regression
[ ] No sitemap regression
[ ] No GTM regression
[ ] No GA4 regression
[ ] No retailer workflow regression
[ ] No Admin workflow regression
[ ] No storefront regression
[ ] Backend tests pass
[ ] Admin build passes
[ ] Frontend build passes
[ ] Database mutation report reviewed

============================================================
FINAL STATUS
============================================================

Use exactly one:

PHASE 6D COMPLETE — SEO OPTIMIZATION IMPLEMENTED & VERIFIED

OR

PHASE 6D PARTIALLY COMPLETE — REMAINING CONTENT/SEO ACTIONS

OR

PHASE 6D BLOCKED — PRODUCTION SAFETY ISSUE FOUND
# NAMANKART PHASE 6D
# PRODUCTION SEO CONTENT + CATALOG HYGIENE + INDEXATION IMPLEMENTATION
# AUDIT-BACKED EXECUTION
# ZERO-REGRESSION
# NO TEST DATA
# PRODUCTION DATA SAFETY REQUIRED

============================================================
OBJECTIVE
============================================================

Implement ONLY the verified P0/P1/P2 SEO improvements identified
during Phase 6C.

Phase 6B technical SEO infrastructure is already considered stable.

Phase 6C identified the primary remaining growth constraints as:

1. Prompt/template artifacts inside live product/category metadata.
2. Thin product descriptions.
3. Thin category hub content.
4. Weak product entity signals such as missing brand/SKU.
5. Indexation acceleration for high-value commercial pages.
6. Additional structured-data opportunities.

The goal is to improve:

- Google indexation eligibility
- content quality
- search intent alignment
- CTR potential
- product entity understanding
- category topical authority
- internal organic discovery
- organic traffic potential

WITHOUT breaking:

- Product CRUD
- Retailer moderation
- Admin catalog
- Storefront
- Cart
- Checkout
- Orders
- Payments
- Fulfillment
- Sitemap
- Robots
- Canonicals
- GTM
- GA4
- Existing indexed URLs

============================================================
ABSOLUTE SAFETY RULES
============================================================

DO NOT:

- create test products
- create test categories
- create test orders
- create fake customers
- create fake reviews
- create fake analytics events
- create fake ratings
- modify production URLs
- change existing product slugs
- change existing category slugs
- remove published products
- delete production data
- change canonical URLs unless explicitly required by an existing
  verified canonical defect
- change robots.txt
- change sitemap architecture unless an actual defect is discovered
- remove existing structured data
- change GTM container
- change GA4 event names
- change payment logic
- modify retailer approval workflow

DO NOT make broad automatic SEO rewrites.

Every content mutation must be based on the verified Phase 6C findings.

============================================================
PHASE 6D.1 — PRE-IMPLEMENTATION SNAPSHOT
============================================================

Before modifying anything, inspect and record:

- total published products
- total public categories
- product slugs
- category slugs
- current metaTitle
- current metaDescription
- current description
- current aboutSection
- current brand
- current SKU
- current canonical
- current images
- current specifications
- current status
- current isActive

Create an in-memory/read-only baseline.

DO NOT create a new database collection.

DO NOT create test records.

The baseline exists only to verify that unrelated records were not
changed.

============================================================
PHASE 6D.2 — P0 PRODUCT METADATA HYGIENE
============================================================

Find every published product containing prompt/template artifacts.

Known examples from Phase 6C:

- tulsi-mahamantra-mala
- tulsi-locket-mala

Search for patterns including:

"Meta Title:"
"Meta Description:"
"Meta Description (155"
"Write a meta"
"Generate"
"characters"
"prompt"
"SEO title"
"SEO description"
"AI"
"Here is"
"Suggested"
"Output:"
"approximately"
"~144 characters"

Do NOT rely only on the known examples.

Scan ALL published product metadata.

For each affected product:

1. Identify whether the existing value is actual customer-facing SEO
   content or prompt/instruction text.
2. Preserve useful genuine content where possible.
3. Replace only confirmed prompt artifacts.
4. Generate concise, natural, customer-facing metadata based on the
   actual product data.
5. Do not invent product properties.
6. Do not invent certifications.
7. Do not invent material.
8. Do not invent origin.
9. Do not invent religious claims.
10. Do not invent pricing.

Metadata must accurately represent the product.

============================================================
PHASE 6D.3 — P0 CATEGORY METADATA HYGIENE
============================================================

Find every published category containing prompt/template metadata.

Known examples:

- tulsi-malas
- rudraksha

Search all public categories.

Remove confirmed artifacts such as:

"Meta Description"
"Meta Description:"
"155 Characters"
"Write..."
"Generate..."

Create natural category descriptions based only on the actual category
and available catalog.

Do not fabricate product inventory.

============================================================
PHASE 6D.4 — P1 PRODUCT CONTENT ENRICHMENT
============================================================

Target the 21 products identified as having descriptions below 40 words.

Priority should be based on commercial value and Phase 6C opportunity
ranking.

Known high-priority products include:

1. tulsi-japa-mala-108
2. original-iskcon-tulsi-mala-108-beads
3. rudraksha-5-mukhi-mala
4. bhagavad-gita-book
5. brass-kalash-for-puja
6. ayodhya-ram-mandir-model
7. complete-shiv-puja-samagri-kit
8. laddu-gopal-dress
9. tulsi-kanthi-mala
10. shree-yantra-brass

Also fix the weakest-content products identified by Phase 6C.

IMPORTANT:

Do not blindly force exactly 150 words.

Content must be:

- useful
- natural
- unique
- product-specific
- search-intent aligned
- readable
- commercially useful

Where product data supports it, enrich sections such as:

Overview
Key Features
Benefits
How to Use
Spiritual Significance
Care Instructions
Package Contents
Specifications
Authenticity/Material information

Do not invent missing facts.

If information is unavailable, leave the section absent rather than
fabricating information.

============================================================
PHASE 6D.5 — PRODUCT SEO METADATA OPTIMIZATION
============================================================

For priority products audit and improve:

- metaTitle
- metaDescription
- H1
- shortDescription

Rules:

- One clear primary intent.
- Natural keyword placement.
- No keyword stuffing.
- No prompt language.
- No fake claims.
- No repetitive templates.
- No unnecessary keyword lists.
- Brand name may be included where appropriate.
- Metadata must match visible page content.

Do not change URL slugs.

============================================================
PHASE 6D.6 — PRODUCT ENTITY DATA
============================================================

Audit all published products for:

brand
sku
material
dimensions
weight
availability
price
images

The Phase 6C audit identified missing explicit Brand/SKU signals.

Before adding values:

1. Verify whether the product already has an authoritative value.
2. If SKU is missing, determine whether the existing catalog/business
   system already has a generated/registered SKU.
3. NEVER generate a duplicate SKU.
4. NEVER break ProductSkuRegistry.
5. NEVER overwrite an existing seller SKU.
6. NEVER expose costPrice.

For brand:

Only set "NamanKart" where the product is genuinely sold/owned as
NamanKart's own catalog brand.

Do NOT falsely label third-party brands as NamanKart.

============================================================
PHASE 6D.7 — P1 CATEGORY HUB CONTENT
============================================================

Improve the thin category hubs identified by Phase 6C.

Priority examples:

- Kedarnath Yatra
- Puja Items
- Copper & Brass
- Dhoop & Incense

For each category:

Create useful category-level content covering:

- what the category contains
- common product types
- shopping intent
- relevant devotional context
- selection guidance
- product-use context

Do not stuff keywords.

Do not duplicate content between categories.

Do not invent products that are not actually present.

Do not change category slugs.

============================================================
PHASE 6D.8 — CATEGORY SEO METADATA
============================================================

Audit and optimize:

- category title
- metaDescription
- H1
- aboutSection
- canonical

Canonical rules:

- Preserve existing valid custom canonicals.
- Preserve self-canonical fallback.
- Do NOT introduce canonical conflicts.
- Do NOT automatically replace admin-entered custom canonicals.

Ensure exactly one canonical is rendered.

============================================================
PHASE 6D.9 — INTERNAL LINKING
============================================================

Implement only safe internal-link improvements.

Verify:

Homepage
→ Shop
→ Category
→ Product

Category
→ Products

Product
→ Category

Product
→ Related Products

Where appropriate, add contextual links between related category/product
content.

Do NOT create artificial link farms.

Do NOT add hundreds of links to every page.

Maintain natural navigation.

============================================================
PHASE 6D.10 — STRUCTURED DATA
============================================================

Re-audit Product schema after content changes.

Ensure:

Product.name
Product.description
Product.image
Product.sku
Product.brand
Product.offers
price
priceCurrency
availability

are consistent with the actual product.

Do not create:

fake AggregateRating
fake reviews
fake ratings
fake offers

Only output properties supported by actual database data.

For category pages:

Preserve BreadcrumbList.

If FAQ schema is implemented, ONLY create FAQ structured data where
the visible FAQ content actually exists on the page.

Do not create hidden FAQ content purely for Google.

============================================================
PHASE 6D.11 — IMAGE SEO
============================================================

For priority products:

Audit image alt text.

Improve only missing/poor alt text.

Alt text must describe the actual image.

Do NOT keyword stuff.

Do NOT use:

"best product online"
"buy cheap"
"SEO keyword"

unless those words genuinely describe the image.

Do not replace existing good alt text unnecessarily.

============================================================
PHASE 6D.12 — INDEXATION ACCELERATION PREPARATION
============================================================

DO NOT programmatically submit fake indexing requests.

DO NOT repeatedly request indexing for all URLs.

Prepare a prioritized Search Console action list.

Priority:

1. bhagavad-gita-book
2. tulsi-ear-tops
3. rudraksha-5-mukhi-mala
4. highest SEO opportunity products
5. optimized category hubs

For each URL provide:

URL
Current index status if known
Canonical
Sitemap presence
Content status
Recommended Search Console action

Search Console requests must remain a controlled manual/authorized
SEO-team action.

============================================================
PHASE 6D.13 — SITEMAP VERIFICATION
============================================================

After content changes verify:

- published products remain in sitemap
- published categories remain in sitemap
- no Draft products appear
- no Review products appear
- no Approved products appear
- no Archived products appear
- canonical URLs match sitemap URLs
- HTTPS host remains www.namankart.com

Do not change sitemap architecture unless an actual defect is found.

============================================================
PHASE 6D.14 — ROBOTS & CANONICAL REGRESSION
============================================================

Verify unchanged behavior:

Public:

/
 /shop
 /category/*
 /product/*

must remain crawlable.

Private:

/cart
/checkout
/account
/login
/register
/track-order
/business/*

must remain protected appropriately.

Verify exactly one canonical on every public product/category page.

============================================================
PHASE 6D.15 — GTM / GA4 REGRESSION
============================================================

Confirm:

GTM-NLMZ74Q4

remains installed exactly once.

Verify no changes to:

page_view
view_item
add_to_cart
remove_from_cart
view_cart
begin_checkout
add_payment_info
purchase
search

Verify purchase deduplication remains intact.

No analytics events should be generated merely because SEO content
was modified.

============================================================
PHASE 6D.16 — AUTOMATED TESTING
============================================================

Run:

cd backend
npm test

Expected baseline:

134 / 134 PASS

No existing test should regress.

Then:

cd admin
npm run build

Then:

cd frontend
npm run build

All must complete successfully.

============================================================
PHASE 6D.17 — SEO REGRESSION TESTING
============================================================

Verify representative pages:

/
 /shop
 /category/tulsi-malas
 /category/rudraksha
 /category/puja-items
 /product/bhagavad-gita-book
 /product/tulsi-ear-tops
 /product/rudraksha-5-mukhi-mala

For every page verify:

HTTP 200
SSR HTML
title
description
H1
canonical
robots
schema
internal links
images

============================================================
PHASE 6D.18 — CONTENT QUALITY VALIDATION
============================================================

After implementation scan the catalog again for:

prompt artifacts
duplicate metadata
empty descriptions
extremely thin descriptions
keyword stuffing
placeholder text
broken HTML
incorrect product claims

Produce before/after metrics:

Products with prompt artifacts
Products with <40 word descriptions
Categories with thin content
Missing metadata
Missing brand
Missing SKU
Schema completeness

============================================================
PHASE 6D.19 — DATABASE SAFETY VERIFICATION
============================================================

Generate a mutation report.

Report:

Records intentionally modified
Records unintentionally modified
Products modified
Categories modified
Other collections modified
Products created
Products deleted
Categories created
Categories deleted
Migrations executed

Expected:

Products created = 0
Products deleted = 0
Categories created = 0
Categories deleted = 0
Orders created = 0
Customers created = 0
Reviews created = 0

============================================================
PHASE 6D.20 — SEO BEFORE/AFTER SCORECARD
============================================================

Recalculate the internal NamanKart SEO Opportunity Score.

Do NOT call it a Google ranking score.

Compare:

Before
After

for:

Content Depth
Metadata Quality
Image Coverage
Specifications
Entity Signals
Category Content

Report:

Technical SEO
Indexability
Content SEO
Metadata
Internal Linking
Structured Data
Image SEO

============================================================
PHASE 6D.21 — FINAL REPORT
============================================================

Return:

1. Executive Summary
2. P0 Fixes Completed
3. P1 Fixes Completed
4. P2 Fixes Completed
5. Product Metadata Changes
6. Category Metadata Changes
7. Product Content Changes
8. Category Content Changes
9. Entity Data Changes
10. Internal Linking Changes
11. Structured Data Changes
12. Image SEO Changes
13. Sitemap Verification
14. Robots Verification
15. Canonical Verification
16. GTM/GA4 Verification
17. Google Indexation Action List
18. Before/After SEO Metrics
19. Database Mutation Report
20. Files Modified
21. Files Created
22. Files Deleted
23. Automated Test Results
24. Admin Build Result
25. Frontend Build Result
26. Regression Findings
27. Remaining SEO Work
28. Phase 6E Recommendations

============================================================
FINAL SAFETY CHECK
============================================================

Before declaring completion verify:

[ ] No test products created
[ ] No test categories created
[ ] No test orders created
[ ] No fake reviews created
[ ] No fake analytics generated
[ ] No URLs changed
[ ] No slugs changed
[ ] No existing canonical unnecessarily changed
[ ] No robots regression
[ ] No sitemap regression
[ ] No GTM regression
[ ] No GA4 regression
[ ] No retailer workflow regression
[ ] No Admin workflow regression
[ ] No storefront regression
[ ] Backend tests pass
[ ] Admin build passes
[ ] Frontend build passes
[ ] Database mutation report reviewed

============================================================
FINAL STATUS
============================================================

Use exactly one:

PHASE 6D COMPLETE — SEO OPTIMIZATION IMPLEMENTED & VERIFIED

OR

PHASE 6D PARTIALLY COMPLETE — REMAINING CONTENT/SEO ACTIONS

OR

PHASE 6D BLOCKED — PRODUCTION SAFETY ISSUE FOUND"x"
javascript(:
B bDfile:///c:/webisdom/NamanKart/backend/src/shared/validation/index.jsjfile:///c:/webisdom/NamanKart2v"
javascript(:
bDfile:///c:/webisdom/NamanKart/backend/src/shared/validation/index.jsjfile:///c:/webisdom/NamanKart2|"
javascript(:
bJfile:///c:/webisdom/NamanKart/backend/src/services/notification.service.jsjfile:///c:/webisdom/NamanKartb
jB0X
execute_url(localhost)
execute_url(maps.app.goo.gl)
execute_url(www.google.com)
execute_url(www.zomato.com)
execute_url(www.swiggy.com)
Iread_file(C:\Users\User\turtleCafe\dragonwok-yum-dash-main\src\server.ts)
execute_url(127.0.0.1)
execute_url()
command(tasklist)
execute_url([::1])
!execute_url(host.docker.internal)
execute_url(frontend)
execute_url(192.168.1.33)
execute_url(example.com)
read_file(C:\webisdom\ambitFinal\ambit_staging\ambit-finserv-web\src\app\(client)\apply\loan-against-property\loan-against-property.js)
xread_file(C:\webisdom\ambitFinal\ambit_staging\ambit-finserv-web\src\app\(client)\apply\loan-against-property\apply.css)
command(powershell -Command "
if (Test-Path 'apps\storefront\node_modules') { Remove-Item -Recurse -Force 'apps\storefront\node_modules' }
if (Test-Path 'apps\admin\node_modules') { Remove-Item -Recurse -Force 'apps\admin\node_modules' }
npm install
")
execute_url(www.namankart.com)$mcp(chrome_devtools/evaluate_script)read_url(*)z
*
  p:j
jB0X
execute_url(localhost)
execute_url(maps.app.goo.gl)
execute_url(www.google.com)
execute_url(www.zomato.com)
execute_url(www.swiggy.com)
Iread_file(C:\Users\User\turtleCafe\dragonwok-yum-dash-main\src\server.ts)
execute_url(127.0.0.1)
execute_url()
command(tasklist)
execute_url([::1])
!execute_url(host.docker.internal)
execute_url(frontend)
execute_url(192.168.1.33)
execute_url(example.com)
read_file(C:\webisdom\ambitFinal\ambit_staging\ambit-finserv-web\src\app\(client)\apply\loan-against-property\loan-against-property.js)
xread_file(C:\webisdom\ambitFinal\ambit_staging\ambit-finserv-web\src\app\(client)\apply\loan-against-property\apply.css)
command(powershell -Command "
if (Test-Path 'apps\storefront\node_modules') { Remove-Item -Recurse -Force 'apps\storefront\node_modules' }
if (Test-Path 'apps\admin\node_modules') { Remove-Item -Recurse -Force 'apps\admin\node_modules' }
npm install
")
execute_url(www.namankart.com)$mcp(chrome_devtools/evaluate_script)read_url(*)z
*
  p: