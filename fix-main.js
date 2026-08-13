import fs from 'fs';
import path from 'path';

function cleanHtml(html) {
    const mainMatches = html.match(/<main/g);
    if (!mainMatches || mainMatches.length === 0) {
        const headerEnd = html.indexOf('</header>');
        const footerStart = html.indexOf('<footer');
        if (headerEnd !== -1 && footerStart !== -1 && footerStart > headerEnd) {
            const before = html.substring(0, headerEnd + 9);
            const content = html.substring(headerEnd + 9, footerStart);
            const after = html.substring(footerStart);
            html = before + '<main class=\"flex-grow\">' + content + '</main>' + after;
        } else {
            const rootStart = html.indexOf('<div id=\"root\">');
            if (rootStart !== -1) {
                const before = html.substring(0, rootStart + 15);
                const after = html.substring(rootStart + 15);
                const closingDiv = after.lastIndexOf('</div>');
                if (closingDiv !== -1) {
                    const content = after.substring(0, closingDiv);
                    const finalAfter = after.substring(closingDiv);
                    html = before + '<main class=\"flex-grow\">' + content + '</main>' + finalAfter;
                }
            }
        }
    }
    return html;
}

function processDirectory(directory) {
    const items = fs.readdirSync(directory);
    for (const item of items) {
        const fullPath = path.join(directory, item);
        if (fs.statSync(fullPath).isDirectory()) {
            if (item !== 'assets' && item !== 'images') {
                processDirectory(fullPath);
            }
        } else if (item.endsWith('.html')) {
            let content = fs.readFileSync(fullPath, 'utf8');
            let newContent = cleanHtml(content);
            if (content !== newContent) {
                fs.writeFileSync(fullPath, newContent);
                console.log('Fixed:', fullPath);
            }
        }
    }
}

processDirectory('dist');
console.log('Finished fixing existing HTML files.');
