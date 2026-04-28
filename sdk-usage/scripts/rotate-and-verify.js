'use strict';

const keyden = require('keyden');

// Demonstrates: set a value, immediately read it back, close the session.
// Useful as a health-check script after secret rotation.
async function main() {
  if (!keyden.exists()) {
    console.error('No vault found. Run `keyden init` first.');
    process.exit(1);
  }

  const password = process.env.KEYDEN_PASSWORD;
  if (!password) {
    console.error('Set KEYDEN_PASSWORD: KEYDEN_PASSWORD=yourpassword node scripts/rotate-and-verify.js');
    process.exit(1);
  }

  // Explicit open: derive key once, cache for 5 minutes
  await keyden.open(password);

  const testKey = 'ROTATION_TEST_KEY';
  const testValue = `rotated-at-${Date.now()}`;

  await keyden.set(testKey, testValue);
  console.log(`Set   ${testKey} = ${testValue}`);

  const readBack = await keyden.get(testKey);
  console.log(`Get   ${testKey} = ${readBack}`);

  if (readBack !== testValue) {
    console.error('ERROR: read-back value does not match written value');
    process.exit(1);
  }

  console.log('\nRound-trip verified. Cleaning up test key...');
  // Use CLI to delete: `keyden delete ROTATION_TEST_KEY -f`
  // The SDK does not expose delete; call the CLI or use this as a canary.

  keyden.close();
  console.log('Session closed.');
}

main().catch(err => {
  console.error(err.message);
  process.exit(1);
});
