# ECOCAUSAL AI

Local-first scientific assistant with text inference, optional local vision, Europe PMC literature retrieval, structured causal-analysis prompts, bearer-token API protection, and an Android camera/chat client.

## API
- `GET /health` — public health check.
- `GET /v1/providers` — provider readiness.
- `POST /v1/chat` — local-first text chat.
- `POST /v1/causal-analysis` — structured causal-inference assessment; not proof of causality.
- `GET /v1/research?q=...` — bibliographic metadata and abstracts from Europe PMC.
- `POST /v1/vision/analyze` — JPEG/PNG/WEBP image upload, max 8 MB, to local vision model.

When `ECOCAUSAL_API_TOKEN` is configured, all `/v1` routes require `Authorization: Bearer <token>`. The Windows setup script creates a private local token file.

## Models
Text: `ECOCAUSAL_LOCAL_BASE_URL=http://127.0.0.1:11434/v1`, `ECOCAUSAL_LOCAL_MODEL=qwen3:1.7b`.
Vision: install `ollama pull moondream` and set `ECOCAUSAL_VISION_MODEL=moondream`. Image analysis remains unavailable until this is configured. 8 GB RAM is constrained; avoid concurrent large models. Image uploads are local-only in this version.

Cloud fallback remains explicit per text or image request and requires backend-side credentials. Gemini uses Google's documented OpenAI-compatible endpoint; configure `ECOCAUSAL_CLOUD_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai`, `ECOCAUSAL_CLOUD_MODEL=gemini-3.6-flash`, and `ECOCAUSAL_CLOUD_API_KEY` in the backend secret manager. Cloud image analysis uses the same endpoint and requires the same explicit consent. Never commit API keys.

## Vercel deployment

GitHub Actions runs the backend unit tests and smoke-tests the deployed `/health` endpoint plus anonymous rejection on the protected `/v1/providers` route.

The `backend/index.py` entry point exposes this FastAPI application to Vercel's Python runtime. Set the Vercel API project root directory to `backend`, framework to FastAPI, and configure `ECOCAUSAL_API_TOKEN`, `ECOCAUSAL_MODEL_STRATEGY`, `ECOCAUSAL_CLOUD_BASE_URL`, `ECOCAUSAL_CLOUD_MODEL`, and `ECOCAUSAL_CLOUD_API_KEY` as server-side environment variables. The local Ollama URL is only valid for a self-hosted backend on the same trusted machine/network; it is not reachable from a Vercel serverless function. Cloud fallback remains opt-in per request.

## Windows 11
From repository root:
```powershell
Set-ExecutionPolicy -Scope Process Bypass
.\backend\scripts\setup_windows.ps1
.\backend\scripts\run_windows.ps1
```
The launcher displays the private API token each time it starts. Enter it only in your app and never share screenshots containing it.

For a physical Android phone, enter the laptop's private Wi-Fi IPv4 address (from `ipconfig`) and token in the app. Both devices must use the same trusted Wi-Fi. The emulator default is `http://10.0.2.2:8000`.

## Android APK
The Android Studio project is under `android/`. It supports backend URL/token configuration, camera capture, text chat, and image upload. GitHub Actions builds a debug APK on Android changes or manual workflow dispatch; download the APK artifact from a successful run. It is not a Play Store release.

## Scientific and privacy limits
Europe PMC results are discovery records, not an endorsement of article quality or proof that an article supports a claim. Check primary sources. Causal output is a planning aid; identification requires a valid design and data. Image interpretations are uncertain and must not be treated as diagnoses or definitive species/chemical identifications.

The development API binds to the local network for phone testing. Use trusted private Wi-Fi only. Do not port-forward or expose it publicly. HTTP on a private LAN is not suitable for sensitive images on untrusted networks. Before public deployment add HTTPS, robust user authentication, rate limits, quotas, audit controls and production secret management.
