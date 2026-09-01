const fs = require('fs');
const file = 'ssr/data/staticBlogContents.json';
const data = JSON.parse(fs.readFileSync(file, 'utf8'));

data['Everything-You-Should-Know-About-the-12-Jyotirlingas-of-Lord-Shiva-and-Their-Spiritual-Significance'] = {
  "slug": "Everything-You-Should-Know-About-the-12-Jyotirlingas-of-Lord-Shiva-and-Their-Spiritual-Significance",
  "title": "Everything You Should Know About the 12 Jyotirlingas of Lord Shiva",
  "seoTitle": "12 Jyotirlingas of Lord Shiva - Complete Guide",
  "seoDescription": "Discover the spiritual significance, legends, and stories behind the 12 Jyotirlingas of Lord Shiva across India.",
  "content": "<main class=\"pt-36 md:pt-48 lg:pt-52 pb-16\"> <div class=\"container mx-auto px-4\"> <div class=\"grid grid-cols-1 lg:grid-cols-12 gap-8\"> <aside class=\"lg:col-span-3\"> <div class=\"bg-white rounded-xl shadow-sm p-6 sticky top-40 border border-stone-100\"> <h3 class=\"font-bold text-lg mb-4 text-stone-900 border-b pb-3\"> Table of Contents </h3> <nav class=\"space-y-2\"> <button class=\"w-full text-left px-3 py-2 text-sm text-stone-700 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition-colors flex items-center gap-2\" > </button> </nav></div></aside></div></div></main>"
};

fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf8');
console.log('Restored Jyotirlingas blog');
