# Next.js App Router + Keyden

> **App type:** Next.js 14 (Type 3) · **Difficulty:** ★★  
> **See also:** [vite-react](../vite-react) · [github-actions-ci](../github-actions-ci) · [ADOPTION_GUIDE.md — Type 3](https://github.com/divyabairavarasu/keyden/blob/main/ADOPTION_GUIDE.md#type-3--nextjs)

A Next.js 14 App Router project demonstrating how keyden handles the two kinds of env vars: server-only secrets and `NEXT_PUBLIC_*` vars baked into the browser bundle.

## What this shows

- Server Components reading `DATABASE_URL` and `OPENAI_API_KEY` from `process.env`
- Client Component reading `NEXT_PUBLIC_APP_NAME` (baked at build time)
- `/api/health` route showing which vars are present without leaking values
- The **build-time trap**: `NEXT_PUBLIC_*` must be available at `npm run build`, not just `npm start`

## Key concept: build time vs runtime

```
keyden run npm run dev    ✅  dev server: all vars injected, NEXT_PUBLIC_* resolved live
keyden run npm run build  ✅  build: NEXT_PUBLIC_* baked into JS bundle from vault
keyden run npm start      ⚠️  start pre-built app: server vars injected, but NEXT_PUBLIC_*
                              are already compiled in from the build step — vault not re-read
```

In production deploys (Vercel, Fly.io, etc.) keyden is NOT used — use the platform's native env var management.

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

# 5. Delete .env — secrets now live in ~/.keyden/vault.enc
rm .env

# 6. Start the dev server
keyden run npm run dev

# 7. Open http://localhost:3000 — verify secrets are shown as ✅ set
# 8. Check http://localhost:3000/api/health for a JSON summary
```

## Building for production (local)

```bash
# Build must have access to NEXT_PUBLIC_* from the vault
keyden run npm run build

# After build, start can be run with or without keyden
# (server-side secrets still need keyden at runtime)
keyden run npm start
```

## Gotchas

**`NEXT_PUBLIC_*` baked at build time**  
These vars are compiled into the JavaScript bundle by `npm run build`. Running `keyden run npm start` on an already-built app will NOT retroactively inject updated `NEXT_PUBLIC_*` values — they were fixed at build time. Always run `keyden run npm run build` to pick up changes. See [ADOPTION_GUIDE Gap 4](https://github.com/divyabairavarasu/keyden/blob/main/ADOPTION_GUIDE.md#gap-4--build-time-vars-need-keyden-present-at-build-not-just-runtime).

**keyden advisory message**  
When you run `keyden run npm run dev`, keyden detects `next.config.js` and prints an advisory about Next.js's own `.env` loader. This is informational — if you've deleted `.env`, there's nothing for Next.js to read from disk and keyden's injection takes effect.

**`.env` still on disk**  
Next.js reads `.env` automatically. If `.env` still exists after importing to keyden, Next.js may silently use it instead of the vault values. Delete `.env` after migration to avoid confusion. See [ADOPTION_GUIDE Gap 5](https://github.com/divyabairavarasu/keyden/blob/main/ADOPTION_GUIDE.md#gap-5--env-file-still-on-disk-confuses-the-picture-during-gradual-migration).

**Production deploys**  
Do not use `keyden run` in production deployments. Use Vercel / AWS SSM / platform env var dashboards for production secrets. Keyden solves local dev and CI — not deployed runtime. See [ADOPTION_GUIDE Type 6](https://github.com/divyabairavarasu/keyden/blob/main/ADOPTION_GUIDE.md#type-6--serverless--deployed-vercel-netlify-lambda-flyio).

## Next steps

- CI setup → [github-actions-ci](../github-actions-ci)
- Vite-specific gotchas → [vite-react](../vite-react)
