const fs = require('fs');

const files = [
  "src\\pages\\Blogs\\AstrologyComparisonBlog.tsx",
  "src\\pages\\Blogs\\ChardhamBlog.tsx",
  "src\\pages\\Blogs\\GokulChhadimarHoliBlog.tsx",
  "src\\pages\\Blogs\\GokulHoliBlog.tsx",
  "src\\pages\\Blogs\\GoldenTempleBlog.tsx",
  "src\\pages\\Blogs\\MathuraHurangaBlog.tsx",
  "src\\pages\\Blogs\\PhalenHoliBlog.tsx"
];

const pathsToRemove = [
  "/contact",
  "/blog/dauji-huranga-baldeo-guide",
  "/blog/phalen-gaon-fire-holi-guide",
  "/blog/chhadimar-holi-gokul-guide",
  "/blog/mysteries-of-jagannath-puri",
  "/blog/barsana-lathmar-holi-guide"
];

// Build regex to match `<Link ... to="/path" ...>content</Link>`
// Actually it's simpler to just read the file, and do a replace logic.
// React links could span multiple lines. We'll use a regex that matches <Link... to="path"...> ... </Link>

for (const file of files) {
  if (!fs.existsSync(file)) {
      console.log(`File not found: ${file}`);
      continue;
  }
  let content = fs.readFileSync(file, 'utf8');
  let originalContent = content;

  for (const p of pathsToRemove) {
    // Regex for matching the Link tag with the specific 'to' path.
    // It captures everything inside <Link ...> (1) and </Link>
    // e.g. <Link to="/contact" className="...">Text</Link> -> Text
    // This is a naive regex and might fail on nested components.
    const escapedPath = p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`<Link[^>]*to=["']${escapedPath}["'][^>]*>([\\s\\S]*?)</Link>`, 'g');
    content = content.replace(regex, '<span>$1</span>');
  }

  if (content !== originalContent) {
    fs.writeFileSync(file, content);
    console.log(`Replaced links in ${file}`);
  }
}
