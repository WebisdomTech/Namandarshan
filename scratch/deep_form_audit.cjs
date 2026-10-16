const fs = require('fs');
const path = require('path');

const forms = [
  'src/components/booking/AccommodationBookingModal.tsx',
  'src/components/booking/AstroBookingModal.tsx',
  'src/components/booking/BookingModal.tsx',
  'src/components/booking/PujaBookingModal.tsx',
  'src/components/booking/RequestServiceModal.tsx',
  'src/components/booking/YatraBookingModal.tsx',
  'src/components/common/CommentSection.tsx',
  'src/components/common/LeadForm.tsx',
  'src/components/kundali/BirthDetailsForm.tsx',
  'src/pages/Chadhava/components/BookingModal.tsx',
  'src/pages/Checkout/index.tsx',
  'src/pages/Consultation/Consultation.tsx',
  'src/pages/Prasadam/PrasadamDetails.tsx',
  'src/pages/Product/ProductDetails.tsx',
  'src/pages/Referral.tsx',
  'src/pages/Temples/SuggestTemple.tsx',
  'src/pages/Volunteers/VoluenteerPage.tsx'
];

for (const formRel of forms) {
  const full = path.join('c:/webisdom/namancopy/namandarshan', formRel);
  const content = fs.readFileSync(full, 'utf8');
  console.log('==============================================');
  console.log('FILE:', formRel);

  // Check HTML input tag
  const inputMatches = content.match(/<[iI]nput[^>]*email[^>]*>/g) || [];
  console.log('Inputs found:', inputMatches.length);
  inputMatches.forEach(m => {
    console.log('  INPUT:', m.replace(/\s+/g, ' '));
  });

  // Check Label
  const labelMatches = content.match(/<[lL]abel[^>]*>[\s\S]*?<\/[lL]abel>/g) || [];
  labelMatches.forEach(l => {
    if (l.toLowerCase().includes('email')) {
      console.log('  LABEL:', l.replace(/\s+/g, ' '));
    }
  });

  // Check validation in code
  const lines = content.split('\n');
  lines.forEach((l, i) => {
    if (l.includes('isValidEmail') || (l.toLowerCase().includes('email') && (l.includes('required') || l.includes('trim()') || l.includes('toast') || l.includes('if (')))) {
      console.log(`  L${i+1}: ${l.trim()}`);
    }
  });
}
