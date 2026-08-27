const fs = require('fs');
const path = require('path');

const filesToUpdate = [
  "src/components/booking/BookingModal.tsx",
  "src/components/booking/PujaBookingModal.tsx",
  "src/components/booking/YatraBookingModal.tsx",
  "src/components/booking/AstroBookingModal.tsx",
  "src/components/booking/RequestServiceModal.tsx",
  "src/components/booking/AccommodationBookingModal.tsx",
  "src/pages/Chadhava/components/BookingModal.tsx",
  "src/pages/Prasadam/PrasadamDetails.tsx"
];

for (const relPath of filesToUpdate) {
  const fullPath = path.join("d:/Webisdom/Namandarshan/namandarshan", relPath);
  if (!fs.existsSync(fullPath)) continue;
  
  let content = fs.readFileSync(fullPath, 'utf-8');
  
  // Add import if not present
  if (!content.includes('getUtmParams')) {
    content = content.replace(/(import.*from.*["'].*["'];?)/, `$1\nimport { getUtmParams } from "@/utils/utm";`);
  }
  
  // Update payload. The payloads usually have `referredBy: ...` or `source: ...`
  // We can look for `source: ` and inject `...getUtmParams(),` before it
  // Or look for `bookingData = {` and inject it inside.
  
  // Actually, not all might be named bookingData, let's replace `referredBy: localStorage.getItem("naman_referral_code") || undefined,`
  // with `...getUtmParams(),\n            referredBy: localStorage.getItem("naman_referral_code") || undefined,`
  if (content.includes('referredBy: localStorage.getItem("naman_referral_code") || undefined,')) {
      if (!content.includes('...getUtmParams()')) {
          content = content.replace('referredBy: localStorage.getItem("naman_referral_code") || undefined,', '...getUtmParams(),\n            referredBy: localStorage.getItem("naman_referral_code") || undefined,');
      }
  } else if (content.includes('const bookingData = {')) {
      if (!content.includes('...getUtmParams()')) {
          content = content.replace('const bookingData = {', 'const bookingData = {\n            ...getUtmParams(),');
      }
  }

  fs.writeFileSync(fullPath, content, 'utf-8');
  console.log("Updated", relPath);
}
