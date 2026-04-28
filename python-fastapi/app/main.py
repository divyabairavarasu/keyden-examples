import os

from fastapi import FastAPI

app = FastAPI(title="Keyden FastAPI Example")


@app.get("/health")
def health():
    """Shows which secrets are present without leaking their values."""
    return {
        "status": "ok",
        "secrets": {
            "OPENAI_API_KEY": bool(os.environ.get("OPENAI_API_KEY")),
            "DATABASE_URL": bool(os.environ.get("DATABASE_URL")),
        },
        "env": os.environ.get("APP_ENV", "not set"),
    }


@app.get("/")
def index():
    return {
        "message": "Keyden FastAPI example running",
        "docs": "/docs",
        "health": "/health",
    }
