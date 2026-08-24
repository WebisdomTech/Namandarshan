const fs = require('fs');

const tsx = fs.readFileSync('src/pages/Blogs/KrishnaJanmashtami2026Blog.tsx', 'utf8');

const startIndex = tsx.indexOf('<section id="introduction">');
const endIndex = tsx.indexOf('</article>');

let content = tsx.substring(startIndex, endIndex);

content = content.replace(/className=/g, 'class=');
content = content.replace(/<Link to="([^"]+)"([^>]*)>([\s\S]*?)<\/Link>/g, '<a href="$1"$2>$3</a>');
content = content.replace(/<[A-Z][a-zA-Z0-9]*[^>]*\/>/g, '');

const json = JSON.parse(fs.readFileSync('ssr/data/staticBlogContents.json', 'utf8'));

// The tableOfContents is manually written because dynamic map is skipped
const tableOfContents = `
<aside class="lg:col-span-3">
    <div class="bg-white rounded-xl shadow-sm p-6 sticky top-40 md:top-48 lg:top-52 border border-slate-100">
        <h3 class="font-bold text-lg mb-4 text-slate-900 border-b pb-3 text-center">Table of Contents</h3>
        <nav class="space-y-2">
            <a href="#introduction" class="w-full text-left px-3 py-2 text-sm text-slate-700 hover:text-primary hover:bg-amber-50 rounded-lg transition-colors flex items-center gap-2">Introduction</a>
            <a href="#significance-number-eight" class="w-full text-left px-3 py-2 text-sm text-slate-700 hover:text-primary hover:bg-amber-50 rounded-lg transition-colors flex items-center gap-2">Significance of Number Eight</a>
            <a href="#dates-muhurat" class="w-full text-left px-3 py-2 text-sm text-slate-700 hover:text-primary hover:bg-amber-50 rounded-lg transition-colors flex items-center gap-2">2026 Date & Muhurat Timings</a>
            <a href="#why-celebrate" class="w-full text-left px-3 py-2 text-sm text-slate-700 hover:text-primary hover:bg-amber-50 rounded-lg transition-colors flex items-center gap-2">Why Do We Celebrate?</a>
            <a href="#masik-janmashtami" class="w-full text-left px-3 py-2 text-sm text-slate-700 hover:text-primary hover:bg-amber-50 rounded-lg transition-colors flex items-center gap-2">Masik Krishna Janmashtami</a>
            <a href="#puja-vidhi" class="w-full text-left px-3 py-2 text-sm text-slate-700 hover:text-primary hover:bg-amber-50 rounded-lg transition-colors flex items-center gap-2">Puja Vidhi at Home</a>
            <a href="#fasting-rules" class="w-full text-left px-3 py-2 text-sm text-slate-700 hover:text-primary hover:bg-amber-50 rounded-lg transition-colors flex items-center gap-2">Fasting Rules (Vrat Vidhi)</a>
            <a href="#important-mantras" class="w-full text-left px-3 py-2 text-sm text-slate-700 hover:text-primary hover:bg-amber-50 rounded-lg transition-colors flex items-center gap-2">Important Krishna Mantras</a>
            <a href="#birth-story" class="w-full text-left px-3 py-2 text-sm text-slate-700 hover:text-primary hover:bg-amber-50 rounded-lg transition-colors flex items-center gap-2">The Story of Krishna's Birth</a>
            <a href="#dahi-handi" class="w-full text-left px-3 py-2 text-sm text-slate-700 hover:text-primary hover:bg-amber-50 rounded-lg transition-colors flex items-center gap-2">Dahi Handi - Festival of Joy</a>
            <a href="#handi-decoration" class="w-full text-left px-3 py-2 text-sm text-slate-700 hover:text-primary hover:bg-amber-50 rounded-lg transition-colors flex items-center gap-2">How to Decorate a Dahi Handi</a>
            <a href="#maharashtra-fame" class="w-full text-left px-3 py-2 text-sm text-slate-700 hover:text-primary hover:bg-amber-50 rounded-lg transition-colors flex items-center gap-2">Dahi Handi in Maharashtra</a>
            <a href="#faqs" class="w-full text-left px-3 py-2 text-sm text-slate-700 hover:text-primary hover:bg-amber-50 rounded-lg transition-colors flex items-center gap-2">Frequently Asked Questions</a>
        </nav>
    </div>
</aside>
`;

// Just stringify the FAQs to avoid JSX parsing issues
const faqs = `
<div class="space-y-6">
    <div class="border-b border-slate-100 pb-4"><h3 class="font-bold text-slate-800 mb-2">When is Krishna Janmashtami in 2026?</h3><p class="text-sm text-slate-600 leading-relaxed">Krishna Janmashtami 2026 will be celebrated on Friday, 4 September 2026.</p></div>
    <div class="border-b border-slate-100 pb-4"><h3 class="font-bold text-slate-800 mb-2">What is Nishita Puja?</h3><p class="text-sm text-slate-600 leading-relaxed">It is the midnight worship time (12:14 AM – 01:01 AM on 5 Sep) when Krishna is believed to have been born.</p></div>
    <div class="border-b border-slate-100 pb-4"><h3 class="font-bold text-slate-800 mb-2">Why is Dahi Handi celebrated?</h3><p class="text-sm text-slate-600 leading-relaxed">It recreates Krishna's playful childhood pastime of 'Makhan Chor' where he stole butter from hanging pots.</p></div>
    <div class="border-b border-slate-100 pb-4"><h3 class="font-bold text-slate-800 mb-2">What foods are offered to Krishna?</h3><p class="text-sm text-slate-600 leading-relaxed">Butter (Makhan), milk sweets, Panjiri, and Panchamrit are the main offerings.</p></div>
</div>
`;

content = content.replace(/<div class="space-y-6">[\s\S]*?<\/div>\s*<\/section>/, faqs + '</section>');

// Replace the old content with the new content + Table of Contents
const newContent = `<main class="pt-36 md:pt-48 lg:pt-52 pb-12"> <div class="container mx-auto px-4"> <div class="grid grid-cols-1 lg:grid-cols-12 gap-8"> ${tableOfContents} <article class="lg:col-span-6"> ${content} </article> </div></div></main>`;

if (json['krishna-janmashtami-2026-date-puja-rituals']) {
    json['krishna-janmashtami-2026-date-puja-rituals'].content = newContent;
    fs.writeFileSync('ssr/data/staticBlogContents.json', JSON.stringify(json, null, 2), 'utf8');
    console.log('Successfully updated staticBlogContents.json');
} else {
    console.log('Key krishna-janmashtami-2026-date-puja-rituals not found');
}
