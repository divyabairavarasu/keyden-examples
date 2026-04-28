# Vault distribution for CI

The keyden vault (`~/.keyden/vault.enc`) is an encrypted binary file. To use it in GitHub Actions, store it as a base64-encoded repository secret.

## One-time setup

```bash
# 1. Encode the vault
base64 -i ~/.keyden/vault.enc | pbcopy      # macOS — copies to clipboard
# or
base64 ~/.keyden/vault.enc                  # Linux — prints to stdout

# 2. Add two repository secrets in GitHub:
#    Settings → Secrets and variables → Actions → New repository secret
#
#    KEYDEN_PASSWORD  = your vault password
#    KEYDEN_VAULT_B64 = the base64 string from step 1
```

## When secrets rotate

```bash
# Update a secret locally
keyden set OPENAI_API_KEY sk-new-key

# Re-encode and update KEYDEN_VAULT_B64 in GitHub
base64 -i ~/.keyden/vault.enc | pbcopy
# Paste into Settings → Secrets → KEYDEN_VAULT_B64 → Update secret
```

## When the vault password changes

```bash
# Rotate the password
keyden rotate

# Then update BOTH secrets in GitHub:
# 1. KEYDEN_PASSWORD → new password
# 2. KEYDEN_VAULT_B64 → re-encode vault (rotate generates a new salt)
```

## Alternatives to base64 secrets

- **S3 / GCS bucket** — store vault.enc as an object, restore with `aws s3 cp` in CI
- **Keyden Pro/Teams** — cloud vault sync (no manual encoding needed)
- **Platform secrets** — for production deployments, use the platform's native secret management (Vercel, AWS SSM, etc.) instead of keyden
