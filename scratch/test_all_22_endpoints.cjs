const https = require('https');
const manifest = require('c:/webisdom/namancopy/audit/aarti-bhajan-content-manifest.json');

const candidates = manifest.filter(m => (m.operationType === 'INSERT_MISSING_RECORD' || m.proposedOperation === 'INSERT_MISSING_RECORD') && m.payload);

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function fetchJson(url) {
  return new Promise(resolve => {
    const req = https.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) NamanDarshanAudit/1.0',
        'Accept': 'application/json'
      },
      timeout: 10000
    }, res => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(body);
          resolve({ status: res.statusCode, ok: res.statusCode >= 200 && res.statusCode < 300, data: json });
        } catch (err) {
          resolve({ status: res.statusCode, ok: false, rawBody: body.slice(0, 200), error: err.message });
        }
      });
    });
    req.on('error', err => resolve({ status: 0, ok: false, error: err.message }));
    req.on('timeout', () => { req.destroy(); resolve({ status: 0, ok: false, error: 'TIMEOUT' }); });
  });
}

async function runAudit() {
  console.log('================================================================');
  console.log('   NamanDarshan - Deployed Production API Audit (All 22 Slugs)  ');
  console.log('================================================================\n');

  // 1. Audit Listing Endpoint
  console.log('--- 1. Testing Deployed Listing Endpoint ---');
  const listingUrl = 'https://api.namandarshan.com/v1/public/aartis';
  console.log('URL:', listingUrl);
  const listingRes = await fetchJson(listingUrl);
  console.log('HTTP Status:', listingRes.status);
  console.log('Response Shape:', Object.keys(listingRes.data || {}));
  console.log('Count:', listingRes.data?.count);
  console.log('Items Returned in Data Array:', listingRes.data?.data?.length || 0);
  console.log('Listing Cache State:', listingRes.data?.count === 0 ? 'STALE_EMPTY_IN_MEMORY_CACHE' : 'ACTIVE_POPULATED');

  // 2. Audit All 22 Detail Endpoints
  console.log('\n--- 2. Testing All 22 Detail Endpoints (with pacing to avoid 429) ---');
  const results = [];

  for (let i = 0; i < candidates.length; i++) {
    const item = candidates[i];
    const slug = item.slug;
    const encodedSlug = encodeURIComponent(slug);
    const detailUrl = `https://api.namandarshan.com/v1/public/aartis/${encodedSlug}`;

    const res = await fetchJson(detailUrl);
    const doc = res.data?.data;

    const recordResult = {
      index: i + 1,
      slug: slug,
      encodedSlug: encodedSlug,
      url: detailUrl,
      httpStatus: res.status,
      success: Boolean(res.data?.success),
      titleEnglish: doc?.title?.english || 'MISSING',
      titleHindi: doc?.title?.hindi || 'MISSING',
      deity: doc?.deity?.english || 'MISSING',
      type: doc?.type || 'MISSING',
      sectionsCount: doc?.sections?.length || 0,
      faqsCount: doc?.faqs?.length || 0,
      hasLyrics: Boolean(doc?.lyricsHindi || (doc?.sections && doc?.sections.length > 0)),
      status: res.status === 200 && doc?.title?.english ? 'PASS_HTTP_200' : `FAIL_${res.status}`
    };

    results.push(recordResult);
    console.log(`[${String(i + 1).padStart(2, ' ')}/22] Status: ${res.status} | Slug: ${slug.padEnd(52, ' ')} | Title: ${recordResult.titleEnglish}`);

    // Wait 600ms between requests to strictly respect rate limit
    await sleep(600);
  }

  console.log('\n--- Summary Table ---');
  console.log('Total Detail Endpoints Tested:', results.length);
  const passCount = results.filter(r => r.httpStatus === 200).length;
  const failCount = results.filter(r => r.httpStatus !== 200).length;
  console.log(`Results: ${passCount} PASS (HTTP 200), ${failCount} FAIL`);

  const fs = require('fs');
  fs.writeFileSync('c:/webisdom/namancopy/namandarshan/scratch/endpoint_audit_results.json', JSON.stringify({ listing: listingRes, details: results }, null, 2), 'utf8');
  console.log('Saved detailed results to namandarshan/scratch/endpoint_audit_results.json');
}

runAudit();
