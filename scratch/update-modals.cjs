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
    
    // Check if it has navigate("/thank-you"
    if (content.includes('navigate("/thank-you", {')) {
        const replacement = `
                const currentPath = window.location.pathname;
                const targetUrl = (currentPath !== "/" && currentPath !== "")
                    ? \`\${currentPath}/thank-you\`
                    : "/thank-you";
                navigate(targetUrl, {`;
        
        content = content.replace(/navigate\("\/thank-you", \{/g, replacement.trim());
        fs.writeFileSync(filePath, content);
        console.log("Updated", file);
    }
}
