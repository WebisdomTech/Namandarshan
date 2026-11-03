import { renderBlogDetail } from '../ssr/renderers/blogDetail';
import { renderDocument } from '../ssr/shell';

const slug = process.argv[2] || 'diwali-2026-date-significance-traditions-complete-guide-region-wise';
const urlPath = `/blog/${slug}`;
const canonical = `https://namandarshan.com${urlPath}`;

async function main() {
  console.log(`\n🔍 Fetching and building schema for: ${canonical}\n`);
  const result = await renderBlogDetail(urlPath, '', canonical);

  if (!result || 'status' in result) {
    console.error('❌ Could not render blog detail:', result);
    process.exit(1);
  }

  const html = renderDocument(result);
  const match = html.match(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/);

  if (!match) {
    console.error('❌ No application/ld+json script found in rendered HTML.');
    process.exit(1);
  }

  const json = JSON.parse(match[1]);
  console.log('✅ Generated Schema Nodes Summary:');
  json['@graph']?.forEach((node: any, idx: number) => {
    console.log(`  [${idx + 1}] @type: "${node['@type']}" | @id: "${node['@id'] || 'none'}"`);
  });

  console.log('\n📄 Full JSON-LD Output (You can copy this into https://validator.schema.org):\n');
  console.log(JSON.stringify(json, null, 2));
}

main().catch(console.error);

