# ECOCAUSAL AI authentication setup

Supabase project: `biomaster`
Project ref: `hwslyepdwhtgqdbvkzbo`
Android callback: `ecocausal://auth/callback`

## Implemented in the Android client

- Email/password registration and sign-in through Supabase Auth REST endpoints.
- Google and GitHub OAuth launch using the authorization-code + PKCE flow.
- WhatsApp phone OTP request and verification using the Supabase phone OTP endpoint.
- Sign-out.
- The Android client contains only the Supabase publishable key. Never put a service-role key, database password, or OAuth client secret in the APK or repository.

## Required Supabase Dashboard configuration

Open Authentication in the Supabase project dashboard.

1. Under URL Configuration, add `ecocausal://auth/callback` to the allowed Redirect URLs.
2. Under Providers, enable Email. Decide whether email confirmation is required and configure SMTP for production delivery; the default email service is rate-limited.
3. For Google, create an OAuth client in Google Cloud Console. Add the Supabase callback URL shown on the Google provider settings page as an authorized redirect URI. Enter the Google client ID and client secret in Supabase only.
4. For GitHub, create an OAuth App. Set its authorization callback URL to the Supabase callback URL shown in the GitHub provider settings page. Enter the GitHub client ID and client secret in Supabase only.
5. For WhatsApp OTP, configure a supported provider (Twilio or Twilio Verify) and WhatsApp sender/template settings. This may require a paid provider account and WhatsApp Business approval. Test with a verified recipient before launch.
6. Set appropriate OTP expiry and rate limits. Keep email confirmation enabled for public production registration.

## Important limitations

- Provider credentials have not been supplied or configured by this repository change. Google, GitHub, and WhatsApp sign-in will not work until their dashboard/provider setup is completed.
- OpenAI Sign in with ChatGPT is not enabled here. It requires an approved OpenAI identity OAuth client; it is not interchangeable with an OpenAI API key.
- Account linking across email, Google, GitHub, and phone is not yet implemented. Do not merge accounts merely because two providers report the same email address.
- This initial client keeps access/refresh tokens in memory only. It does not persist sessions across app restarts, and the backend does not yet validate Supabase user JWTs or enforce per-user data access. Treat this as an integration scaffold, not production-ready identity/security.
- Existing `public.profiles` and `public.student_progress` tables were inspected and left unchanged.

## Android build

Build the debug APK with the repository's Android GitHub Actions workflow or locally with the checked-in Gradle wrapper. A successful build and runtime provider test must be recorded before calling this release-ready.
