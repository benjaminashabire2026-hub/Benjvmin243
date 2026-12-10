# Meal Scan

A mobile-first Progressive Web App food journal inside the `Benjvmin243` repository.

## Current capabilities

- Responsive mobile-first food journal.
- Capture or select a food photo, preview it, and save a compressed copy.
- Add a meal name and personal notes; view and delete journal entries.
- Keep allergy reminders and dietary preferences in a local browser profile.
- Installable PWA shell with basic offline access.
- Optional AI image suggestions through a server-side Gemini API route.
- Explicit photo-sharing consent before an image is sent to the AI provider.
- Confidence bands and uncertainty notes; AI suggestions can be saved with a journal entry.

## AI setup (Vercel)

The AI route is `/api/meal-scan/analyze`. It requires a server-side environment variable:

- `GEMINI_API_KEY` — a Gemini API key stored in the Vercel project's Environment Variables. Never put this key in browser JavaScript or commit it to Git.
- Optional `GEMINI_MODEL` — model identifier. The default is `gemini-2.5-flash`.

Deploy the repository to Vercel with the repository root as the project root. Add the environment variable in the Vercel project settings, then redeploy. Without the key, the journal still works, while AI analysis returns a clear setup message.

The API accepts a compressed JPEG/PNG/WEBP data URL and optional meal name. It sends the image to Gemini for candidate food names and visible components. The server does not save the image or analysis response. Provider processing is subject to Google's service terms and privacy policy.

## Important limitations

This is an experimental visual suggestion feature, not a validated food-recognition system. It cannot reliably identify hidden ingredients, exact recipes, portion sizes, calories, nutrients, contamination, or allergens. Confidence bands are model-generated language, not calibrated probabilities. Never rely on it for allergy or medical decisions; check packaging and ask a qualified professional when needed.

## Run locally

Serve the repository root with a local server. For example:

```bash
python -m http.server 8000
```

The static journal can be opened at `http://localhost:8000/apps/meal-scan/`. The AI route requires a compatible serverless environment such as Vercel; Python's static server does not run the API function.

## Local data and privacy

Journal entries and profile details are stored in this browser's local storage and are not synced. Clearing browser data may remove them. The selected image is sent to the configured AI provider only after the user checks the consent box and taps the analysis button. The app does not store submitted images on its server. Avoid photographing people, documents, or sensitive surroundings.

## Next engineering milestones

1. Add a trusted nutrition data source and distinguish database values from estimates.
2. Add label OCR with a user review step.
3. Test on Android browsers and low-bandwidth connections.
4. Evaluate food recognition on a diverse, consented dataset, including Ugandan meals, before making accuracy claims.
