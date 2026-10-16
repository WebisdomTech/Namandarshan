const fs = require('fs');
const path = require('path');

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  for (const file of list) {
    const full = path.join(dir, file);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      results = results.concat(walk(full));
    } else if (file.endsWith('.tsx') || file.endsWith('.jsx') || file.endsWith('.ts')) {
      results.push(full);
    }
  }
  return results;
}

const files = walk('c:/webisdom/namancopy/namandarshan/src');
console.log('Total source files:', files.length);

const hits = [];
for (const file of files) {
  const content = fs.readFileSync(file, 'utf8');
  if (content.includes('type="email"') || content.includes('id="email"') || content.includes('name="email"') || content.includes('isValidEmail')) {
    const rel = path.relative('c:/webisdom/namancopy/namandarshan', file);
    hits.push(rel);
  }
}
console.log('Matching files with email input/validation (' + hits.length + '):');
hits.forEach(h => console.log(' - ' + h));
