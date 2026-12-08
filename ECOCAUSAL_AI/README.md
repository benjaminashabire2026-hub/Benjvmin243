# ECOCAUSAL AI
**Plant Intelligence Through Causal Discovery**  
A BENJVMIN243 research and engineering initiative.

## Mission
Build an auditable research platform for studying plant–environment interactions across:
1. Plant responses to environmental change.
2. Plant disease and biotic/abiotic stress.
3. Plant growth, development and productivity.
4. Plant–soil–microorganism interactions.

## Scientific position
ECOCAUSAL AI is a proposed integration and research programme, not a claim that causal AI for plants is new. Existing methods and projects will be credited. Novelty claims require a documented literature/patent review and empirical comparison.

A predictive association, model explanation, attention map or feature-importance score is **not by itself evidence of causation**. Causal conclusions require explicit assumptions, appropriate identification strategies, sensitivity/refutation checks and, where feasible, experimental validation.

## Initial architecture
- **Data layer:** provenance-aware study records and plant/environmental observations.
- **Phenotyping layer:** reusable plant image-analysis tools (initial candidate: PlantCV).
- **Knowledge layer:** biological variables, mechanisms, evidence and causal assumptions.
- **Causal layer:** explicit directed acyclic graphs (DAGs), estimands, identification and estimation (initial candidates: DoWhy and EconML).
- **Evaluation layer:** validation, uncertainty, sensitivity analysis, external testing and reproducible reports.
- **Application layer:** research dashboard and API (planned).

## Current prototype
- causal_graph.py: DAG structure requiring a rationale and evidence-status label for each directed edge. It checks graph structure; it does not prove causal direction.
- data_model.py: study metadata and provenance-aware numeric observations, with checks for timezone-aware timestamps, finite values, study membership, declared variables, units and duplicate record IDs.
- examples/validate_field_observations.py: a runnable synthetic example. All example values are invented for software testing, not biological evidence.
- tests/: automated tests for graph and data-model validation.

## Repository map
- docs/RESEARCH_GAP_REGISTER.md — preliminary gap hypotheses and evidence status.
- docs/RELATED_WORK_AND_RESEARCH_GAPS.md — preliminary related-work review, including African and Ugandan precedents.
- docs/SCIENTIFIC_STANDARDS.md — evidence and causal-claim rules.
- src/ecocausal/ — Python domain model.
- tests/ — automated tests.
- .github/workflows/ecocausal-tests.yml — CI workflow; retrieves source through the GitHub API because the hosted git checkout currently reports an object-format mismatch.

## Status
**Early software prototype.** GitHub Actions has passed 16 automated tests and executed the synthetic observation example. This verifies the current software checks only. No plant-specific causal model has yet been validated, and no biological causal effect is estimated by this scaffold.

## Development
Python 3.10+ recommended.

```bash
python -m pip install -e ".[dev]"
pytest
PYTHONPATH=src python examples/validate_field_observations.py
```

## Attribution and licences
Third-party packages, datasets, models and adapted code must retain their original licences and citations. See THIRD_PARTY_NOTICES.md as dependencies are introduced.

## Research governance
Do not upload identifiable, confidential or restricted data. Record data licences, collection methods, units, missingness and provenance. Treat generated hypotheses as hypotheses until independently tested.


## Mobile application
A branded, offline-capable research workspace is being built in `app/` using Vite and Capacitor. It supports study setup, provenance-aware observation entry, CSV/JSON export and a causal-hypothesis map. Data remains on the device in this prototype.

- App source and Android build instructions: [app/README.md](app/README.md)
- Android application ID: `org.benjvmin243.ecocausal`
- Android build workflow: `.github/workflows/ecocausal-android-apk.yml`
- A branded debug APK has been built successfully by GitHub Actions (run 6) and uploaded as the `ECOCAUSAL-AI-Android-debug-APK` artifact. Debug builds are for testing/sideloading, not Play Store publication.
