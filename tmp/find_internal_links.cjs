const fs = require('fs');
const path = require('path');

const urlPaths = fs.readFileSync('tmp/url_paths.txt', 'utf8')
  .split('\n')
  .map(l => l.trim())
  .filter(l => l)
  .map(l => l.replace(/\/$/, '')) // strip trailing slash for matching
  .filter((v, i, a) => a.indexOf(v) === i); // unique

function searchDirectory(dir) {
  let results = [];
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      results = results.concat(searchDirectory(fullPath));
    } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts') || fullPath.endsWith('.js') || fullPath.endsWith('.jsx')) {
      const content = fs.readFileSync(fullPath, 'utf8');
      const foundPaths = [];
      for (const p of urlPaths) {
        if (content.includes(`"${p}"`) || content.includes(`'${p}'`) || content.includes(`\`${p}\``) || content.includes(`to="${p}"`) || content.includes(`href="${p}"`)) {
          foundPaths.push(p);
        }
      }
      if (foundPaths.length > 0) {
        results.push({ file: fullPath, paths: foundPaths });
      }
    }
  }
  return results;
}

const matches = searchDirectory('src');
console.log(JSON.stringify(matches, null, 2));
