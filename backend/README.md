# ECOCAUSAL AI backend

## Run locally
```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

## Configure the model provider
Set these environment variables on the backend only:
- `ECOCAUSAL_LLM_BASE_URL`: OpenAI-compatible API base URL.
- `ECOCAUSAL_LLM_API_KEY`: secret API key.
- `ECOCAUSAL_LLM_MODEL`: provider model identifier.

Never place provider keys in Android code, GitHub commits, or public client bundles.

## Test
From this directory, run `pytest`.

The initial adapter is provider-neutral and requires a configured model endpoint. It does not claim offline model intelligence or scientific-source retrieval yet.
