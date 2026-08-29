const fs = require('fs');
const path = './vercel.json';
const data = JSON.parse(fs.readFileSync(path, 'utf8'));

// Find and remove the old generic rules
const toRemove = [
    '/yatra/:a',
    '/yatra/:a/:b',
    '/yatra/:a/:b/:c',
    '/accommodation/:a',
    '/accommodation/:a/:b',
    '/accommodation/:a/:b/:c'
];

data.rewrites = data.rewrites.filter(r => !toRemove.includes(r.source));

const exactRoutes = [
    // Yatra Exact
    '/yatra/dharamshalas',
    '/yatra/hotels',
    '/yatra/ashrams',
    '/yatra/dharamshalas/:a',
    '/yatra/hotels/:a',
    '/yatra/ashrams/:a',
    '/yatra/dharamshalas/:a/:b',
    '/yatra/hotels/:a/:b',
    '/yatra/ashrams/:a/:b',
    '/yatra/dharamshalas/detail/:a',
    '/yatra/hotels/detail/:a',
    '/yatra/ashrams/detail/:a',
    
    // Accommodation Exact
    '/accommodation/dharamshala',
    '/accommodation/hotel',
    '/accommodation/ashram',
    '/accommodation/dharamshala/:a',
    '/accommodation/hotel/:a',
    '/accommodation/ashram/:a',
    '/accommodation/dharamshala/:a/:b',
    '/accommodation/hotel/:a/:b',
    '/accommodation/ashram/:a/:b',
    '/accommodation/dharamshala/detail/:a',
    '/accommodation/hotel/detail/:a',
    '/accommodation/ashram/detail/:a',
    '/dharamshala',
];

const nestedIndex = data.rewrites.findIndex(r => r.source === '/nested/(.*)');

for (const source of exactRoutes) {
    if (!data.rewrites.find(r => r.source === source)) {
        data.rewrites.splice(nestedIndex > -1 ? nestedIndex : data.rewrites.length, 0, {
            source,
            destination: '/index.html'
        });
    }
}

fs.writeFileSync(path, JSON.stringify(data, null, 2));
console.log("Updated vercel.json successfully");
