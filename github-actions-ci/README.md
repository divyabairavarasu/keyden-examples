# GitHub Actions CI + Keyden

> **App type:** CI/CD · **Difficulty:** ★★  
> **See also:** [express-dotenv-migration](../express-dotenv-migration) · [nextjs-app-router](../nextjs-app-router) · [ADOPTION_GUIDE.md — Type 6](https://github.com/divyabairavarasu/keyden/blob/main/ADOPTION_GUIDE.md#type-6--serverless--deployed-vercel-netlify-lambda-flyio)

Run tests in GitHub Actions with secrets injected from a keyden vault stored as a repository secret.

## What this shows

- Storing the vault as a base64-encoded repository secret (`KEYDEN_VAULT_B64`)
- Restoring the vault in CI and running tests with `keyden run npm test`
- Keeping `KEYDEN_PASSWORD` as a separate secret for rotation independence
- The workflow file is illustrative — see below for how to use it in your project

## Two repository secrets required

| Secret | Value |
|---|---|
| `KEYDEN_PASSWORD` | Your vault password |
| `KEYDEN_VAULT_B64` | `base64 -i ~/.keyden/vault.enc` output |

## One-time CI setup

```bash
# 1. Encode your vault
base64 -i ~/.keyden/vault.enc | pbcopy    # macOS
base64 ~/.keyden/vault.enc                # Linux

# 2. Add secrets in GitHub:
#    Repository → Settings → Secrets and variables → Actions → New repository secret
#    Name: KEYDEN_VAULT_B64   Value: (paste base64 output)
#    Name: KEYDEN_PASSWORD    Value: (your vault password)
```

## Using the workflow in your project

The workflow at `.github/workflows/test.yml` is **illustrative only** — GitHub Actions only reads workflows from the repository root's `.github/workflows/`, not subdirectories of examples.

Copy it to your project:

```bash
mkdir -p .github/workflows
cp examples/github-actions-ci/.github/workflows/test.yml .github/workflows/test.yml
```

Then adapt the `run: keyden run npm test` step to your actual test command.

## Local setup

```bash
npm install
keyden init
keyden import .env.example   # or your real .env
KEYDEN_PASSWORD=yourpassword npm test  # run tests locally
# or:
keyden run npm test           # prompts for password
```

## Rotating secrets

```bash
# Update a secret value
keyden set OPENAI_API_KEY sk-new-key

# Re-encode and update KEYDEN_VAULT_B64 in GitHub
base64 -i ~/.keyden/vault.enc | pbcopy
# Paste new value into GitHub → Settings → Secrets → KEYDEN_VAULT_B64 → Update secret
```

For vault password rotation (`keyden rotate`), update **both** `KEYDEN_PASSWORD` and `KEYDEN_VAULT_B64` — `rotate` generates a new salt, making the old password permanently invalid for that vault.

## Gotchas

**Build-time vars in CI**  
If you're running `npm run build` in CI (Next.js, Vite), `KEYDEN_PASSWORD` must be available to the build step too. Add the same `env: KEYDEN_PASSWORD: ${{ secrets.KEYDEN_PASSWORD }}` block to your build step and use `keyden run npm run build`. See [ADOPTION_GUIDE Gap 4](https://github.com/divyabairavarasu/keyden/blob/main/ADOPTION_GUIDE.md#gap-4--build-time-vars-need-keyden-present-at-build-not-just-runtime).

**The workflow file does not run for the keyden repo**  
`.github/workflows/` under `examples/` is not a valid workflow location for this repo. This is intentional — it keeps the example self-contained without interfering with keyden's own CI.

**Production environments**  
Do not use keyden in production deployments. Use the platform's native secret management (Vercel dashboard, AWS SSM, etc.). Keyden's scope is local dev and CI. See [ADOPTION_GUIDE Type 6](https://github.com/divyabairavarasu/keyden/blob/main/ADOPTION_GUIDE.md#type-6--serverless--deployed-vercel-netlify-lambda-flyio).

## Next steps

- Per-framework CI build traps → [nextjs-app-router](../nextjs-app-router) · [vite-react](../vite-react)
- Full vault distribution options → [vault/README.md](./vault/README.md)
