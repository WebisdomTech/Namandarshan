const fs = require('fs');
const https = require('https');

https.get('https://namandarshan.com/server-sitemap.xml/chadhava', (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
        const matches = [...data.matchAll(/<loc>(.*?)<\/loc>/g)];
        const chad = matches.map(m => m[1]);
        console.log(chad.slice(0, 5));
    });
});
