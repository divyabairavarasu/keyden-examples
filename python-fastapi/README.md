# Python FastAPI + Keyden

> **App type:** Python (Type 5) · **Difficulty:** ★  
> **See also:** [express-dotenv-migration](../express-dotenv-migration) · [ADOPTION_GUIDE.md — Type 5](https://github.com/divyabairavarasu/keyden/blob/main/ADOPTION_GUIDE.md#type-5--python-django-flask-fastapi)

A minimal FastAPI app proving that `keyden run` works across languages. No Python SDK or code changes required — keyden injects env vars before the process starts, and Python reads them with `os.environ` as usual.

## What this shows

- `keyden run uvicorn app.main:app` injects secrets into the Python process
- `os.environ.get()` reads them exactly like any other env var
- Zero Python code changes required — just replace `python-dotenv` with `keyden run`

## Before/After

**Before** (with python-dotenv):
```python
from dotenv import load_dotenv
import os

load_dotenv()   # reads .env from disk
api_key = os.environ.get("OPENAI_API_KEY")
```

**After** (with keyden):
```python
import os

# No load_dotenv() call — keyden run injects vars before the process starts
api_key = os.environ.get("OPENAI_API_KEY")
```

## Prerequisites

```bash
node --version    # >= 16 (for keyden)
python --version  # >= 3.9
npm install -g keyden
```

## Setup

```bash
# 1. Create a virtual environment
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate

# 2. Install dependencies
pip install -r requirements.txt

# 3. Copy the placeholder env file and fill in real values
cp .env.example .env
# edit .env with your actual keys

# 4. Create a vault (first time only)
keyden init

# 5. Import .env into the vault
keyden import .env

# 6. Delete .env
rm .env

# 7. Run the server
keyden run uvicorn app.main:app --reload

# 8. Verify secrets are injected
curl http://localhost:8000/health
# → { "status": "ok", "secrets": { "OPENAI_API_KEY": true, "DATABASE_URL": true }, ... }
```

## Gotchas

**`python-dotenv` with `override=True`**  
If your app calls `load_dotenv(override=True)`, it overwrites keyden's injected values. Change to `load_dotenv()` (no argument) or remove the call. See [ADOPTION_GUIDE Type 5](https://github.com/divyabairavarasu/keyden/blob/main/ADOPTION_GUIDE.md#type-5--python-django-flask-fastapi).

**No Python SDK**  
Keyden v0.1.0 has no Python SDK. For programmatic vault access from Python, use `keyden run` to inject vars, or shell out to `keyden get --quiet KEY_NAME`. The `os.environ` pattern shown here covers the vast majority of use cases.

**Django / Flask**  
Same pattern works:

```bash
keyden run python manage.py runserver   # Django
keyden run flask run                     # Flask
```

## Next steps

- CI setup → [github-actions-ci](../github-actions-ci)
- Node.js equivalent → [express-dotenv-migration](../express-dotenv-migration)
