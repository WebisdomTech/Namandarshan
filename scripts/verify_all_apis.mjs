import http from 'http';

function fetchJson(urlPath) {
  return new Promise((resolve, reject) => {
    http.get(`http://localhost:5001${urlPath}`, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          resolve({ status: res.statusCode, data: json });
        } catch (e) {
          resolve({ status: res.statusCode, raw: data.slice(0, 200), error: e.message });
        }
      });
    }).on('error', reject);
  });
}

function findPostimgUrls(obj, currentPath = '') {
  const matches = [];
  if (typeof obj === 'string') {
    if (obj.toLowerCase().includes('postimg')) {
      matches.push({ path: currentPath, value: obj });
    }
  } else if (Array.isArray(obj)) {
    obj.forEach((item, idx) => {
      matches.push(...findPostimgUrls(item, `${currentPath}[${idx}]`));
    });
  } else if (obj && typeof obj === 'object') {
    for (const [k, v] of Object.entries(obj)) {
      matches.push(...findPostimgUrls(v, currentPath ? `${currentPath}.${k}` : k));
    }
  }
  return matches;
}

function countS3Urls(obj) {
  let count = 0;
  if (typeof obj === 'string') {
    if (obj.includes('namandarshan-bucket.s3.ap-south-1.amazonaws.com')) {
      count++;
    }
  } else if (Array.isArray(obj)) {
    obj.forEach(item => count += countS3Urls(item));
  } else if (obj && typeof obj === 'object') {
    for (const v of Object.values(obj)) {
      count += countS3Urls(v);
    }
  }
  return count;
}

async function main() {
  console.log('='.repeat(70));
  console.log('STAGE 12 & 16: API VERIFICATION (POST-MIGRATION FRESH CACHE)');
  console.log('='.repeat(70));

  const endpoints = [
    { name: 'Bulk Temples', path: '/api/temples' },
    { name: 'Bulk Darshans', path: '/api/darshan' },
    { name: 'Bulk Pujas', path: '/api/pujas' },
    { name: 'Bulk Prasadams', path: '/api/prasadams' },
    { name: 'Bulk Chadhavas', path: '/api/chadhava' },
    { name: 'Temple Detail: Vontimitta Ram Mandir', path: '/api/temples/vontimitta-ram-mandir-a-sacred-abode-of-lord-rama-in-andhra-pradesh-temple' },
    { name: 'Temple Detail: Amaralingeswara Swamy', path: '/api/temples/amaralingeswara-swamy-temple' },
    { name: 'Temple Detail: Nageshwar Jyotirlinga', path: '/api/temples/nageshwar-jyotirlinga-temple' },
    { name: 'Temple Detail: Kashi Vishwanath', path: '/api/temples/kashi-vishwanath-temple' },
    { name: 'Temple Detail: Salasar Dham', path: '/api/temples/salasar-dham-temple' }
  ];

  let totalPostimgFound = 0;
  let totalS3Found = 0;

  for (const ep of endpoints) {
    try {
      const res = await fetchJson(ep.path);
      if (res.error) {
        console.log(`[FAIL] ${ep.name.padEnd(40)} | HTTP ${res.status} | Error: ${res.error}`);
        continue;
      }

      const postimgMatches = findPostimgUrls(res.data);
      const s3Count = countS3Urls(res.data);
      totalPostimgFound += postimgMatches.length;
      totalS3Found += s3Count;

      const recordCount = Array.isArray(res.data) ? res.data.length : 1;
      const statusStr = postimgMatches.length === 0 ? 'PASS (0 Postimg)' : `FAIL (${postimgMatches.length} Postimg)`;
      console.log(`[${statusStr}] ${ep.name.padEnd(42)} | HTTP ${res.status} | Records: ${recordCount} | S3 URLs: ${s3Count}`);

      if (postimgMatches.length > 0) {
        postimgMatches.forEach(m => console.log(`   -> Found at ${m.path}: ${m.value}`));
      }
    } catch (err) {
      console.log(`[ERROR] ${ep.name}: ${err.message}`);
    }
  }

  console.log('='.repeat(70));
  console.log(`TOTAL POSTIMG REFERENCES IN API RESPONSES : ${totalPostimgFound}`);
  console.log(`TOTAL S3 IMAGES VERIFIED IN API RESPONSES: ${totalS3Found}`);
  console.log('='.repeat(70));

  if (totalPostimgFound > 0) {
    process.exit(1);
  }
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
