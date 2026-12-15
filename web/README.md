# ECOCAUSAL AI — Research Intelligence MVP

A mobile-responsive, local-first scientific workspace for botanical and biochemical research.

## Included in this MVP

- Experiment records for botanical source, tissue, assay, wavelength, blank and dilution factor.
- Editable spectrophotometric calibration standards and unknown sample replicates.
- Deterministic ordinary least-squares calibration, concentration calculations, replicate SD and CV.
- Calibration-curve plot, CSV export, sample range/negative-value quality flags, and browser-local experiment library.
- JSON backup and restore for moving experiment records between browsers.
- Scientific assistant interface with literature retrieval through the protected backend proxy.
- Explicit consent before a question may be sent to a configured cloud AI provider.
- No AI-generated numerical measurements; calculations run in the browser.

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Vercel configuration

Set the project root directory to `web`. Vercel detects Vite and builds with `npm run build`, outputting `dist`.

Configure these server-side environment variables to enable the assistant:

- `ECOCAUSAL_BACKEND_URL`: base URL of the protected ECOCAUSAL FastAPI deployment.
- `ECOCAUSAL_API_TOKEN`: bearer token configured on that backend.

These are server-side values. Do not expose them as `VITE_*` variables and never commit real credentials.

## Current beta boundaries

- Experiment records are stored in the current browser's local storage. They are not yet synchronised across devices or accounts.
- The AI proxy requires a separately deployed and configured backend.
- Literature retrieval returns source records; users must inspect the original papers.
- Subscription billing, institutional workspaces, cloud sync, and production payment processing are not included in this MVP.
- Scientific calculations require assay-specific method validation. R-squared alone does not establish calibration validity.

## Scientific calculation

For standards, blank-corrected absorbance is regressed against known concentration:

`y = slope × concentration + intercept`

For an unknown sample:

`concentration = ((mean corrected absorbance - intercept) / slope) × dilution factor`

The concentration unit is inherited from the entered calibration standards. Do not compare results across assays unless methods and units are compatible.

## Branding

ECOCAUSAL AI — A BENJVMIN243 TECH innovation.
