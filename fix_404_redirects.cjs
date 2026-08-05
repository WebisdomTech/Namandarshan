const fs = require('fs');

const path = 'c:/Users/roya6/OneDrive/Desktop/Namandarshan/namandarshan/vercel.json';
const data = JSON.parse(fs.readFileSync(path, 'utf8'));

let removedCount = 0;

if (data.redirects) {
  const originalLength = data.redirects.length;
  data.redirects = data.redirects.filter(r => r.destination !== '/404');
  removedCount = originalLength - data.redirects.length;
}

fs.writeFileSync(path, JSON.stringify(data, null, 2), 'utf8');
console.log(`Removed ${removedCount} redirects pointing to /404`);
