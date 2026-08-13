import fs from 'fs';
let html = fs.readFileSync('dist/chadhava/jogulamba-devi-abhishekam--kumkuma-archana-seva-chadhava/index.html', 'utf8');

const mainMatches = html.match(/<main/g);
if (!mainMatches || mainMatches.length === 0) {
    const headerEnd = html.indexOf('</header>');
    const footerStart = html.indexOf('<footer');
    
    if (headerEnd !== -1 && footerStart !== -1 && footerStart > headerEnd) {
        const before = html.substring(0, headerEnd + 9);
        const content = html.substring(headerEnd + 9, footerStart);
        const after = html.substring(footerStart);
        
        html = before + '<main class=\"flex-grow\">' + content + '</main>' + after;
        console.log('SUCCESS: main injected.');
    } else {
        console.log('FAILED: header or footer not found.');
    }
} else {
    console.log('Main already exists.');
}

const finalMainMatches = html.match(/<main/g);
console.log('Final main count:', finalMainMatches ? finalMainMatches.length : 0);
