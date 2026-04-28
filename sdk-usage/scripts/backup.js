'use strict';

const keyden = require('keyden');

async function main() {
  if (!keyden.exists()) {
    console.error('No vault found. Run `keyden init` first.');
    process.exit(1);
  }

  // The SDK auto-opens via KEYDEN_PASSWORD env var — no explicit open() call needed.
  // If KEYDEN_PASSWORD is not set, you can call keyden.open(password) explicitly.
  if (!process.env.KEYDEN_PASSWORD) {
    console.error('Set KEYDEN_PASSWORD: KEYDEN_PASSWORD=yourpassword node scripts/backup.js');
    process.exit(1);
  }

  console.log('Listing all secrets in vault...\n');

  const names = await keyden.list();   // first call: scrypt runs once (~500ms)
  console.log(`Found ${names.length} secret(s)\n`);

  for (const name of names) {
    const value = await keyden.get(name);   // subsequent calls: cached key, no scrypt
    const masked = value.length <= 4
      ? '****'
      : `${'*'.repeat(value.length - 4)}${value.slice(-4)}`;
    console.log(`  ${name.padEnd(30)} ${masked}`);
  }

  keyden.close();   // zero the in-memory key
  console.log('\nDone. In-memory key cleared.');
}

main().catch(err => {
  console.error(err.message);
  process.exit(1);
});
