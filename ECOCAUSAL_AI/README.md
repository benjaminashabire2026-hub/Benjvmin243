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
- **Data layer:** provenance-aware observations, images, environmental measurements and literature evidence.
- **Phenotyping layer:** reusable plant image-analysis tools (initial candidate: PlantCV).
- **Knowledge layer:** biological variables, mechanisms, evidence and causal assumptions.
- **Causal layer:** explicit directed acyclic graphs (DAGs), estimands, identification and estimation (initial candidates: DoWhy and EconML).
- **Evaluation layer:** validation, uncertainty, sensitivity analysis, external testing and reproducible reports.
- **Application layer:** research dashboard and API (planned).

## Repository map
- `docs/RESEARCH_GAP_REGISTER.md` — hypotheses and evidence status.
- `docs/SCIENTIFIC_STANDARDS.md` — evidence and causal-claim rules.
- `src/ecocausal/` — initial Python domain model.
- `tests/` — automated tests.

## Status
**Foundation scaffold.** No plant-specific causal model has yet been validated. No biological causal effect is estimated by this scaffold.

## Development
Python 3.10+ recommended.

```bash
python -m pip install -e ".[dev]"
pytest
```

## Attribution and licences
Third-party packages, datasets, models and adapted code must retain their original licences and citations. See `THIRD_PARTY_NOTICES.md` as dependencies are introduced.

## Research governance
Do not upload identifiable, confidential or restricted data. Record data licences, collection methods, units, missingness and provenance. Treat generated hypotheses as hypotheses until independently tested.
