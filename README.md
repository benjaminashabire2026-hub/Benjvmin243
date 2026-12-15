# BENJVMIN243 TECH

A project portfolio and development workspace for BENJVMIN243 TECH.

## Featured project: ECOCAUSAL AI

ECOCAUSAL AI is being developed as a hybrid scientific-intelligence platform combining multimodal interaction, visual analysis, scientific research, structured reasoning, causal analysis, and user-controlled knowledge.

The project is designed to be free-first, privacy-conscious, evidence-grounded, and deployable to Android.

See [the intelligence architecture](docs/ECOCAUSAL_INTELLIGENCE_ARCHITECTURE.md) for the technical blueprint.

## Engineering principles
- Evidence before confidence.
- Correlation is not causation.
- User consent before camera or microphone access.
- No secrets or API keys in client code or source control.
- No claims of a tested APK until a real build has passed.
- No paid infrastructure without explicit approval.


## Research Intelligence MVP

The first web MVP is available in `web/` and is deployed to Vercel:

- Web app: https://ecocausal-research-intelligence.vercel.app
- Deployment project: `ecocausal-research-intelligence`
- Build: Vite production build completed successfully.
- Source branch: `feature/ecocausal-research-mvp`

The MVP includes spectrophotometric calibration, concentration calculations, replicate statistics, calibration plotting, CSV export and browser-local experiment records. The scientific assistant uses a protected backend proxy and remains unavailable until the backend URL and API token are configured.

**Beta limitations:** experiment data is local to the browser; account-based sync, billing, institutional workspaces and cloud AI configuration are not yet active. Vercel Authentication is currently enabled on the deployment and must be disabled by a project administrator before unrestricted public access.
