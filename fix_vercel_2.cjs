const fs = require('fs');

const path = 'c:/Users/roya6/OneDrive/Desktop/Namandarshan/namandarshan/vercel.json';
const data = JSON.parse(fs.readFileSync(path, 'utf8'));

// Filter out invalid rewrites I might have added
if (data.rewrites) {
  data.rewrites = data.rewrites.filter(rw => {
    // Remove if it contains unescaped wildcard or named parameter that is missing in destination
    if (rw.source.includes('*') && !rw.source.includes('(.*)') && !rw.source.includes(':path*')) return false;
    if (rw.source.includes(':search_term_string')) return false;
    if (rw.source.includes('%7Bsearch_term_string%7D')) return false;
    if (rw.source.includes('search_term_string')) return false; // Catch all forms
    return true;
  });
}

// Ensure the builder dependency error doesn't happen
// Vercel sometimes gets confused if @vercel/edge is in dependencies.
// But actually, middleware.ts doesn't strictly need @vercel/edge in package.json if it just uses the global web APIs.
// However, the error was "npm was invoked to install Builders that are defined in your vercel.json file"
// Does vercel.json have a "builds" section?
if (data.builds) {
    console.log("Found builds section in vercel.json", data.builds);
}

fs.writeFileSync(path, JSON.stringify(data, null, 2), 'utf8');
console.log("Fixed vercel.json");
