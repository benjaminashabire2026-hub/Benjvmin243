# Meal Scan

A mobile-first Progressive Web App food journal inside the `Benjvmin243` repository.

## Current capabilities

- Responsive food journal interface designed for mobile and desktop.
- Select or capture a food photo, preview it, and save a compressed copy.
- Add a meal name and personal notes.
- View and delete saved journal entries.
- Store a local food profile with allergy reminders and dietary preferences.
- Installable PWA shell with basic offline access.
- Input validation, HTML escaping, image-size limits, and storage error handling.

## Important scope note

This release is a food-journal foundation, **not an AI food-recognition or nutrition-analysis system**. It does not identify ingredients, estimate calories, assess allergens, or provide medical advice. The interface explicitly communicates this limitation. Do not interpret a saved photo as an analysis result.

## Run locally

Open this folder with a static web server. For example:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000/apps/meal-scan/` from the repository root, or serve this folder directly.

A secure context (HTTPS or localhost) is required for service-worker installation and camera capture support. The file picker remains available.

## Deploy

The app is static and can be hosted on GitHub Pages or Vercel. For GitHub Pages, configure the repository workflow or Pages source to publish the repository root; the app will be available at:

`https://<username>.github.io/<repository>/apps/meal-scan/`

## Local data and privacy

Journal entries and profile details are stored in this browser's local storage. They are not synced between devices and may be removed if browser data is cleared. Photos are resized before storage to reduce space use. Avoid storing sensitive personal information.

## Next engineering milestones

1. Add a server-side analysis endpoint with provider abstraction and secret management.
2. Integrate a food recognition model and return confidence-aware candidate labels.
3. Integrate a trusted nutrition data source; distinguish measured, database-derived, and estimated values.
4. Add ingredient/label OCR with a clear review step.
5. Add consent, retention, deletion, and privacy controls before any cloud image processing.
6. Test on current Android browsers and low-bandwidth connections.

Never put AI provider API keys in browser JavaScript or commit them to Git.
