const https = require('https');

function get(url) {
  return new Promise(resolve => {
    https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' }, timeout: 10000 }, res => {
      let d = '';
      res.on('data', c => d += c);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, json: JSON.parse(d) });
        } catch(e) {
          resolve({ status: res.statusCode, raw: d.slice(0, 300) });
        }
      });
    }).on('error', e => resolve({ error: e.message }));
  });
}

async function verify() {
  console.log('--- 1. Health Endpoint ---');
  const health = await get('https://api.namandarshan.com/v1/health');
  console.log('Health Status:', health.status);
  console.log('Health Body:', health.json);

  console.log('\n--- 2. Public Aartis Listing Endpoint ---');
  const listing = await get('https://api.namandarshan.com/v1/public/aartis');
  console.log('Status:', listing.status);
  console.log('Success:', listing.json?.success);
  console.log('Count:', listing.json?.count);
  console.log('Total Items in Data:', listing.json?.data?.length);

  if (listing.json?.data && listing.json.data.length > 0) {
    console.log('\nSlugs returned in listing:');
    listing.json.data.forEach((item, i) => {
      console.log(`  ${String(i+1).padStart(2, ' ')}. [${item.type}] ${item.slug} - ${item.title?.english} (${item.title?.hindi})`);
    });
  }
}

verify();
