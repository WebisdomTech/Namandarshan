const fs = require('fs');
const content = fs.readFileSync('src/App.tsx', 'utf8');
const regex = /path\s*=\s*["']([^"']+)["']/g;
let match;
const routes = new Set();
while ((match = regex.exec(content)) !== null) {
  routes.add(match[1]);
}
console.log(JSON.stringify(Array.from(routes), null, 2));
