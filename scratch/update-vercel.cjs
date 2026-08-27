const fs = require('fs');

const path = './vercel.json';
const data = JSON.parse(fs.readFileSync(path, 'utf8'));

// The ones that should have strict :slug matchers instead of (.*)
const singleSegmentRoutes = [
    '/kanwar-yatra-2026/stays/city',
    '/kanwar-yatra-2026/stays',
    '/temples',
    '/darshan',
    '/media/aarti',
    '/bhajan-aarti',
    '/puja',
    '/prasadam',
    '/chadhava',
    '/astro',
    '/live-darshan',
    '/reset-password',
    '/blog',
    '/zodiac-signs',
    '/international-temples',
    '/news-events'
];

let modified = false;

data.rewrites.forEach(rewrite => {
    // If it's one of the single segment routes ending with /(.*)
    for (const prefix of singleSegmentRoutes) {
        if (rewrite.source === `${prefix}/(.*)`) {
            rewrite.source = `${prefix}/:slug`;
            modified = true;
            break;
        }
    }
    
    // For /accommodation/ and /yatra/, they have nested routes like /hotel/a/b
    // We should replace them with explicit routes instead of catch-all.
    // Actually, Vercel allows optional segments or multiple specific rewrites.
    // Let's replace /accommodation/(.*) and /yatra/(.*) with up to 3 segments:
    // This is a bit complex for a simple script, so we will just replace the exact source.
});

// Remove generic /yatra/(.*) and /accommodation/(.*)
const toRemove = ['/yatra/(.*)', '/accommodation/(.*)'];
data.rewrites = data.rewrites.filter(r => !toRemove.includes(r.source));

// Add explicit ones for accommodation and yatra
const explicitYatra = [
    '/yatra/:a',
    '/yatra/:a/:b',
    '/yatra/:a/:b/:c',
    '/accommodation/:a',
    '/accommodation/:a/:b',
    '/accommodation/:a/:b/:c'
];

for (const source of explicitYatra) {
    // only add if not exists
    if (!data.rewrites.find(r => r.source === source)) {
        // Find index to insert it before /nested/(.*)
        const nestedIndex = data.rewrites.findIndex(r => r.source === '/nested/(.*)');
        data.rewrites.splice(nestedIndex > -1 ? nestedIndex : data.rewrites.length, 0, {
            source,
            destination: '/index.html'
        });
        modified = true;
    }
}

if (modified) {
    fs.writeFileSync(path, JSON.stringify(data, null, 2));
    console.log("Updated vercel.json successfully");
} else {
    console.log("No changes made");
}
