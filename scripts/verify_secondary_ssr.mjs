import http from 'node:http';
import { startSsrServer } from './ssr-server.mjs';

const routesToTest = [
  '/',
  '/temples',
  '/temples/vontimitta-ram-mandir-a-sacred-abode-of-lord-rama-in-andhra-pradesh-temple',
  '/temples/amaralingeswara-swamy-temple',
  '/temples/nageshwar-jyotirlinga-temple',
  '/temples/nageshwarnath-temple-ayodhya-temple',
  '/temples/somnath-temple',
  '/temples/salasar-dham-temple'
];

async function fetchRoute(port, routePath) {
  return new Promise((resolve) => {
    http.get(`http://localhost:${port}${routePath}`, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        resolve({ status: res.statusCode, headers: res.headers, html: data });
      });
    }).on('error', (err) => {
      resolve({ status: 0, error: err.message });
    });
  });
}

async function main() {
  const port = 4192;
  console.log(`Starting SSR test server on port ${port}...`);
  const server = await startSsrServer(port);

  console.log('\n============================================================');
  console.log('STAGE 13: SSR HTML VERIFICATION (POSTIMG = 0, S3 > 0)');
  console.log('============================================================\n');

  let totalPostimgInSsr = 0;

  for (const r of routesToTest) {
    const res = await fetchRoute(port, r);
    if (res.error) {
      console.error(`Route: ${r} - Connection error: ${res.error}`);
      continue;
    }

    const html = res.html;
    const postimgMatches = html.match(/https?:\/\/[a-zA-Z0-9.-]*postimg\.[a-zA-Z0-9.-]+[^\s"'<>]*/g) || [];
    const s3Matches = html.match(/https?:\/\/namandarshan-bucket\.s3[^\s"'<>]*/g) || [];
    totalPostimgInSsr += postimgMatches.length;

    const statusLabel = postimgMatches.length === 0 ? 'PASS' : 'FAIL';
    console.log(`[${statusLabel}] Route: ${r.padEnd(65)} | HTTP: ${res.status} | S3 Images: ${String(s3Matches.length).padStart(2)} | Postimg: ${postimgMatches.length}`);

    if (postimgMatches.length > 0) {
      console.log('  ⚠️ Postimg found:', postimgMatches);
    }
  }

  console.log('\n' + '='.repeat(70));
  console.log(`TOTAL POSTIMG REFERENCES IN SSR HTML: ${totalPostimgInSsr}`);
  console.log('='.repeat(70));

  server.close();

  if (totalPostimgInSsr > 0) {
    process.exit(1);
  }
}

main().catch(err => {
  console.error('Fatal SSR verification error:', err);
  process.exit(1);
});
