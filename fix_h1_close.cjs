const fs = require('fs');
let content = fs.readFileSync('src/pages/Arti/ArtiDetails.tsx', 'utf8');
content = content.replace(/<\/h2>/, '</h1>');
fs.writeFileSync('src/pages/Arti/ArtiDetails.tsx', content, 'utf8');
