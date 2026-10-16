const fs = require('fs');
const path = require('path');

function walk(dir) {
    let files = [];
    const list = fs.readdirSync(dir);
    for (const f of list) {
        if (f === 'node_modules' || f === '.git' || f === 'dist') continue;
        const full = path.join(dir, f);
        if (fs.statSync(full).isDirectory()) {
            files = files.concat(walk(full));
        } else if (f.endsWith('.tsx') || f.endsWith('.ts')) {
            files.push(full);
        }
    }
    return files;
}

const files = walk('c:/webisdom/namancopy/namandarshan/src');
console.log('Searching', files.length, 'files...\n');

for (const file of files) {
    const content = fs.readFileSync(file, 'utf8');
    const lines = content.split('\n');
    lines.forEach((line, idx) => {
        const lower = line.toLowerCase();
        // Check for required attribute on email input
        if (lower.includes('email') && lower.includes('required')) {
            console.log(`[REQUIRED ON EMAIL] ${path.relative('c:/webisdom/namancopy/namandarshan/src', file)}:${idx + 1}: ${line.trim()}`);
        }
        // Check for !email or !formData.email
        if (line.match(/(!formData\.email|!email\.trim|!trimmedEmail|!email\b)/) && !line.includes('isValidEmail')) {
            console.log(`[!EMAIL CHECK] ${path.relative('c:/webisdom/namancopy/namandarshan/src', file)}:${idx + 1}: ${line.trim()}`);
        }
        // Check for isValidEmail without second arg (defaulting to required=true)
        if (line.match(/isValidEmail\([^,)]+\)/)) {
            console.log(`[DEFAULT REQUIRED isValidEmail] ${path.relative('c:/webisdom/namancopy/namandarshan/src', file)}:${idx + 1}: ${line.trim()}`);
        }
    });
}
