const fs = require('fs');
const path = require('path');
const { MongoClient } = require('mongodb');

const ROOT_DIR = path.resolve(__dirname, '..');

function getMongoUri() {
  const envCandidates = [
    path.join(ROOT_DIR, '..', 'temple-whisperer-co-77f0e080', 'server', '.env'),
    path.join(ROOT_DIR, 'backend', '.env'),
    path.join(ROOT_DIR, '.env')
  ];
  for (const p of envCandidates) {
    if (fs.existsSync(p)) {
      const content = fs.readFileSync(p, 'utf8');
      for (const line of content.split('\n')) {
        if (line.startsWith('MONGODB_URI=')) {
          const val = line.split('=')[1].trim();
          if (val) return val;
        }
      }
    }
  }
  return process.env.MONGODB_URI;
}

async function main() {
  const uri = getMongoUri();
  if (!uri) {
    console.error('FATAL: MONGODB_URI not found');
    process.exit(1);
  }

  const client = new MongoClient(uri);
  await client.connect();
  const db = client.db();
  console.log(`Connected to DB: ${db.databaseName}`);

  const collections = await db.listCollections().toArray();
  console.log(`Found ${collections.length} collections`);

  const postimgMatches = [];

  function scanValue(val, currentPath, docId, slug, colName) {
    if (typeof val === 'string') {
      if (val.toLowerCase().includes('postimg')) {
        postimgMatches.push({
          collection: colName,
          id: docId.toString(),
          slug: slug || 'no-slug',
          field: currentPath,
          url: val.trim()
        });
      }
    } else if (Array.isArray(val)) {
      val.forEach((item, idx) => {
        scanValue(item, `${currentPath}[${idx}]`, docId, slug, colName);
      });
    } else if (val && typeof val === 'object' && !(val instanceof Date)) {
      for (const [k, v] of Object.entries(val)) {
        if (k === '_id' && currentPath === '') continue;
        scanValue(v, currentPath ? `${currentPath}.${k}` : k, docId, slug, colName);
      }
    }
  }

  for (const c of collections) {
    const colName = c.name;
    // Skip system collections
    if (colName.startsWith('system.')) continue;

    const col = db.collection(colName);
    try {
      const cursor = col.find({});
      while (await cursor.hasNext()) {
        const doc = await cursor.next();
        if (!doc) continue;
        const slug = doc.slug || doc.name || doc.title || 'no-slug';
        scanValue(doc, '', doc._id, slug, colName);
      }
    } catch (err) {
      console.error(`Error scanning collection ${colName}:`, err.message);
    }
  }

  console.log(`\n=== SCAN RESULTS ===`);
  console.log(`Total Postimg references found: ${postimgMatches.length}`);

  const uniqueUrls = new Set(postimgMatches.map(m => m.url));
  console.log(`Unique Postimg URLs found: ${uniqueUrls.size}`);

  const fieldCounts = {};
  for (const m of postimgMatches) {
    const key = `${m.collection}.${m.field}`;
    fieldCounts[key] = (fieldCounts[key] || 0) + 1;
  }

  console.log('\nField Distribution:');
  for (const [k, v] of Object.entries(fieldCounts).sort((a, b) => b[1] - a[1])) {
    console.log(`  ${k}: ${v}`);
  }

  fs.mkdirSync(path.join(ROOT_DIR, 'scratch'), { recursive: true });
  fs.writeFileSync(
    path.join(ROOT_DIR, 'scratch', 'db_postimg_scan.json'),
    JSON.stringify(postimgMatches, null, 2),
    'utf8'
  );
  console.log('\nSaved results to scratch/db_postimg_scan.json');

  await client.close();
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
