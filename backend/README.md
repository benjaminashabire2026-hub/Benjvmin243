# ECOCAUSAL AI hybrid backend

## Routing strategy
ECOCAUSAL uses local-first hybrid routing:
1. Try the configured local Ollama-compatible endpoint.
2. Only send a request to the cloud provider when the client explicitly sets `allow_cloud_fallback: true`.
3. If local inference is unavailable and cloud fallback was not approved, return a clear error without sending the prompt externally.

The initial version supports text chat. Camera upload, multimodal image payloads, retrieval, and causal-analysis tools are separate implementation phases and are not yet active.

## Configure local Ollama
Install Ollama on the same machine/network as the backend and pull a model suitable for that hardware. Example:

```bash
ollama pull qwen3:8b
```

Set backend environment variables:
- `ECOCAUSAL_MODEL_STRATEGY=local_first`
- `ECOCAUSAL_LOCAL_BASE_URL=http://127.0.0.1:11434/v1`
- `ECOCAUSAL_LOCAL_MODEL=qwen3:8b`

Ollama local inference does not require an API key. See https://docs.ollama.com/api/openai-compatibility

## Optional cloud fallback
Configure these values only in the backend hosting provider's encrypted environment/secret manager:
- `ECOCAUSAL_CLOUD_BASE_URL`
- `ECOCAUSAL_CLOUD_MODEL`
- `ECOCAUSAL_CLOUD_API_KEY`

Never commit real credentials, add them to the Android app, or paste them into public issues. GitHub repository/environment secrets are an option for CI workflows, but production runtime credentials belong in the backend host's secret manager.

## API
- `GET /health`: service health.
- `GET /v1/providers`: readiness flags only; never returns secrets or endpoint URLs.
- `POST /v1/chat`: accepts `message`, optional `domain`, and `allow_cloud_fallback` (false by default).

Example request:

```json
{
  "message": "Explain the possible causes of chlorosis in a plant.",
  "domain": "botany",
  "allow_cloud_fallback": false
}
```

## Run locally
```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

## Tests
From this directory: `PYTHONPATH=. pytest -q`

## Security
- Keep credentials on the backend only.
- Cloud fallback is explicit per request; never silently upload user content.
- Do not log prompts, credentials, or image contents by default.
- Use HTTPS, authentication, request limits, and tenant isolation before public deployment.
- A health response does not prove model connectivity; verify with an authorized test request.
