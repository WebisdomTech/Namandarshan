const fs = require('fs');

const manifest = JSON.parse(fs.readFileSync('c:/webisdom/namancopy/audit/content-seed-manifest.json', 'utf8'));
const failuresCsv = fs.readFileSync('c:/webisdom/namancopy/audit/content-seed-failures.csv', 'utf8');

// Parse failure URLs from failures.csv
const failureLines = failuresCsv.trim().split('\n').slice(1);
console.log('Total failure lines in content-seed-failures.csv:', failureLines.length);

const failureUrls = new Set();
for (const line of failureLines) {
  // Extract first column (quoted or unquoted URL)
  const firstComma = line.indexOf(',');
  let urlPart = firstComma !== -1 ? line.substring(0, firstComma) : line;
  urlPart = urlPart.replace(/^"|"$/g, '').trim();
  if (urlPart) {
    failureUrls.add(urlPart);
  }
}
console.log('Parsed unique failure URLs:', failureUrls.size);

// Check manifest for any failure URL that has INSERT_MISSING_RECORD or non-null payload
let silentlySeeded = 0;
const leakedItems = [];

for (const m of manifest) {
  if (failureUrls.has(m.url)) {
    if (m.proposedOperation === 'INSERT_MISSING_RECORD' || m.payload !== null) {
      silentlySeeded++;
      leakedItems.push({ url: m.url, op: m.proposedOperation, hasPayload: m.payload !== null });
    }
  }
}

console.log('Quarantined URLs that have INSERT_MISSING_RECORD or active payload:', silentlySeeded);
if (silentlySeeded > 0) {
  console.log('LEAK DETECTED:', leakedItems);
} else {
  console.log('✔ Confirmed: Zero quarantined URLs are slated for insertion or payload generation. All quarantined items are strictly protected from silent seeding!');
}

// Verify breakdown of quarantined items
const quarantinedOps = {};
for (const m of manifest) {
  if (failureUrls.has(m.url)) {
    quarantinedOps[m.proposedOperation] = (quarantinedOps[m.proposedOperation] || 0) + 1;
  }
}
console.log('Quarantined operations distribution in manifest:', quarantinedOps);
