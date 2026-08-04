const fs = require('fs');

const files = [
  "src\\pages\\Blogs\\AstrologyComparisonBlog.tsx",
  "src\\pages\\Blogs\\ChardhamBlog.tsx",
  "src\\pages\\Blogs\\GoldenTempleBlog.tsx",
  "src\\pages\\Blogs\\MathuraHurangaBlog.tsx",
  "src\\pages\\Blogs\\PhalenHoliBlog.tsx"
];

const pathsToRemove = [
  "/blog/dauji-huranga-baldeo-guide",
  "/blog/phalen-gaon-fire-holi-guide",
  "/blog/chhadimar-holi-gokul-guide",
  "/blog/mysteries-of-jagannath-puri",
  "/blog/barsana-lathmar-holi-guide"
];

for (const file of files) {
  if (!fs.existsSync(file)) continue;
  let content = fs.readFileSync(file, 'utf8');
  let originalContent = content;

  for (const p of pathsToRemove) {
    const escapedPath = p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`link:\\s*["']${escapedPath}["']`, 'g');
    content = content.replace(regex, 'link: "#"');
  }

  if (content !== originalContent) {
    fs.writeFileSync(file, content);
    console.log(`Replaced recentPosts links in ${file}`);
  }
}
