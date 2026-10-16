const fs = require('fs');
const path = require('path');

const forms = [
  'src/components/booking/AccommodationBookingModal.tsx',
  'src/components/booking/AstroBookingModal.tsx',
  'src/components/booking/BookingModal.tsx',
  'src/components/booking/PujaBookingModal.tsx',
  'src/components/booking/RequestServiceModal.tsx',
  'src/components/booking/YatraBookingModal.tsx',
  'src/pages/Chadhava/components/BookingModal.tsx',
  'src/pages/Checkout/index.tsx',
  'src/pages/Consultation/Consultation.tsx',
  'src/pages/Prasadam/PrasadamDetails.tsx',
  'src/pages/Product/ProductDetails.tsx',
  'src/pages/Temples/SuggestTemple.tsx',
  'src/pages/Volunteers/VoluenteerPage.tsx',
  'src/components/common/LeadForm.tsx',
  'src/components/common/CommentSection.tsx',
  'src/pages/Referral.tsx',
  'src/components/kundali/BirthDetailsForm.tsx'
];

for (const f of forms) {
  const full = path.join('c:/webisdom/namancopy/namandarshan', f);
  const content = fs.readFileSync(full, 'utf8');
  console.log('====================================================');
  console.log('FILE:', f);
  
  // Find fetch calls or endpoint targets
  const fetchMatches = content.match(/fetch\([^)]+\)/g) || [];
  fetchMatches.forEach(m => console.log('  FETCH:', m.substring(0, 100)));

  // Find userDetails or email construction in payload
  const lines = content.split('\n');
  lines.forEach((l, idx) => {
    if (l.includes('email:') || l.includes('email :') || l.includes('userEmail') || l.includes('userDetails')) {
      console.log(`  L${idx+1}: ${l.trim()}`);
    }
  });
}
