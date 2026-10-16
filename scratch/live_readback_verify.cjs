require('c:/webisdom/namancopy/Namandarshan-Backend/node_modules/dotenv').config({ path: 'c:/webisdom/namancopy/Namandarshan-Backend/.env' });
const mongoose = require('c:/webisdom/namancopy/Namandarshan-Backend/node_modules/mongoose');
const Arti = require('c:/webisdom/namancopy/Namandarshan-Backend/api/models/Arti');

async function liveVerify() {
  await mongoose.connect(process.env.MONGODB_URI);
  const count = await Arti.countDocuments();
  console.log('Production aartis Total Count:', count);
  const records = await Arti.find({}, 'slug title.english title.hindi type deity.english sections faqs').lean();
  console.log('Records retrieved from Atlas:');
  records.forEach((r, i) => {
    console.log(`  ${String(i+1).padStart(2, ' ')}. [${r.type}] ${r.slug} | ${r.title.english} (${r.title.hindi}) | Sections: ${r.sections?.length || 0} | FAQs: ${r.faqs?.length || 0}`);
  });
  await mongoose.disconnect();
}
liveVerify().catch(e => console.error(e.message));
