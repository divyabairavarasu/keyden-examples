# Vite + React + Keyden

> **App type:** Vite (Type 2) · **Difficulty:** ★★★  
> **See also:** [express-dotenv-migration](../express-dotenv-migration) · [nextjs-app-router](../nextjs-app-router) · [ADOPTION_GUIDE.md — Type 2](https://github.com/divyabairavarasu/keyden/blob/main/ADOPTION_GUIDE.md#type-2--vite-apps-react-vue-svelte)

A Vite + React app demonstrating the most common keyden footgun: `loadEnv` in `vite.config.js` silently overwriting keyden's injected secrets when `.env` is deleted.

## What this shows

- `VITE_*` client vars working correctly via `import.meta.env`
- Server-side `API_KEY` (no prefix) used in `vite.config.js`
- **The bug** (`vite.config.broken.js`): unconditional `process.env.X = env.X` destroys vault values
- **The fix** (`vite.config.js`): `process.env.X = env.X || process.env.X` preserves them

## The core issue

Vite's `loadEnv()` reads `.env` files directly from disk — it does NOT read `process.env`. When you delete `.env` after importing to keyden, `loadEnv` returns `undefined` for those keys. If your config then writes that back:

```js
// BUG — see vite.config.broken.js
process.env.API_KEY = env.API_KEY;   // env.API_KEY is undefined → erases vault value
```

The fix is a one-character addition:

```js
// FIX — see vite.config.js
process.env.API_KEY = env.API_KEY || process.env.API_KEY;  // keeps vault value
```

`VITE_*` client vars do NOT have this problem — Vite picks them up from `process.env` directly and injects them into `import.meta.env`. Only server-side vars that you manually assign in `vite.config.js` are affected.

## Variable naming

| Where used | Key name in vault | Accessible via |
|---|---|---|
| Browser (client) | `VITE_APP_TITLE` | `import.meta.env.VITE_APP_TITLE` |
| Server / vite.config | `API_KEY` | `process.env.API_KEY` |

If your vault has `VITE_API_KEY` but your server reads `API_KEY`, the value will be undefined — no error, just silence. See [ADOPTION_GUIDE Gap 2](https://github.com/divyabairavarasu/keyden/blob/main/ADOPTION_GUIDE.md#gap-2--variable-name-mismatch-between-env-and-app-code).

## Prerequisites

```bash
node --version    # >= 18
npm install -g keyden
```

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Copy the placeholder env file and fill in real values
cp .env.example .env
# edit .env with your actual keys

# 3. Create a vault (first time only)
keyden init

# 4. Import .env into the vault
keyden import .env

# 5. Delete .env (this is where the bug surfaces if vite.config.js is wrong)
rm .env

# 6. Start the dev server — VITE_* vars appear in the browser
keyden run npm run dev

# 7. Open http://localhost:5173 — VITE_APP_TITLE and VITE_API_BASE should show values
```

## Seeing the bug vs the fix

```bash
# Test with the broken config to see the bug:
cp vite.config.broken.js vite.config.js
keyden run npm run dev
# API_KEY will be undefined in the vite process

# Restore the fix:
git checkout vite.config.js
keyden run npm run dev
# API_KEY is now correctly injected from the vault
```

## Gotchas

**Build-time baking**  
`VITE_*` vars are compiled into the browser bundle at `npm run build`. Run `keyden run npm run build` so vault values are baked in. See [ADOPTION_GUIDE Gap 4](https://github.com/divyabairavarasu/keyden/blob/main/ADOPTION_GUIDE.md#gap-4--build-time-vars-need-keyden-present-at-build-not-just-runtime).

**keyden advisory message**  
`keyden run` detects `vite.config.js` and prints an advisory. This is expected — it's reminding you about the `loadEnv` footgun documented here.

**Multiple `.env` files**  
Vite loads `.env`, `.env.local`, `.env.development`, etc. Keyden `import` handles one file at a time. Import each one separately, or consolidate first. See [ADOPTION_GUIDE Gap 3](https://github.com/divyabairavarasu/keyden/blob/main/ADOPTION_GUIDE.md#gap-3--multiple-env-files-per-environment).

## Next steps

- CI setup → [github-actions-ci](../github-actions-ci)
- Simpler Node.js path → [express-dotenv-migration](../express-dotenv-migration)
