import pytest

from ecocausal.causal_graph import Variable
from ecocausal.data_model import (
    Observation,
    StudyMetadata,
    validate_observation,
    validate_observations,
)


@pytest.fixture
def study():
    return StudyMetadata(
        study_id="study-001",
        title="Illustrative maize water-response study",
        species="Zea mays",
        site="Research plot A",
        protocol="Weekly soil and plant measurements",
        data_license="CC-BY-4.0",
    )


@pytest.fixture
def variables():
    return {
        "soil_water": Variable(
            "soil_water", "Volumetric soil water content", "environment", "%"
        ),
        "plant_height": Variable(
            "plant_height", "Plant height", "growth", "cm"
        ),
    }


def make_observation(**overrides):
    values = {
        "observation_id": "obs-001",
        "study_id": "study-001",
        "plant_id": "plant-01",
        "plot_id": "plot-A",
        "variable_name": "soil_water",
        "value": 24.5,
        "unit": "%",
        "observed_at": "2026-12-01T09:30:00+03:00",
        "measurement_method": "Calibrated soil moisture probe",
        "source_reference": "field-log:page-1",
        "replicate_id": "rep-1",
    }
    values.update(overrides)
    return Observation(**values)


def test_accepts_valid_observation(study, variables):
    observation = make_observation()
    validate_observation(observation, study, variables)


def test_rejects_study_mismatch(study, variables):
    with pytest.raises(ValueError, match="does not match"):
        validate_observation(make_observation(study_id="other"), study, variables)


def test_rejects_unknown_variable(study, variables):
    with pytest.raises(ValueError, match="Unknown variable"):
        validate_observation(make_observation(variable_name="leaf_area"), study, variables)


def test_rejects_unit_mismatch(study, variables):
    with pytest.raises(ValueError, match="Unit mismatch"):
        validate_observation(make_observation(unit="cm"), study, variables)


def test_requires_timezone_aware_timestamp():
    with pytest.raises(ValueError, match="timezone offset"):
        make_observation(observed_at="2026-12-01T09:30:00")


@pytest.mark.parametrize("value", [float("nan"), float("inf"), float("-inf")])
def test_rejects_non_finite_values(value):
    with pytest.raises(ValueError, match="finite"):
        make_observation(value=value)


def test_rejects_duplicate_observation_ids(study, variables):
    first = make_observation()
    second = make_observation(plant_id="plant-02")
    with pytest.raises(ValueError, match="Duplicate observation_id"):
        validate_observations([first, second], study, variables)


def test_validates_batch_and_preserves_order(study, variables):
    first = make_observation()
    second = make_observation(
        observation_id="obs-002",
        variable_name="plant_height",
        value=35.0,
        unit="cm",
    )
    assert validate_observations([first, second], study, variables) == (first, second)


def test_rejects_empty_batch(study, variables):
    with pytest.raises(ValueError, match="At least one observation"):
        validate_observations([], study, variables)
