# ECOCAUSAL AI mobile app

Branded research workspace for BENJVMIN243. Current app milestone: v0.3 scanner rebuild. Built as a responsive offline-capable web app and wrapped for Android using Capacitor.

## Current functions
- Native Android camera capture with explicit camera source, permission request, and image-picker fallback.
- Browser/Android file-picker fallback when native capture is unavailable.
- Image format validation, 15 MB input limit, orientation-aware decoding, and local JPEG compression.
- Improved colour-proxy screening with image brightness and background-candidate indicators.
- Structured AI report presentation for visible observations, differential hypotheses, verification steps and causal limits.
- Local image storage in IndexedDB, separate from research metadata.
- On-device colour-feature screening (green/yellow/brown pixel proxies and brightness).
- Rule-based scientific reasoning with competing explanations and suggested follow-up measurements.
- Optional Gemini vision analysis through a secure Vercel serverless endpoint; API key remains server-side.
- AI results distinguish visible evidence, competing hypotheses, confidence limits and follow-up checks.
- Study metadata capture.
- Plant/environment observation entry with unit and provenance fields.
- CSV export of observations and JSON export of the full local research record.
- Causal-hypothesis map with rationale and evidence-status labels.
- Rejection of self-links and directed cycles.
- Responsive mobile navigation and installable PWA manifest.

## Data and scientific limitations
This release stores data locally in the browser/WebView. It has no account system, automatic cloud sync, bundled trained neural model, validated image-based diagnosis or causal effect estimator. Local image screening uses transparent colour heuristics only. Gemini cloud analysis requires the server-side `GEMINI_API_KEY` secret and explicit per-image upload. The server does not persist submitted images. The Gemini free tier may use submitted content to improve Google products; avoid confidential/unpublished research images on that tier. See `../docs/HYBRID_INTELLIGENCE_ARCHITECTURE.md`. The causal map records hypotheses and does not prove them. Keep independent backups using Export.

## Run locally
```bash
npm install
npm run dev
```

## Build web assets
```bash
npm run build
```

## Build Android debug APK
```bash
npm install
npm run build
npx cap add android
npx cap sync android
cd android
./gradlew assembleDebug
```

The APK is generated at `android/app/build/outputs/apk/debug/app-debug.apk`.

GitHub Actions builds a debug APK on each push to the ECOCAUSAL feature branch and uploads it as a downloadable workflow artifact. A debug APK is suitable for testing and direct sideloading, not Play Store publication. A separately signed release build requires a protected signing key and versioning process.


## Latest Android build
The GitHub Actions Android build completed successfully on 8 December 2026. The uploaded artifact is named `ECOCAUSAL-AI-Android-debug-APK` (approximately 4.4 MB) and is retained for 30 days. Open the workflow run and download the artifact ZIP; extract it to obtain `app-debug.apk`.
