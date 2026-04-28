# Keyden Examples

Runnable sample projects for [keyden](https://github.com/divyabairavarasu/keyden) — an encrypted vault that replaces `.env` files.

> **New to keyden?** Start with [express-dotenv-migration](./express-dotenv-migration) — the core pattern in under 5 minutes.

## Examples

| Example | App type | Difficulty | What it shows |
|---|---|---|---|
| [express-dotenv-migration](./express-dotenv-migration) | Pure Node.js | ★ | Before/after migration from `.env` + dotenv |
| [nextjs-app-router](./nextjs-app-router) | Next.js 14 | ★★ | Build-time vs runtime vars, `NEXT_PUBLIC_*` |
| [vite-react](./vite-react) | Vite + React | ★★★ | `loadEnv` overwrite footgun and fix |
| [sdk-usage](./sdk-usage) | Node.js SDK | ★★ | `open()` once, many `get()` calls, session caching |
| [github-actions-ci](./github-actions-ci) | CI/CD | ★★ | `KEYDEN_PASSWORD` secret pattern in GitHub Actions |
| [python-fastapi](./python-fastapi) | Python | ★ | Cross-language: `keyden run uvicorn` |

## Prerequisites

```bash
npm install -g keyden     # global install
# or run without installing:
npx keyden <command>

keyden init               # creates ~/.keyden/vault.enc on first use
```

## How examples work

Each example follows the same pattern:

```bash
cd <example-name>
cp .env.example .env      # fill in real values
keyden init               # first time only
keyden import .env        # migrate secrets into vault
rm .env                   # delete plaintext — vault is the source of truth now
keyden run <start-cmd>    # run app with secrets injected
```

## Security

No real secret values appear anywhere in this repo. All `.env.example` files contain placeholders like `sk-replace-me`. Each example's `.gitignore` blocks `.env`, `.env.local`, and `*.enc` from being committed.

## Cross-references

- [keyden — main repo](https://github.com/divyabairavarasu/keyden)
- [ADOPTION_GUIDE.md](https://github.com/divyabairavarasu/keyden/blob/main/ADOPTION_GUIDE.md) — per-framework migration playbook (these examples are its runnable companion)
- [Issues / discussions](https://github.com/divyabairavarasu/keyden/issues) — file in the main repo

## Contributing

PRs welcome. New examples should include a `README.md`, `.env.example`, `.gitignore`, and minimal runnable source.

## License

Elastic License 2.0 — see [LICENSE](./LICENSE).
