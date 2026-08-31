const fs = require('fs');
const path = require('path');

const dir = 'src/components/booking';
const files = [
    'YatraBookingModal.tsx',
    'RequestServiceModal.tsx',
    'PujaBookingModal.tsx',
    'BookingModal.tsx',
    'AstroBookingModal.tsx',
    'AccommodationBookingModal.tsx'
];

for (const file of files) {
    const filePath = path.join(dir, file);
    if (!fs.existsSync(filePath)) continue;
    
    let content = fs.readFileSync(filePath, 'utf8');
    
    // Replace the old targetUrl logic with one that includes serviceId/slug if available
    const oldLogicRegex = /const currentPath = window\.location\.pathname;\s*const targetUrl = \(currentPath !== "\/" && currentPath !== ""\)\s*\?\s*`\$\{currentPath\}\/thank-you`\s*:\s*"\/thank-you";/g;
    
    const replacement = `const currentPath = window.location.pathname;
                let targetUrl = "/thank-you";
                
                // If we have a specific service ID/slug, and we are not already on its page, append it
                const specificSlug = typeof serviceId !== 'undefined' ? serviceId : (typeof slug !== 'undefined' ? slug : null);
                
                if (currentPath !== "/" && currentPath !== "") {
                    if (specificSlug && !currentPath.includes(specificSlug)) {
                        targetUrl = \`\${currentPath}/\${specificSlug}/thank-you\`;
                    } else {
                        targetUrl = \`\${currentPath}/thank-you\`;
                    }
                } else if (specificSlug) {
                    targetUrl = \`/\${specificSlug}/thank-you\`;
                }
                
                // Clean up double slashes just in case
                targetUrl = targetUrl.replace(/\\/\\//g, '/');`;
                
    if (content.match(oldLogicRegex)) {
        content = content.replace(oldLogicRegex, replacement);
        fs.writeFileSync(filePath, content);
        console.log("Updated", file);
    } else {
        console.log("Skipped", file, "(pattern not found)");
    }
}
