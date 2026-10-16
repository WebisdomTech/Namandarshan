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
  console.log('=== ' + formRel + ' ===');
  
  // Find lines with email
  const lines = content.split('\n');
  lines.forEach((line, idx) => {
    if (line.toLowerCase().includes('email') && (line.includes('Input') || line.includes('input') || line.includes('required') || line.includes('Label') || line.includes('isValid') || line.includes('toast') || line.includes('error'))) {
      console.log(`  Line ${idx + 1}: ${line.trim()}`);
    }
  });
}
