const { execSync } = require('child_process');

const formFiles = [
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
    'src/pages/Volunteers/VoluenteerPage.tsx',
    'src/pages/DevoteeWall/components/UploadShortModal.tsx',
    'src/pages/Login/index.tsx',
    'src/pages/Login/ResetPassword.tsx',
    'src/utils/validation.ts'
];

console.log('=== Checking Git Log for Form Files Since d2b46fd ===');

for (const file of formFiles) {
    try {
        const log = execSync(`git log d2b46fd..HEAD --oneline -- "${file}"`, { cwd: 'c:/webisdom/namancopy/namandarshan', encoding: 'utf8' }).trim();
        if (log) {
            console.log(`\n--- ${file} ---`);
            console.log(log);
        }
    } catch (e) {
        console.error(`Error on ${file}:`, e.message);
    }
}
