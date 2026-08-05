const fs = require('fs');

const data = JSON.parse(fs.readFileSync('c:/Users/roya6/OneDrive/Desktop/Namandarshan/namandarshan/vercel.json', 'utf8'));

let count = 0;
for (const rw of (data.rewrites || [])) {
  const { source, destination } = rw;
  
  if (source.includes('*') || source.includes(':') || source.includes('{') || source.includes('%') || source.includes('?!')) {
    console.log("SUSPICIOUS SOURCE:", source, "DEST:", destination);
    count++;
  }
}

for (const rw of (data.redirects || [])) {
    const { source, destination } = rw;
    
    if (source.includes('*') || source.includes(':') || source.includes('{') || source.includes('%') || source.includes('?!')) {
      console.log("SUSPICIOUS REDIRECT SOURCE:", source, "DEST:", destination);
      count++;
    }
  }

console.log("Total suspicious:", count);
