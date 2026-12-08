# Related work and research-gap assessment

**Review status:** preliminary desk review, 8 December 2026. This is not a systematic review, patent search, or proof of novelty.

## Established neighbouring capabilities

| Project or publication | Established contribution | Implication for ECOCAUSAL AI |
|---|---|---|
| PlantCV | Open-source, modular plant image-analysis and phenotyping workflows. Its documented image modalities include RGB/visible, grayscale, thermal, chlorophyll-fluorescence and hyperspectral imagery. | Do not rebuild general image segmentation and phenotyping without a demonstrated need. Evaluate PlantCV as an upstream measurement provider. |
| DoWhy / PyWhy | General-purpose causal inference with explicit causal models, identification, estimation and refutation; supports graphical and potential-outcomes approaches. | Do not claim a new causal inference engine. Integrate established methods and add plant-domain data contracts, assumptions and evaluation only where they provide measurable value. |
| Murphy et al. (2024) | Review of deep learning for image-based plant phenotyping, including applications, best practices and open challenges. | Image-based plant prediction is an established research area; phenotype extraction alone is not a defensible novelty claim. |
| Shah, Sanjel & Esker (2026) | Review introducing causal inference to plant pathology, including potential outcomes, DAGs, randomized trials, interference, heterogeneous effects and observational data. The authors describe formal causal inference as underused in plant pathology and note pioneering applications. | Causal inference in plant research is not an untouched field. ECOCAUSAL AI must be compared with emerging plant-pathology applications and adjacent agricultural causal work. |
| Mendes et al. (2025) | Compared inverse probability weighting, matching, standardization and double-robust approaches for drought/cold effects on maize and sunflower yields using 23 years of French regional data. | Robust observational causal-effect estimation for crop yield already exists; method comparison and sensitivity to confounding are relevant baselines. |\n| Yeşilköy et al. (2026) | Used convergent cross mapping and transfer entropy to examine phenology-specific links between drought indicators and maize/soybean yields. | Time-series causal-discovery/information-transfer approaches have already been applied to crop drought and yield; distinguish these from intervention-based effect estimation. |\n| Sentinel-2 drought/yield framework (2025) | Integrated satellite-derived crop information, meteorology and soil maps to study agricultural drought impacts on crop yields. | Remote-sensing/environmental integration is an established direction; test whether ECOCAUSAL adds causal validity and traceability rather than merely combining modalities. |\n| Agricultural/applied economics guidance (2025) | Reviews causal-effect estimation from observational agricultural data and emphasizes research design and transparent identifying assumptions. | Agricultural observational data require explicit identification arguments; a DAG drawing or model output is insufficient. |

## Candidate contribution to test

A plausible engineering/research contribution is a **plant-domain, provenance-first causal research workflow** that connects:

1. Study and field-trial metadata, including site, plot, plant, cultivar, treatment and replication.
2. Harmonized environmental, soil, plant-phenotype, disease and (where available) microbiome observations.
3. Explicit biological variables and causal assumptions, each linked to evidence and a confidence/status label.
4. A clearly defined intervention or exposure, outcome, target population and estimand.
5. Identification checks, sensitivity/refutation analysis, uncertainty reporting and external validation across sites or seasons.
6. Reproducible reports that distinguish observed measurements, predictions, associations, causal estimates and mechanistic hypotheses.

This is a **candidate integration and evaluation contribution**, not yet a demonstrated scientific novelty. A literature, software, dataset and patent review may reveal close precedents.

## Research questions for the novelty review

- Which existing plant-science systems already link image-derived phenotypes to environmental time series and causal estimands?
- Which systems encode biological knowledge as constraints or provenance on causal graphs, rather than merely accepting a user-specified DAG?
- Are there validated workflows for heterogeneous treatment effects across crop varieties, soils, seasons and locations?
- How are interference between neighbouring plots, treatment spillovers, repeated measurements and time-varying confounding handled?
- Which open datasets provide sufficient linked measurements to test a complete workflow rather than isolated modules?
- What is the baseline performance and analyst effort for PlantCV + standard statistical analysis + DoWhy, without ECOCAUSAL AI?

## Minimum evidence required before claiming novelty

1. Search scholarly indexes (at minimum Crossref, PubMed where relevant, Google Scholar or OpenAlex, and CAB Abstracts/Web of Science/Scopus where accessible) using reproducible search strings.
2. Search GitHub, package indexes, research software registries, datasets and patents.
3. Record search dates, inclusion criteria, exclusions and closest competing systems.
4. Compare the proposed workflow against the strongest reproducible baseline.
5. Obtain plant-science and causal-inference expert review.
6. Demonstrate a measurable improvement in reproducibility, data integration, validity, transportability, interpretability or research time.

## References

- PlantCV documentation: https://docs.plantcv.org/en/latest/
- PlantCV project and vision: https://plantcv.org/about
- DoWhy documentation: https://www.pywhy.org/dowhy/main/getting_started/index.html
- DoWhy source repository: https://github.com/py-why/dowhy
- Murphy KM, Ludwig E, Gutierrez J, Gehan MA (2024). *Deep Learning in Image-Based Plant Phenotyping*. Annual Review of Plant Biology 75:771–795. https://doi.org/10.1146/annurev-arplant-070523-042828
- Shah DA, Sanjel S, Esker PD (2026). *Causal Inference in Plant Disease Contexts*. Annual Review of Phytopathology 64:473–492. https://doi.org/10.1146/annurev-phyto-011325-094447
- *Estimating Causal Effects With Observational Data: Guidelines for Agricultural and Applied Economists* (2025). https://doi.org/10.1111/1477-9552.70019
