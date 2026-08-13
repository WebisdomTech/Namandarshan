const fs = require('fs');

// Fix ArtiDetails
let artiContent = fs.readFileSync('src/pages/Arti/ArtiDetails.tsx', 'utf8');
let lines = artiContent.split('\n');
lines[303] = lines[303].replace('</h1>', '</h2>');
lines[644] = lines[644].replace('</h2>', '</h1>');
fs.writeFileSync('src/pages/Arti/ArtiDetails.tsx', lines.join('\n'), 'utf8');

// Fix ChadhavaDetails
let chadhavaContent = fs.readFileSync('src/pages/Chadhava/ChadhavaDetails.tsx', 'utf8');
chadhavaContent = chadhavaContent.replace('import NotFound from "@/pages/NotFound/NotFound";', 'import NotFound from "@/pages/NotFound";');
fs.writeFileSync('src/pages/Chadhava/ChadhavaDetails.tsx', chadhavaContent, 'utf8');

// Fix DarshanBookingPage
let darshanContent = fs.readFileSync('src/pages/Darshan/DarshanBookingPage.tsx', 'utf8');
darshanContent = darshanContent.replace('import NotFound from "@/pages/NotFound/NotFound";', 'import NotFound from "@/pages/NotFound";');
fs.writeFileSync('src/pages/Darshan/DarshanBookingPage.tsx', darshanContent, 'utf8');

