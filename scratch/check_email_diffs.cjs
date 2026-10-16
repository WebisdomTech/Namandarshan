const { execSync } = require('child_process');
const commits = [
  'd90825d', 'e26465f', '516e784', '9e0eed6', '3c7c79c', '1fb67e6',
  '68533aa', '8094348', '1ea7207', '5e870d5', '5053346'
];

for (const c of commits) {
  try {
    const diff = execSync(`git show ${c}`, { cwd: 'c:/webisdom/namancopy/namandarshan' }).toString();
    const lines = diff.split('\n');
    let currentFile = '';
    const emailDiffs = [];
    for (const l of lines) {
      if (l.startsWith('+++ b/')) {
        currentFile = l.substring(6);
      }
      if ((l.startsWith('+') || l.startsWith('-')) && !l.startsWith('+++') && !l.startsWith('---')) {
        if (l.toLowerCase().includes('email') || l.includes('isValidEmail')) {
          emailDiffs.push(`${currentFile}: ${l}`);
        }
      }
    }
    if (emailDiffs.length > 0) {
      console.log(`Commit ${c} touched email lines:`);
      emailDiffs.forEach(d => console.log('  ' + d));
    }
  } catch (e) {
    console.error(c, e.message);
  }
}
