# Research-gap register

**Status:** preliminary hypotheses; not verified novelty claims.  
**Last reviewed:** 2026-12-08.

## Purpose
Track candidate research opportunities and the evidence needed to assess them. A gap is not established merely because a feature is absent from a small sample of projects.

## Candidate directions

| ID | Candidate opportunity | Existing foundations to compare | Evidence needed before claiming a gap |
|---|---|---|---|
| RG-01 | Joint representation of plant phenotype, environmental exposure and biological context | PlantCV, plant phenotyping literature, environmental time-series methods | Systematic review; comparison of data schemas, temporal alignment and missing-data handling |
| RG-02 | Biological-knowledge-constrained causal graphs | DoWhy, EconML, causal discovery and plant physiology literature | Review of existing biological constraints, expert validation and benchmark tasks |
| RG-03 | Traceable chain from image-derived phenotype to a causal estimand | Plant image analysis and causal inference systems | Demonstrate that the integration improves a defined task over disconnected baselines |
| RG-04 | Counterfactual scenario analysis with explicit uncertainty and assumptions | Structural causal models and crop/environmental models | Identification analysis, calibration, sensitivity tests and intervention-based validation |
| RG-05 | Cross-domain plant–soil–microbiome causal workflows | Soil microbiome, rhizosphere and plant systems biology literature | Domain-specific review, robust measurements and replicated experimental data |
| RG-06 | Field transfer and external validation across locations/seasons | Plant AI generalization literature | Independent datasets, domain-shift analysis and pre-specified evaluation |

## Required review protocol
1. Search scholarly databases and publisher sites using documented queries and date ranges.
2. Search GitHub and other software registries for active and archived implementations.
3. Search patents and technical disclosures before commercialization or strong novelty claims.
4. Record inclusion/exclusion criteria and screen titles, abstracts and full texts.
5. Compare methods, data, assumptions, evaluation and limitations—not only project descriptions.
6. Ask relevant plant scientists to review biological plausibility.
7. Publish a gap only when evidence supports it; otherwise mark it as an engineering objective or known limitation.

## Evidence labels
- **Established:** directly supported by replicated evidence or authoritative documentation.
- **Supported:** credible evidence exists, but scope or generality is limited.
- **Hypothesis:** plausible research question requiring testing.
- **Unverified:** not yet adequately searched or validated.
- **Contradicted:** evidence does not support the claim.

## Initial position
The broad use of causal inference in plant and disease research is already established in the literature. ECOCAUSAL AI must not claim to invent causal inference for plants. Its potential contribution, if demonstrated, may lie in a specific integration, workflow, representation, evaluation protocol or validated application.
