import http from 'node:http';

const originalFetch = globalThis.fetch;
globalThis.fetch = async (url, options) => {
  let targetUrl = url;
  if (typeof url === 'string' && url.startsWith('https://api.namandarshan.com')) {
    targetUrl = url.replace('https://api.namandarshan.com', 'http://localhost:5001');
  }
  return originalFetch(targetUrl, options);
};

const { startSsrServer } = await import('./ssr-server.mjs');

const routes = [
  '/',
  '/temples',
  '/darshan',
  '/puja',
  '/prasadam',
  '/chadhava',
  '/temples/vontimitta-ram-mandir-a-sacred-abode-of-lord-rama-in-andhra-pradesh-temple',
  '/temples/amaralingeswara-swamy-temple',
  '/temples/nageshwar-jyotirlinga-temple',
  '/temples/nageshwarnath-temple-ayodhya-temple',
  '/temples/somnath-temple',
  '/temples/salasar-dham-temple'
];

async function main() {
  const port = 4196;
  console.log(`Starting SSR test server on port ${port}...`);
  const server = await startSsrServer(port);

  console.log('\n============================================================');
  console.log('STAGE 13: SSR HTML VERIFICATION (REFRESHED BACKEND DATA)');
  console.log('============================================================\n');

  let totalPostimg = 0;
  let totalS3 = 0;

  for (const r of routes) {
    await new Promise((resolve) => {
      http.get(`http://localhost:${port}${r}`, (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => {
          const postimg = data.match(/https?:\/\/[a-zA-Z0-9.-]*postimg\.[a-zA-Z0-9.-]+[^\s"'<>]*/g) || [];
          const s3 = data.match(/https?:\/\/namandarshan-bucket\.s3[^\s"'<>]*/g) || [];
          totalPostimg += postimg.length;
          totalS3 += s3.length;
          const status = postimg.length === 0 ? 'PASS' : 'FAIL';
          console.log(`[${status}] ${r.padEnd(65)} | HTTP ${res.statusCode} | Postimg: ${postimg.length} | S3: ${s3.length}`);
          resolve();
        });
      }).on('error', (err) => {
        console.error(`Error on ${r}:`, err.message);
        resolve();
      });
    });
  }

  console.log('\n' + '='.repeat(70));
  console.log(`TOTAL POSTIMG REFERENCES IN SSR PAGES: ${totalPostimg}`);
  console.log(`TOTAL S3 IMAGES IN SSR PAGES         : ${totalS3}`);
  console.log('='.repeat(70));

  server.close();
  if (totalPostimg > 0) {
    process.exit(1);
  }
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
