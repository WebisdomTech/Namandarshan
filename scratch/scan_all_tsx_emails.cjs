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
    } else if (file.endsWith('.tsx') || file.endsWith('.jsx')) {
      results.push(full);
    }
  }
  return results;
}

const files = walk('c:/webisdom/namancopy/namandarshan/src');
console.log('Searching all ' + files.length + ' TSX files for email and form patterns...');

for (const f of files) {
  const content = fs.readFileSync(f, 'utf8');
  if (/type=["']email["']/i.test(content) || /id=["']email["']/i.test(content) || /name=["']email["']/i.test(content) || /placeholder=["'][^"']*email[^"']*["']/i.test(content)) {
    const rel = path.relative('c:/webisdom/namancopy/namandarshan/src', f);
    console.log('--- ' + rel + ' ---');
    const lines = content.split('\n');
    lines.forEach((l, i) => {
      if (/email/i.test(l)) {
        console.log('  L' + (i+1) + ': ' + l.trim());
      }
    });
  }
}
