# Keyden SDK Usage

> **App type:** Node.js SDK · **Difficulty:** ★★  
> **See also:** [express-dotenv-migration](../express-dotenv-migration) · [github-actions-ci](../github-actions-ci) · [keyden SDK docs](https://github.com/divyabairavarasu/keyden#quick-start)

Programmatic vault access using the keyden Node.js SDK. Shows how `open()` once caches the derived key so subsequent `get()` calls skip the expensive scrypt step.

## What this shows

- `keyden.list()` + `keyden.get()` with session caching (scrypt runs only on the first call)
- Auto-open via `KEYDEN_PASSWORD` env var (no explicit `open()` call needed)
- Explicit `open()` / `close()` for tight control
- Set + get round-trip with `keyden.set()`

## SDK API

```js
const keyden = require('keyden');

keyden.exists()                    // sync: true if vault file exists
await keyden.open(password)        // derive key, cache for 5 min
await keyden.get(name)             // get secret value (string)
await keyden.set(name, value)      // set secret value
await keyden.list()                // returns string[] of key names
keyden.close()                     // zero in-memory key
```

**Keys are flat strings** — `keyden.get('API_KEY')`, not `keyden.get('service', 'key')`.  
Keys must match `[A-Z0-9_]+` (uppercased automatically on `set`).

## Session caching

```
First call  → scrypt runs (~500ms), key cached in memory for 5 minutes
Later calls → cached key used, no scrypt (~1ms each)
close()     → key zeroed immediately
```

Session is **per-process**. Each new Node process re-derives via scrypt unless `KEYDEN_PASSWORD` is set in the environment (in which case `resolveSession` runs scrypt on first access).

## Prerequisites

```bash
node --version    # >= 16
npm install -g keyden
keyden init       # create vault if you haven't already
keyden set OPENAI_API_KEY sk-your-key
keyden set DATABASE_URL postgres://localhost:5432/dev
```

## Running the examples

```bash
npm install

# List all vault secrets (masked)
KEYDEN_PASSWORD=yourpassword npm run backup

# Set + read-back round-trip (health check after rotation)
KEYDEN_PASSWORD=yourpassword npm run rotate-verify
```

## Gotchas

**No `delete` in the SDK**  
The SDK exposes `get`, `set`, `list`, `open`, `close`, `exists`. To delete a key, use the CLI: `keyden delete KEY_NAME -f`.

**Children don't inherit the session**  
If your script spawns child Node processes, they start fresh sessions. Pass `KEYDEN_PASSWORD` in the child's `env` option, or use `keyden.run()` equivalent (i.e., `keyden run node child.js`) to let keyden inject vars instead of using the SDK directly.

**Don't log secret values**  
The `backup.js` script masks values for illustration. In real scripts, never `console.log` raw secret values — they may appear in CI logs, process lists, or crash reporters.

## Next steps

- CI usage → [github-actions-ci](../github-actions-ci)
- Zero-code path (no SDK needed) → [express-dotenv-migration](../express-dotenv-migration)
