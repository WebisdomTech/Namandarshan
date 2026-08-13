const fs = require('fs');
let content = fs.readFileSync('src/pages/Arti/ArtiDetails.tsx', 'utf8');
content = content.replace('{/* H2 Title */}\n              <h2 className="text-2xl md:text-4xl lg:text-5xl font-black tracking-tight leading-tight mb-4">', '{/* H1 Title */}\n              <h1 className="text-2xl md:text-4xl lg:text-5xl font-black tracking-tight leading-tight mb-4">');
content = content.replace(': ${aarti.title.english} Meaning, Benefits & Spiritual Significance}\n              </h2>', ': ${aarti.title.english} Meaning, Benefits & Spiritual Significance}\n              </h1>');
fs.writeFileSync('src/pages/Arti/ArtiDetails.tsx', content, 'utf8');
