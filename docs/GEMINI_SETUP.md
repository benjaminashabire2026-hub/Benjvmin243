# ECOCAUSAL Gemini setup

## Why Gemini is optional

ECOCAUSAL uses a local-first design. The self-hosted Windows backend can use Ollama without sending prompts or images to a cloud provider. The hosted Vercel API can use Gemini once an API key is configured. Cloud text and image processing require explicit per-request consent in the app.

## Create a key

1. Open [Google AI Studio API keys](https://aistudio.google.com/app/apikey).
2. Create or select a Google AI Studio project.
3. Generate a Gemini API key.
4. Check the project's model availability and quota in AI Studio. Free-tier access is not guaranteed for every account or project.

## Configure Vercel

Open the Vercel project `ecocausal-ai-intelligence-api` and go to **Settings → Environment Variables**.

Add the following variable for Production (and Preview if needed):

- Name: `ECOCAUSAL_CLOUD_API_KEY`
- Value: your Gemini API key
- Type: Sensitive / encrypted

The endpoint and model are already configured server-side:

- `ECOCAUSAL_CLOUD_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai`
- `ECOCAUSAL_CLOUD_MODEL=gemini-3.6-flash`
- `ECOCAUSAL_CLOUD_VISION_MODEL=gemini-3.6-flash`

Redeploy the API project after adding the key. Never paste the key into the website, GitHub source, an issue, or a chat message.

## Privacy and cost

- Local Ollama inference is preferred when the local backend can reach the model.
- The hosted Vercel backend cannot access `127.0.0.1` on your personal computer. Hosted cloud inference therefore requires Gemini.
- The app must show a consent checkbox before sending a prompt or image to Gemini.
- Gemini's free tier has limited model access and rate limits. Google states that free-tier content may be used to improve its products; review current terms before sending confidential research data.
- Paid API usage has separate pricing and billing requirements. Do not enable paid billing without reviewing the current pricing and setting budget alerts.

## Test

1. Deploy the API after setting the key.
2. Open the ECOCAUSAL web app and check the provider status.
3. Ask a non-sensitive scientific question with cloud consent enabled.
4. Test a non-sensitive plant image with cloud consent enabled.
5. Verify the returned mode is `cloud-fallback` or `cloud-vision`.
6. Repeat with consent disabled. The image or prompt must not be sent to Gemini.

The app's literature retrieval and numerical experiment calculations are separate from Gemini generation.
