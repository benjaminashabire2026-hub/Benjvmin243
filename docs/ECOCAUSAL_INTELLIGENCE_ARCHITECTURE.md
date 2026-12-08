# ECOCAUSAL AI — Intelligence Architecture

## Product objective
ECOCAUSAL AI is a hybrid scientific-intelligence assistant for observing, investigating, and reasoning about biological, environmental, and multidisciplinary problems. It must distinguish observations, hypotheses, evidence, and conclusions. It must communicate uncertainty and never present correlation as causation.

## Core product capabilities
1. Multimodal interaction: text, camera capture, image upload, and (later) voice.
2. Vision: image preprocessing and model-assisted interpretation, with confidence and limitations.
3. Scientific reasoning: structured problem decomposition, hypothesis generation, calculation, and verification.
4. Causal analysis: explicit variables, directed acyclic graphs (DAGs), confounder checks, assumptions, and sensitivity analysis where appropriate.
5. Research: retrieval of scientific sources, source metadata, claim-to-source traceability, and evidence synthesis.
6. Knowledge: opt-in project memory, searchable notes, provenance, export, and deletion controls.
7. Evaluation: regression tests, citation checks, contradiction checks, and calibrated uncertainty.

## Proposed architecture
- Android client: Kotlin + Jetpack Compose; CameraX for camera capture; Android permissions requested only at point of use.
- API/backend: Python + FastAPI, typed request/response contracts, authentication, rate limits, and observability.
- Orchestrator: provider-agnostic model adapter; routes requests to vision, retrieval, calculations, causal analysis, and verification tools.
- Vision: start with image upload and a hosted multimodal model; add optional on-device models only after device-performance and accuracy tests.
- Causal engine: Python modules for DAG representation, adjustment-set reasoning, statistical estimation, and explicit assumptions. Use established libraries rather than claiming a novel causal algorithm without validation.
- Retrieval: scientific search connectors and a source store with title, authors, date, DOI/URL, excerpt, and retrieval timestamp.
- Persistence: Supabase/Postgres with row-level security for user projects, preferences, and opt-in memory. Do not store camera images by default.
- Delivery: GitHub Actions Android build; signed release builds require protected secrets and a deliberate release workflow.

## Intelligence contract
Every scientific answer should separate:
- Observation: what is directly visible or supplied.
- Interpretation: what the model infers.
- Hypotheses: plausible explanations, not facts.
- Evidence: cited sources or supplied measurements.
- Uncertainty: missing data, confidence limitations, and alternative explanations.
- Next test: the most useful measurement or experiment to discriminate between hypotheses.

## Safety, privacy, and security
- Ask permission before camera, microphone, or location access.
- Process locally when practical; transmit media only after clear user action and disclosure.
- Do not retain raw images by default; provide retention and deletion controls.
- Never expose API keys in the Android app or repository; keep secrets server-side.
- Validate uploads, limit file size and request rates, and isolate user data.
- For health, crop, pesticide, or environmental-risk claims, provide conservative guidance and require appropriate expert confirmation where stakes are high.

## Free-first implementation strategy
Use open-source libraries and free development tooling. Keep the model provider replaceable. Treat free inference quotas as variable rather than guaranteed. Offer a local/offline limited mode and disclose when cloud reasoning is unavailable. Do not incur paid API, hosting, or database charges without explicit approval.

## Delivery phases and acceptance criteria
### Phase 0 — Repository and build foundation
- Establish Android and backend project structure.
- Add CI checks and documented local setup.
- Confirm reproducible debug builds.

### Phase 1 — Reliable assistant core
- Chat UI, backend orchestration, model adapter, structured errors.
- Tests for routing, timeouts, malformed outputs, and privacy behavior.

### Phase 2 — Camera and visual intelligence
- CameraX capture and image upload.
- Explicit preview/confirmation before transmission.
- Image analysis response separates visible observations from uncertain interpretation.

### Phase 3 — Scientific research and reasoning
- Source retrieval with citations and dates.
- Calculation tools and evidence-grounded synthesis.
- Verification checks and uncertainty reporting.

### Phase 4 — Causal intelligence
- User-editable variable definitions and causal graphs.
- Confounder/assumption review.
- Statistical estimates only when data and assumptions support them.

### Phase 5 — Knowledge and evaluation
- Opt-in project memory with export/delete controls.
- Evaluation dataset, regression suite, and answer-quality metrics.
- No uncontrolled self-modification or claims of autonomous learning.

### Phase 6 — Release
- Security review, device testing, accessibility checks.
- Signed APK/AAB built through protected CI secrets.
- Publish release artifacts only after explicit release approval.

## Initial non-goals
- Do not claim ECOCAUSAL independently discovers scientific truth.
- Do not diagnose plant disease from one image with certainty.
- Do not claim causal effects from observational correlation alone.
- Do not train or fine-tune models on user data without explicit informed consent.
- Do not claim an APK is ready until a build artifact has been produced and tested.

## Immediate next engineering task
Create a minimal Android client and FastAPI service with a provider-neutral orchestration contract, automated tests, and a CI workflow. Then add camera upload with privacy safeguards.
