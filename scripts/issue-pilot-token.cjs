#!/usr/bin/env node
// Run ONLY on your own trusted computer to create a private beta invite code.
// Do not execute in GitHub Actions, paste codes into issues, or commit the output.
const {randomBytes,createHash}=require('node:crypto');
const token=randomBytes(32).toString('base64url');
const hash=createHash('sha256').update(token).digest('hex');
const name=String(process.argv[2]||'beta_01').replace(/[^a-zA-Z0-9_-]/g,'_').slice(0,40);
const max=Math.max(1,Math.min(100,Number.parseInt(process.argv[3]||'20',10)||20));
console.log('PRIVATE INVITE TOKEN (share only with beta tester):\n'+token+'\n');
console.log('Run this SQL using wrangler d1 execute --remote:');
console.log(`INSERT INTO pilot_accounts(token_hash,label,monthly_limit,active) VALUES ('${hash}','${name}',${max},1);`);
console.log('\nDo not save the raw invite token inside the repo.');
