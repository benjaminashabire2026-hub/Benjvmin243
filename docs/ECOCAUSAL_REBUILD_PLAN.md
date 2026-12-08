# ECOCAUSAL AI — Rebuild Specification

**Product owner:** BENJVMIN243 TECH  
**Release channel:** Public beta (not production)  
**Architecture:** Hybrid, local-first, provider-neutral  
**Target client:** Android first; web console later  
**Development constraint:** Free-first; no paid services without explicit approval

## Rebuild objective

Rebuild ECOCAUSAL AI into a coherent scientific investigation workspace rather than a collection of disconnected demo screens. The product should help a user move from an observation or research question to traceable evidence, explicit hypotheses, causal assumptions, and a practical next test.

## Product modules

1. **Home / workspace** — branded dashboard, recent investigations, model status, and clear offline/online state.
2. **AI laboratory** — conversational scientific assistant with domain selection, streaming-ready API contracts, conversation history, and explicit cloud-consent controls.
3. **Vision lab** — camera/gallery input, preview before upload, image-size checks, visible-observation vs interpretation output, and no image retention by default.
4. **Research explorer** — Europe PMC retrieval initially; preserve DOI, PMID/PMCID, publication year, journal, source URL, abstract, and retrieval timestamp. Synthesis must cite only retrieved records.
5. **Causal workbench** — editable exposure, outcome, confounders, candidate DAG, assumptions, bias checks, and design suggestions. Do not claim causal effects without an identified estimand, data, and defensible assumptions.
6. **Projects and notes** — opt-in saved investigations with export and delete controls. No hidden training on user content.
7. **Account and settings** — email, Google, GitHub, and WhatsApp OTP only after provider setup and end-to-end testing. ChatGPT sign-in is out of scope until an approved identity OAuth flow exists.
8. **Diagnostics** — backend reachability, local model readiness, vision model readiness, network mode, and actionable error messages without exposing secrets.

## Target architecture

- **Android:** Kotlin, Jetpack Compose, Material 3, CameraX, encrypted local session storage, lifecycle-aware networking, and accessible layouts.
- **API:** FastAPI with versioned typed schemas, request-size limits, rate limiting, structured errors, and per-user authorization for any hosted deployment.
- **Orchestration:** provider adapters with local-first routing; cloud requests require per-request informed consent.
- **Local inference:** Ollama-compatible OpenAI API; select models against the actual 8 GB RAM machine and benchmark latency/memory before declaring support.
- **Vision:** separate vision provider adapter; image transmission is always a deliberate user action.
- **Research:** Europe PMC first, with provenance retained from retrieval through synthesis.
- **Persistence:** Supabase/Postgres with RLS for account-owned projects; never ship service-role credentials in the client.
- **CI:** backend tests, Android compilation, static checks, APK artifact, and signed beta publishing only after a persistent signing key is configured.

## Security boundary

The existing shared bearer-token mechanism is acceptable only for trusted local-network development. It is not multi-user authentication and must not be exposed as a public API. A public deployment must validate Supabase JWTs server-side, authorize every user-owned record, use HTTPS, apply quotas/rate limits, and keep provider secrets in server-side secret storage. Android must not embed model API keys or Supabase service-role keys.

## Implementation order and acceptance criteria

### A. Foundation and quality gates
- Keep the current repository intact and work on a dedicated rebuild branch.
- Document setup and supported configurations.
- CI must run backend tests and compile the Android client.
- No secrets, private tokens, or signing keys in Git history.

### B. Backend contracts and orchestration
- Typed request/response models for chat, research, causal analysis, vision, and provider diagnostics.
- Provider timeouts, safe error mapping, and tests for unavailable/malformed providers.
- Cloud fallback disabled by default and tested as consent-gated.
- Add explicit API deployment modes: local-development token and hosted-user-JWT; never silently treat one as the other.

### C. Android product experience
- Rebuild navigation and screens around the eight product modules.
- Keep branding consistent: ECOCAUSAL AI, BENJVMIN243 TECH, restrained forest-green scientific visual system, rainbow accent.
- Persist only non-sensitive preferences by default; secure session persistence only after the auth flow is hardened.
- Add loading, empty, offline, retry, and failure states to every network-backed screen.

### D. Vision and research integrity
- Image preview and user confirmation before transmission.
- Explain that image interpretation is not definitive species or disease identification.
- Preserve bibliographic source metadata and citation identifiers in every synthesis.
- No invented references, confidence percentages, or causal conclusions.

### E. Identity and data ownership
- Verify email, Google, GitHub, and WhatsApp providers in the Supabase dashboard before advertising them as available.
- Implement session refresh and secure persistence; validate JWTs in the backend.
- Apply RLS and user ownership tests before enabling saved cloud projects.
- ChatGPT login is not represented as available unless a supported identity OAuth integration is approved and implemented.

### F. Beta release
- Generate one persistent Android signing key locally and store it only in GitHub Actions secrets.
- Publish signed prerelease APKs with monotonically increasing version codes.
- Test install, upgrade, backend connectivity, chat, camera upload, research, and sign-out on a physical Android device.
- Label any untested feature as experimental or unavailable.

## Current known gaps to close

- The Android app has a working build artifact, but no confirmed physical-device acceptance test.
- Local model inference and vision inference have not yet been confirmed on the user's Windows 11 / 8 GB RAM machine.
- Supabase provider credentials and WhatsApp delivery configuration are not confirmed.
- The current backend shared-token guard is for local development only; it does not provide multi-user identity or data isolation.
- A reliable in-place beta update channel requires the user's persistent signing key.

## Definition of done

A feature is complete only when its implementation, automated test, documented setup, and applicable runtime/device test are recorded. A compiled APK alone does not prove that the backend, model, camera, or authentication works.
