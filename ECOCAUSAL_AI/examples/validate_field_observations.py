"""Run a tiny synthetic field-data validation example.

The values are invented for software testing and are not plant-science evidence.
Run from the repository root after installing ECOCAUSAL_AI in editable mode:
    python ECOCAUSAL_AI/examples/validate_field_observations.py
"""
from ecocausal.causal_graph import Variable
from ecocausal.data_model import Observation, StudyMetadata, validate_observations


def main() -> None:
    study = StudyMetadata(
        study_id="synthetic-maize-demo",
        title="Synthetic maize soil-water demonstration",
        species="Zea mays",
        site="Synthetic site (not a real field)",
        protocol="Illustrative measurements only",
        data_license="CC0-1.0",
    )
    variables = {
        "soil_water": Variable(
            name="soil_water",
            description="Volumetric soil water content",
            domain="environment",
            unit="%",
        ),
        "plant_height": Variable(
            name="plant_height",
            description="Plant height",
            domain="growth",
            unit="cm",
        ),
    }
    observations = [
        Observation(
            observation_id="demo-001",
            study_id=study.study_id,
            plant_id="plant-001",
            plot_id="plot-01",
            variable_name="soil_water",
            value=24.5,
            unit="%",
            observed_at="2026-12-01T09:30:00+03:00",
            measurement_method="Synthetic value; no instrument used",
            source_reference="synthetic-example",
        ),
        Observation(
            observation_id="demo-002",
            study_id=study.study_id,
            plant_id="plant-001",
            plot_id="plot-01",
            variable_name="plant_height",
            value=31.2,
            unit="cm",
            observed_at="2026-12-01T09:35:00+03:00",
            measurement_method="Synthetic value; no instrument used",
            source_reference="synthetic-example",
        ),
    ]

    validated = validate_observations(observations, study, variables)
    print(f"Study: {study.title}")
    print(f"Validated observations: {len(validated)}")
    for record in validated:
        print(
            f"- {record.observation_id}: {record.variable_name} = "
            f"{record.value} {record.unit} at {record.observed_at}"
        )
    print("Validation only: no causal effect or biological conclusion was estimated.")


if __name__ == "__main__":
    main()
