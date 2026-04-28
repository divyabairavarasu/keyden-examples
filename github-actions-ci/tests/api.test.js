'use strict';

const { getConfig } = require('../src/api');

let passed = 0;
let failed = 0;

function assert(condition, label) {
  if (condition) {
    console.log(`  ✅ ${label}`);
    passed++;
  } else {
    console.error(`  ❌ ${label}`);
    failed++;
  }
}

console.log('Running tests...\n');

const config = getConfig();

assert(typeof config.openaiApiKey === 'string' && config.openaiApiKey.length > 0, 'OPENAI_API_KEY is set');
assert(typeof config.databaseUrl === 'string' && config.databaseUrl.length > 0, 'DATABASE_URL is set');

console.log(`\n${passed} passed, ${failed} failed`);

if (failed > 0) process.exit(1);
