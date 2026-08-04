const fs = require('fs');
const transcriptPath = 'C:/Users/roya6/.gemini/antigravity-ide/brain/d76cd718-a3c7-459a-a067-b083eda7080d/.system_generated/logs/transcript_full.jsonl';
if (!fs.existsSync(transcriptPath)) {
  console.log("No transcript found.");
  process.exit(1);
}

const lines = fs.readFileSync(transcriptPath, 'utf8').split('\n').filter(Boolean);
let lastHugeInput = null;

for (let i = lines.length - 1; i >= 0; i--) {
  const step = JSON.parse(lines[i]);
  if (step.type === 'USER_INPUT' && step.content && step.content.length > 50000) {
    lastHugeInput = step.content;
    break;
  }
}

if (lastHugeInput) {
  console.log(`Found huge input of length: ${lastHugeInput.length}`);
  fs.writeFileSync('tmp/seo_tasks_full.tsv', lastHugeInput);
  console.log('Saved to tmp/seo_tasks_full.tsv');
} else {
  console.log("No huge input found.");
}
