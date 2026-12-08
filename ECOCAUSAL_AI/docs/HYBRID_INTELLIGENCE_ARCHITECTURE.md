# ECOCAUSAL AI hybrid intelligence architecture

## Implemented in the mobile app
- Native Android camera via Capacitor Camera and gallery/file-picker fallback.
- Images resized to a maximum 1280-pixel longest edge and stored in device IndexedDB.
- Local computer-vision screening reports approximate green-, yellow- and brown-colour pixel fractions and mean brightness.
- Transparent rule-based reasoning lists competing explanations and follow-up measurements; it does not diagnose disease or infer causation.
- Optional cloud adapter accepts a user-configured HTTPS endpoint. Images are sent only after explicit user action. No provider key is embedded in the APK.

## Cloud endpoint contract
POST JSON: `{ "image_base64": "<base64 JPEG>", "mime_type": "image/jpeg", "context": { "species": "...", "plant_id": "...", "plant_part": "...", "visible_concern": "...", "field_context": "...", "instruction": "Separate observations from hypotheses; do not diagnose or infer causality from an image." } }`
Return JSON with summary, visible observations, competing hypotheses, uncertainty and recommended discriminating measurements. The app displays the response as unverified external analysis.

## Privacy and security
- Camera permission is requested by Android when camera use is initiated.
- Images and metadata remain on-device by default.
- Cloud transfer is opt-in per image and HTTPS-only.
- Never embed provider API keys in mobile code, APK assets or client-side configuration. A future hosted backend must keep secrets server-side and implement authentication, rate limits, payload validation, retention and deletion controls.
- Clearing app storage removes local records. Export backups and protect the device.

## Limitations
- Colour segmentation is a heuristic, not a trained pathology model. Lighting, background, white balance, cultivar, age and plant part affect results.
- No validated offline neural model is bundled.
- No cloud provider is deployed/configured by default; a compatible trusted HTTPS service is required.
- No causal effect is estimated. Mechanistic explanations remain hypotheses until tested with suitable data and designs.
