const { execSync } = require('child_process');
try {
  const output = execSync('tsc --noEmit', { cwd: 'D:\\LifeDrop\\frontend', encoding: 'utf8', maxBuffer: 1024*1024 });
  console.log('No errors');
} catch (e) {
  console.log(e.stdout || e.stderr);
}