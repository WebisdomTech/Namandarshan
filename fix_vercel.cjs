const fs = require('fs');

const path = 'c:/Users/roya6/OneDrive/Desktop/Namandarshan/namandarshan/vercel.json';
const data = JSON.parse(fs.readFileSync(path, 'utf8'));

// Filter out invalid rewrites I might have added
if (data.rewrites) {
  data.rewrites = data.rewrites.filter(rw => {
    // Remove exactly `/wp-content/plugins/*` because `*` without a segment is invalid in path-to-regexp
    if (rw.source === '/wp-content/plugins/*') return false;
    
    // Vercel path-to-regexp does not allow unescaped {} in some contexts, but usually it's fine. 
    // Wait, the error said "The source property follows the syntax from path-to-regexp... negative lookaheads must be wrapped in a group."
    // Let's check for negative lookaheads `?!` in rewrites
    if (rw.source.includes('?!')) {
       console.log("Found lookahead in rewrite:", rw.source);
    }
    
    // Also remove the `%7B` (url encoded curly braces) if it was a mistake. 
    // It's just a raw URL, so it's not a syntax error per se, but let's keep it clean.
    return true;
  });
}

fs.writeFileSync(path, JSON.stringify(data, null, 2), 'utf8');
console.log("Fixed vercel.json");
