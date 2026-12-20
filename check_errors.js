const { execSync } = require('child_process');
try {
  const output = execSync('npx tsc --noEmit 2>&1', { cwd: 'D:\\LifeDrop\\frontend', encoding: 'utf8' });
  console.log('No TypeScript errors!');
} catch (e) {
  const errors = e.stdout || e.stderr || String(e);
  // Filter for errors in donation-requests files
  const lines = errors.split('\n');
  const donationRequestsErrors = lines.filter(line => 
    line.includes('donation-requests') && 
    !line.includes('node_modules') &&
    !line.includes('(donor)') &&
    !line.includes('(admin)')
  );
  console.log('=== TypeScript Errors (filtered for donation-requests) ===');
  donationRequestsErrors.forEach(line => console.log(line));
  if (donationRequestsErrors.length === 0) {
    console.log('No errors in donation-requests files!');
  }
}