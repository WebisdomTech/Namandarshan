const fs = require('fs');
const manifest = require('c:/webisdom/namancopy/audit/aarti-bhajan-content-manifest.json');
const nonInserts = manifest.filter(m => m.operationType !== 'INSERT_MISSING_RECORD');
const rows = ['URL,Slug,ContentType,OperationType,Classification,Reason,ResolutionRequired'];

nonInserts.forEach(item => {
  let reason = '';
  let resReq = '';
  if (item.operationType === 'COPYRIGHT_REVIEW') {
    reason = 'Contemporary playback/filmi recording with active proprietary copyright; full lyrics withheld to prevent infringement';
    resReq = 'Obtain explicit publisher licensing / clearance before generating full lyrics';
  } else if (item.url.includes('/media/aarti')) {
    reason = 'Legacy alias route handled via frontend client redirect in App.tsx';
    resReq = 'No database record needed; handled by React Router navigation';
  } else if (item.slug === 'bhajan-aarti') {
    reason = 'Main category listing hub route';
    resReq = 'No individual detail record needed; populated dynamically by GET /api/aarti';
  } else {
    reason = 'Transliteration variant or duplicate route';
    resReq = 'Canonicalized to primary Devanagari route';
  }

  const cleanUrl = item.url.replace(/"/g, '""');
  const cleanSlug = (item.slug || '').replace(/"/g, '""');
  const cleanType = (item.contentType || '').replace(/"/g, '""');
  const cleanOp = item.operationType.replace(/"/g, '""');
  const cleanClass = (item.researchStatus || '').replace(/"/g, '""');
  const cleanReason = reason.replace(/"/g, '""');
  const cleanRes = resReq.replace(/"/g, '""');

  rows.push(`"${cleanUrl}","${cleanSlug}","${cleanType}","${cleanOp}","${cleanClass}","${cleanReason}","${cleanRes}"`);
});

fs.writeFileSync('c:/webisdom/namancopy/audit/aarti-bhajan-seed-failures.csv', rows.join('\n'), 'utf8');
console.log('Successfully wrote', rows.length - 1, 'rows to audit/aarti-bhajan-seed-failures.csv');
