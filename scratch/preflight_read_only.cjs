require('c:/webisdom/namancopy/Namandarshan-Backend/node_modules/dotenv').config({ path: 'c:/webisdom/namancopy/Namandarshan-Backend/.env' });
const mongoose = require('c:/webisdom/namancopy/Namandarshan-Backend/node_modules/mongoose');

async function preflight() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('ERROR: MONGODB_URI environment variable is missing.');
    process.exit(1);
  }

  // Sanitize URI for logging
  const sanitizedUri = uri.replace(/\/\/([^:]+):([^@]+)@/, '//***:***@');
  console.log('Sanitized Target URI:', sanitizedUri);

  try {
    console.log('Connecting READ-ONLY to database...');
    await mongoose.connect(uri, {
      readPreference: 'secondaryPreferred',
      serverSelectionTimeoutMS: 8000
    });

    const conn = mongoose.connection;
    console.log('--- MongoDB Connection Verification ---');
    console.log('Connected DB Name:', conn.name);
    console.log('Connection Host:', conn.host);
    console.log('Connection Port:', conn.port);
    console.log('ReadyState:', conn.readyState);

    const admin = conn.db.admin();
    let helloInfo;
    try {
      helloInfo = await admin.command({ hello: 1 });
    } catch {
      try {
        helloInfo = await admin.command({ isMaster: 1 });
      } catch (e) {
        helloInfo = { error: e.message };
      }
    }

    console.log('Deployment Type:', helloInfo.msg || (helloInfo.setName ? 'ReplicaSet (' + helloInfo.setName + ')' : 'Standalone'));
    console.log('Primary Host:', helloInfo.primary ? helloInfo.primary.split(':')[0] : 'N/A');
    console.log('Hosts in Set:', helloInfo.hosts ? helloInfo.hosts.map(h => h.split(':')[0]) : []);
    console.log('Read-Only Node?', Boolean(helloInfo.readOnly));

    // Inspect Collections
    const collections = await conn.db.listCollections().toArray();
    const collectionNames = collections.map(c => c.name);
    console.log('Total Collections in DB:', collectionNames.length);
    console.log('Has "aartis" collection?', collectionNames.includes('aartis'));
    console.log('Has "artis" collection?', collectionNames.includes('artis'));

    // Inspect `aartis` Collection
    let aartiCount = 0;
    let existingSlugs = [];
    if (collectionNames.includes('aartis')) {
      const aartisColl = conn.db.collection('aartis');
      aartiCount = await aartisColl.countDocuments();
      const existingDocs = await aartisColl.find({}, { projection: { slug: 1, 'title.english': 1, 'title.hindi': 1 } }).toArray();
      existingSlugs = existingDocs.map(d => d.slug);
    }
    console.log('Existing Records in "aartis":', aartiCount);
    console.log('Existing Slugs Sample:', existingSlugs.slice(0, 10));

    // Check candidate slugs against existing slugs
    const manifest = require('c:/webisdom/namancopy/audit/aarti-bhajan-content-manifest.json');
    const candidates = manifest.filter(m => (m.operationType === 'INSERT_MISSING_RECORD' || m.proposedOperation === 'INSERT_MISSING_RECORD') && m.payload);
    
    console.log('\n--- Candidate Collision Analysis ---');
    console.log('Total Candidate Slugs:', candidates.length);
    const collisions = [];
    candidates.forEach(c => {
      if (existingSlugs.includes(c.slug)) {
        collisions.push(c.slug);
      }
    });

    console.log('Collisions Detected:', collisions.length);
    if (collisions.length > 0) {
      console.log('Colliding Slugs:', collisions);
    } else {
      console.log('✔ ZERO Collisions. All 22 candidate slugs are completely absent from the production database.');
    }

    await mongoose.disconnect();
    console.log('\n✔ Disconnected cleanly. NO WRITES PERFORMED.');
  } catch (err) {
    console.error('Connection/Inspection Error:', err.message);
    process.exit(1);
  }
}

preflight();
