# Express + Keyden: Before/After Migration

> **App type:** Pure Node.js (Type 1) · **Difficulty:** ★  
> **See also:** [nextjs-app-router](../nextjs-app-router) · [sdk-usage](../sdk-usage) · [ADOPTION_GUIDE.md — Type 1](https://github.com/divyabairavarasu/keyden/blob/main/ADOPTION_GUIDE.md#type-1--pure-nodejs-express-fastify-scripts)

A minimal Express API demonstrating the simplest keyden migration path. No framework gotchas — just swap `dotenv` for `keyden run`.

## What this shows

- How to migrate an existing Express app from `dotenv` + `.env` to keyden
- The exact one-line change (removing `require('dotenv').config()`)
- The zero-code-change path: `keyden run npm start` injects secrets automatically

## Before/After

**Before** (`before/server.js`):
```js
require('dotenv').config();   // reads .env from disk
const express = require('express');
// ...
```

**After** (`src/server.js`):
```js
// No dotenv call needed — keyden run injects secrets into process.env
const express = require('express');
// ...
```

The only change is removing `require('dotenv').config()`. Everything else stays identical.

## Prerequisites

```bash
node --version    # >= 16
npm install -g keyden
```

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Copy the placeholder env file and fill in real values
cp .env.example .env
# edit .env with your actual API keys

# 3. Create a vault (first time only)
keyden init

# 4. Import .env into the vault
keyden import .env

# 5. Delete .env — secrets now live in ~/.keyden/vault.enc
rm .env

# 6. Run the server
keyden run npm start

# 7. Verify secrets are injected
curl http://localhost:3000
# → { "status": "ok", "openaiConfigured": true, "dbConfigured": true, ... }
```

## Safe gradual migration

If you want a rollback option, rename instead of deleting:

```bash
mv .env .env.backup          # keep for rollback
keyden run npm start         # verify it works
rm .env.backup               # confident — delete now
```

## Gotchas

**`dotenv` with `override: true`**  
If your app calls `dotenv.config({ override: true })`, dotenv will overwrite keyden's injected values. Change it to `dotenv.config()` (no option) or remove the call. See [ADOPTION_GUIDE Gap 1](https://github.com/divyabairavarasu/keyden/blob/main/ADOPTION_GUIDE.md#gap-1--framework-native-env-loaders-read-from-disk-not-procesenv).

**`.env` still on disk**  
If `.env` exists when you run `keyden run`, Next.js/Vite may read it and mask the vault values. Delete or rename `.env` after importing to avoid ambiguity. See [ADOPTION_GUIDE Gap 5](https://github.com/divyabairavarasu/keyden/blob/main/ADOPTION_GUIDE.md#gap-5--env-file-still-on-disk-confuses-the-picture-during-gradual-migration).

## Next steps

- Need CI? → [github-actions-ci](../github-actions-ci)
- Using Next.js? → [nextjs-app-router](../nextjs-app-router)
- Want programmatic SDK access? → [sdk-usage](../sdk-usage)
