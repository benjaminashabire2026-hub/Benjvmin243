# ECOCAUSAL AI — Research Intelligence MVP

A mobile-responsive scientific workspace for botanical, biochemical and environmental research.

## Included

- Experiment records for botanical source, tissue, assay, wavelength, blank and dilution factor.
- Editable spectrophotometric calibration standards and unknown sample replicates.
- Deterministic ordinary least-squares calibration, concentration calculations, replicate SD and CV.
- Calibration curve, CSV export, sample range/negative-value quality flags.
- Browser-local experiment library with JSON backup and restore.
- Scientific assistant with Europe PMC literature retrieval.
- Mobile camera / image upload for botanical and laboratory image analysis.
- Local-first Ollama text and vision inference on a self-hosted backend.
- Optional Gemini cloud fallback for text and image requests, gated by explicit consent.
- No AI-generated numerical measurements; calculations run in the browser.

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
node --check api/assistant.js
```

## Vercel web project

Project root directory: `web`. Framework: Vite.

Server-side environment variables:

- `ECOCAUSAL_BACKEND_URL`: protected FastAPI deployment URL.
- `ECOCAUSAL_API_TOKEN`: private bearer token shared with the backend.

Never prefix these secrets with `VITE_`. Never commit real credentials.

## FastAPI backend

The API is deployed as a separate Vercel FastAPI project from `backend/`. It requires:

- `ECOCAUSAL_API_TOKEN`
- `ECOCAUSAL_MODEL_STRATEGY=local_first`
- `ECOCAUSAL_CLOUD_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai`
- `ECOCAUSAL_CLOUD_MODEL=gemini-3.6-flash`
- `ECOCAUSAL_CLOUD_VISION_MODEL=gemini-3.6-flash`
- `ECOCAUSAL_CLOUD_API_KEY` (not configured until the owner adds a Gemini key)

See [Gemini setup](../docs/GEMINI_SETUP.md).

Important: a Vercel serverless function cannot reach Ollama at `127.0.0.1` on the user's laptop. Local Ollama inference is available when the backend is self-hosted on the same machine/network. Hosted inference requires a configured cloud key and explicit user consent.

## Beta boundaries

- Experiment records remain in the current browser's local storage. Cross-device account sync is not yet implemented.
- Gemini is configured but its API key has not yet been added to the hosted backend.
- Literature search retrieves records; it does not independently verify the papers' findings.
- Subscription billing, institutional workspaces and production payment processing are not included.
- Scientific calculations require assay-specific method validation. R-squared alone does not establish calibration validity.
- Vercel Authentication protection on the web project remains enabled; unrestricted public access has not yet been approved by the Vercel project permissions.

## Scientific calculation

For standards, blank-corrected absorbance is regressed against known concentration:

`y = slope × concentration + intercept`

For an unknown sample:

`concentration = ((mean corrected absorbance - intercept) / slope) × dilution factor`

The concentration unit is inherited from the entered calibration standards. Do not compare results across assays unless methods and units are compatible.

## Branding

ECOCAUSAL AI — A BENJVMIN243 TECH innovation.
\n\n## Administrator dashboard preview\n\nOpen `/admin.html` for the BENJVMIN243 TECH administrator command-centre interface. It covers the requested management areas: users/roles, projects/deployments, academics, community/messaging, marketplace/payments (including the requested UGX 2,000 workflow), supervised AI Builder, research, security/audit, approvals and platform settings.\n\n**Important:** this is an interface preview, not yet a live admin system. It intentionally displays no fabricated user, payment or usage data. Supabase Auth, database tables, row-level security, server-side administrator authorization, audit logging and operational APIs must be implemented and tested before enabling real administrative actions.\n