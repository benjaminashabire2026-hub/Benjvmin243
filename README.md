# BENJVMIN243 TECH

A project portfolio and development workspace for BENJVMIN243 TECH.

## Featured project: ECOCAUSAL AI

ECOCAUSAL AI is a hybrid scientific-intelligence platform for botany, biochemistry, ecology and environmental research.

Principles:
- Evidence before confidence.
- Correlation is not causation.
- User consent before camera or cloud processing.
- No secrets or API keys in client code or source control.
- No claims of a tested APK until a real build has passed.
- No paid infrastructure without explicit approval.

## Administrator dashboard preview\n\n- Dashboard route: https://ecocausal-research-intelligence.vercel.app/admin.html (after the branch is deployed).\n- Includes navigation and requirement coverage for overview, users/roles, projects/deployments, academics, community, marketplace/payments, AI Builder, research, security/audit, approvals and settings.\n- This is currently an interface preview only. Authentication, Supabase data, server-side role enforcement and live administrative actions are not yet connected. Do not treat it as a production admin console.\n\n## Deployed research MVP

- Web app: https://ecocausal-research-intelligence.vercel.app
- Web project: `ecocausal-research-intelligence`
- API project: `ecocausal-ai-intelligence-api`
- Backend URL: https://ecocausal-ai-intelligence-api.vercel.app
- Source: `feature/ecocausal-research-mvp`

### Implemented

- Spectrophotometric calibration, concentration calculations and replicate statistics.
- Calibration plots, CSV exports, quality-control flags and experiment backup/restore.
- Europe PMC literature retrieval.
- Protected FastAPI backend with bearer-token authentication.
- Local-first Ollama model routing and consent-gated Gemini fallback.
- Camera image upload with local-first vision and consent-gated Gemini vision.
- GitHub Actions backend tests and web build checks.

### Remaining launch gates

- Gemini API key: the backend endpoint/model are configured, but the owner must add `ECOCAUSAL_CLOUD_API_KEY` as a sensitive environment variable in the Vercel API project before hosted AI generation can run.
- Local Ollama inference runs only when the backend is self-hosted on a machine/network that can reach Ollama. A Vercel serverless function cannot access the owner's laptop at `127.0.0.1`.
- The web project still has Vercel Authentication protection enabled. An attempt to disable it was rejected with HTTP 403; a Vercel project administrator must change the setting before unrestricted public access.
- Supabase account sync, institution workspaces, subscription billing and payment processing are not yet implemented. The existing Supabase project database connection timed out during inspection, so no schema changes were applied.
- Android camera/chat code exists in the repository, but a new signed release APK has not been built and verified in this deployment step.

See:
- [Intelligence architecture](docs/ECOCAUSAL_INTELLIGENCE_ARCHITECTURE.md)
- [Gemini setup and privacy](docs/GEMINI_SETUP.md)
- [Web MVP](web/README.md)
- [Backend setup](backend/README.md)
