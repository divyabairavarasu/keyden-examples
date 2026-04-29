# Vite + React + Keyden

> **App type:** Vite (Type 2) · **Difficulty:** ★★★  
> **See also:** [express-dotenv-migration](../express-dotenv-migration) · [nextjs-app-router](../nextjs-app-router)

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

If your vault has `VITE_API_KEY` but your server reads `API_KEY`, the value will be undefined — no error, just silence. Make sure vault key names match exactly what your code reads.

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
`VITE_*` vars are compiled into the browser bundle at `npm run build`. Run `keyden run npm run build` so vault values are baked in.

**keyden advisory message**  
`keyden run` detects `vite.config.js` and prints an advisory. This is expected — it's reminding you about the `loadEnv` footgun documented here.

**Multiple `.env` files**  
Vite loads `.env`, `.env.local`, `.env.development`, etc. Keyden `import` handles one file at a time. Import each one separately, or consolidate first.

---

## Vite + Vercel Serverless Functions

If your project uses Vercel serverless functions (an `api/` directory), you need `vercel dev` instead of `npm run dev`:

```bash
# Pure Vite (no API routes)
keyden run npm run dev

# Vite + Vercel serverless functions
keyden run vercel dev
```

**Why?** `npm run dev` only starts Vite (frontend). API routes in `api/` require `vercel dev` to run.

### vercel.json rewrite trap

SPA fallback rewrites in `vercel.json` can break Vite's dev server:

```json
// ❌ BREAKS dev mode — catches Vite's JS files
{
  "rewrites": [
    { "source": "/((?!api/).*)", "destination": "/index.html" }
  ]
}
```

This rule redirects `/src/main.jsx` and `/@vite/client` to `index.html`, causing a blank page.

**Fix:** Remove rewrites for development, or exclude Vite paths:

```json
// ✅ Option 1: No rewrites (Vite handles SPA routing in dev)
{
  "framework": "vite",
  "devCommand": "vite --port $PORT"
}

// ✅ Option 2: Exclude Vite paths from rewrite
{
  "rewrites": [
    { "source": "/((?!api/|src/|@vite/|node_modules/).*)", "destination": "/index.html" }
  ]
}
```

Vercel automatically adds SPA fallback for Vite projects in production builds, so you typically don't need the rewrite rule at all.

### Serverless function patterns

There are two approaches for API routes that need secrets:

#### Option A: Pure `keyden run` (no code changes)

```js
// api/hello.js
export default function handler(req, res) {
  // keyden run injects secrets into process.env before Vercel starts
  const apiKey = process.env.API_KEY;
  
  if (!apiKey) {
    return res.status(500).json({ error: 'Missing API key' });
  }
  
  res.json({ status: 'ok' });
}
```

**Requires:** Always run with `keyden run vercel dev`

#### Option B: SDK fallback (recommended for flexibility)

```js
// api/identify.js
import keyden from 'keyden';

export default async function handler(req, res) {
  // 1. First check process.env (works with keyden run OR production env vars)
  let apiKey = process.env.API_KEY;
  
  // 2. Fall back to SDK (works with plain vercel dev + KEYDEN_PASSWORD)
  if (!apiKey) {
    try {
      apiKey = await keyden.get('API_KEY');
    } catch {
      return res.status(500).json({ error: 'Server misconfigured — missing API key' });
    }
  }
  
  res.json({ status: 'ok', keySource: process.env.API_KEY ? 'env' : 'vault' });
}
```

**Why this pattern?**

| Scenario | process.env | SDK fallback | Result |
|----------|-------------|--------------|--------|
| `keyden run vercel dev` | ✓ has value | not called | Works |
| `vercel dev` + `KEYDEN_PASSWORD` in .env | empty | ✓ reads vault | Works |
| Production (Vercel env vars) | ✓ has value | not called | Works |

This hybrid approach lets you run `vercel dev` directly (without `keyden run`) as long as `KEYDEN_PASSWORD` is set, while still working with `keyden run` and production deployments.

**Don't forget:** Add `keyden` as a dependency:

```bash
npm install keyden
```

---

## Next steps

- CI setup → [github-actions-ci](../github-actions-ci)
- Simpler Node.js path → [express-dotenv-migration](../express-dotenv-migration)
