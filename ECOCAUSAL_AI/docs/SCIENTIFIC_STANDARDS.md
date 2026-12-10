# Scientific and causal-inference standards

## 1. Separate task types
- **Description:** what was observed?
- **Prediction:** what outcome is likely under the observed data-generating conditions?
- **Association:** which variables vary together?
- **Causal estimation:** what is the effect of a defined intervention under stated assumptions?
- **Mechanistic explanation:** what biological processes plausibly mediate the effect?

Do not present one task as another.

## 2. Define the causal question
Every causal analysis must specify:
- target population and experimental/observational unit;
- treatment or exposure and a meaningful contrast;
- outcome and measurement time;
- estimand (for example, average treatment effect);
- confounders, mediators, colliders and effect modifiers where relevant;
- identification assumptions and their rationale.

## 3. Causal graph discipline
A DAG encodes assumptions; it does not discover truth by itself. Each edge should have a rationale and, where possible, a source or expert justification. Record uncertainty and competing graphs.

## 4. Observational data
Address confounding, selection bias, measurement error, missingness, reverse causation, temporal ordering and positivity/overlap. Use sensitivity and refutation analyses. Statistical adjustment alone does not guarantee causal identification.

## 5. Experiments
Where feasible, use randomized or otherwise defensible intervention designs, controls, biological replicates, pre-specified outcomes and appropriate blocking. Record protocol deviations and environmental conditions.

## 6. Model evaluation
Report data provenance, train/test separation, external validation, uncertainty, calibration where relevant, subgroup/domain performance and baseline comparisons. Prevent leakage across plants, plots, sites, seasons or image sequences.

## 7. Language rules
Use “associated with” for associations. Use “predicts” for predictive models. Use “estimated causal effect” only when identification assumptions and analysis support it. Label generated pathways as hypotheses until tested.

## 8. Reproducibility
Version code, data schemas, model configurations and analysis plans. Preserve licences and citations. Never represent synthetic data as field observations.
