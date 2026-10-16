const fs = require('fs');
const path = require('path');

const invPath = path.resolve(__dirname, '../tmp/audit_inventory.json');
const inv = JSON.parse(fs.readFileSync(invPath, 'utf8'));

// Refine classifications according to prompt rules
const refined = inv.map(item => {
  let status = item.currentStatus;
  let action = item.proposedAction;
  let rootCause = item.rootCause;
  let confidence = item.confidence;

  // Blog checks
  if (item.dbCollection === 'blogs') {
    if (item.topic === 'maa-saraswati-basant-panchami.jpg') {
      status = 'ROUTING_ERROR';
      rootCause = 'Image asset URL mistakenly included in sitemap-blogs.xml; routes to BlogTemplate which expects blog slug';
      action = 'Remove asset URL from sitemap-blogs.xml or redirect to blog post';
      confidence = 'HIGH';
    } else if (item.topic === 'cockroach-janata-party-astrology-prediction' || item.topic === 'vijay-political-future-2030') {
      status = 'NEEDS_MANUAL_REVIEW';
      rootCause = 'Political/satire astrological prediction topic outside verified devotional content scope';
      action = 'Editorial review required: confirm if topic belongs on NamanDarshan devotional portal';
      confidence = 'MEDIUM';
    } else if (status === 'MISSING_CONTENT_RECORD') {
      action = 'Generate schema-matched devotional blog content with verified Puranic facts and SEO metadata';
      confidence = 'HIGH';
    }
  }

  // Darshan checks
  if (item.dbCollection === 'darshans' && status === 'MISSING_CONTENT_RECORD') {
    if (item.topic.endsWith('-darshan-assistance')) {
      status = 'NEEDS_MANUAL_REVIEW';
      rootCause = 'Sitemap generator programmatically appended -darshan-assistance to temples lacking darshan booking assistance';
      action = 'Do not fabricate fictitious darshan pricing/booking; review temple darshan availability with temple coordinators';
      confidence = 'HIGH';
    }
  }

  // Accommodation / Kanwarstay checks
  if ((item.dbCollection === 'accommodations' || item.dbCollection === 'kanwarstays') && status === 'MISSING_CONTENT_RECORD') {
    status = 'NEEDS_MANUAL_REVIEW';
    rootCause = 'Accommodation detail route requested but no partner property record exists in database';
    action = 'Do not fabricate fake hotels/prices/availability; coordinate with verified dharamshala/hotel partners';
    confidence = 'HIGH';
  }

  // Corrupted Aarti URLs
  if (item.dbCollection === 'artis' && status === 'MISSING_CONTENT_RECORD') {
    if (item.url.includes('%EF%BF%BD') || item.url.includes('\uFFFD') || /[\uFFFD]/.test(item.url)) {
      status = 'ROUTING_ERROR';
      rootCause = 'URL contains corrupted encoding from Devanagari characters in XML sitemap generation';
      action = 'Fix sitemap generator UTF-8 slug encoding; redirect to valid Devanagari or Romanized slug';
      confidence = 'HIGH';
    }
  }

  return {
    ...item,
    currentStatus: status,
    rootCause: rootCause,
    proposedAction: action,
    confidence: confidence
  };
});

function escapeCsv(val) {
  if (val === null || val === undefined) return '';
  const str = String(val);
  if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
    return '"' + str.replace(/"/g, '""') + '"';
  }
  return str;
}

const auditDir = path.resolve(__dirname, '../../audit');
if (!fs.existsSync(auditDir)) {
  fs.mkdirSync(auditDir, { recursive: true });
}

const csvHeader = 'URL,Page Type,Page Title,Topic,Current Status,HTTP Status,API Endpoint,Database Collection,Current Record Exists,Root Cause,Proposed Action,Confidence\n';
const csvRows = refined.map(r => [
  escapeCsv(r.url),
  escapeCsv(r.pageType),
  escapeCsv(r.pageTitle),
  escapeCsv(r.topic),
  escapeCsv(r.currentStatus),
  escapeCsv(r.httpStatus),
  escapeCsv(r.apiEndpoint),
  escapeCsv(r.dbCollection),
  escapeCsv(r.recordExists),
  escapeCsv(r.rootCause),
  escapeCsv(r.proposedAction),
  escapeCsv(r.confidence)
].join(',')).join('\n');

const auditCsvPath = path.join(auditDir, 'blank-pages-content-audit.csv');
fs.writeFileSync(auditCsvPath, csvHeader + csvRows, 'utf8');
console.log('Saved', auditCsvPath, 'with', refined.length, 'rows');

// Generate failures CSV
const failures = refined.filter(r => r.currentStatus === 'NEEDS_MANUAL_REVIEW' || r.currentStatus === 'ROUTING_ERROR' || r.currentStatus === 'EMPTY_CONTENT_LIST');
const failHeader = 'URL,Page Type,Topic,Status,Reason For Failure / Manual Review,Recommended Next Step\n';
const failRows = failures.map(r => [
  escapeCsv(r.url),
  escapeCsv(r.pageType),
  escapeCsv(r.topic),
  escapeCsv(r.currentStatus),
  escapeCsv(r.rootCause),
  escapeCsv(r.proposedAction)
].join(',')).join('\n');

const failCsvPath = path.join(auditDir, 'content-seed-failures.csv');
fs.writeFileSync(failCsvPath, failHeader + failRows, 'utf8');
console.log('Saved', failCsvPath, 'with', failures.length, 'rows');

const summaryCounts = {};
refined.forEach(r => summaryCounts[r.currentStatus] = (summaryCounts[r.currentStatus] || 0) + 1);
console.log('Refined status counts:', summaryCounts);

// Save the refined inventory back as well for downstream generators
fs.writeFileSync(path.resolve(__dirname, '../tmp/refined_inventory.json'), JSON.stringify(refined, null, 2), 'utf8');
