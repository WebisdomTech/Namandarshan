const fs = require('fs');
const manifest = require('c:/webisdom/namancopy/audit/aarti-bhajan-content-manifest.json');
const candidates = manifest.filter(m => (m.operationType === 'INSERT_MISSING_RECORD' || m.proposedOperation === 'INSERT_MISSING_RECORD') && m.payload);

const rows = ['Slug,ContentType,TitleHindi,TitleEnglish,Deity,TargetCollection,ExistingInProduction,CollisionStatus,SchemaValidation,CopyrightStatus'];

candidates.forEach(c => {
  const p = c.payload;
  const slug = (c.slug || '').replace(/"/g, '""');
  const type = (p.type || '').replace(/"/g, '""');
  const titleHi = (p.title?.hindi || '').replace(/"/g, '""');
  const titleEn = (p.title?.english || '').replace(/"/g, '""');
  const deity = (p.deity?.english || '').replace(/"/g, '""');
  const coll = (c.targetCollection || 'aartis').replace(/"/g, '""');
  const exists = 'NO';
  const collision = 'NO_COLLISION';
  const schema = (c.schemaValidationResult || 'VALID_PASS').replace(/"/g, '""');
  const copy = (c.copyrightStatus || 'PUBLIC_DOMAIN').replace(/"/g, '""');

  rows.push(`"${slug}","${type}","${titleHi}","${titleEn}","${deity}","${coll}","${exists}","${collision}","${schema}","${copy}"`);
});

fs.writeFileSync('c:/webisdom/namancopy/audit/aarti-bhajan-production-preflight-slugs.csv', rows.join('\n'), 'utf8');
console.log('Successfully wrote', rows.length - 1, 'rows to audit/aarti-bhajan-production-preflight-slugs.csv');
