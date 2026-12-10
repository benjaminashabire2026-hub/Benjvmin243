"""Study metadata and provenance-aware plant observations.

Validation protects data integrity; it does not establish biological validity
or causal identification.
"""
from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime
import math
from typing import Iterable, Mapping

from .causal_graph import Variable


@dataclass(frozen=True)
class StudyMetadata:
    """Minimum context needed to interpret a set of observations."""

    study_id: str
    title: str
    species: str
    site: str
    protocol: str
    data_license: str

    def __post_init__(self) -> None:
        for field_name in ("study_id", "title", "species", "site", "protocol", "data_license"):
            if not getattr(self, field_name).strip():
                raise ValueError(f"{field_name} must not be empty.")


@dataclass(frozen=True)
class Observation:
    """One numeric measurement with its collection and provenance metadata."""

    observation_id: str
    study_id: str
    plant_id: str
    plot_id: str
    variable_name: str
    value: float
    unit: str
    observed_at: str
    measurement_method: str
    source_reference: str
    replicate_id: str | None = None

    def __post_init__(self) -> None:
        required = (
            "observation_id",
            "study_id",
            "plant_id",
            "plot_id",
            "variable_name",
            "unit",
            "observed_at",
            "measurement_method",
            "source_reference",
        )
        for field_name in required:
            if not getattr(self, field_name).strip():
                raise ValueError(f"{field_name} must not be empty.")
        if isinstance(self.value, bool) or not isinstance(self.value, (int, float)):
            raise ValueError("Observation value must be numeric.")
        if not math.isfinite(self.value):
            raise ValueError("Observation value must be finite.")
        try:
            timestamp = datetime.fromisoformat(self.observed_at.replace("Z", "+00:00"))
        except ValueError as exc:
            raise ValueError("observed_at must be a valid ISO 8601 timestamp.") from exc
        if timestamp.tzinfo is None or timestamp.utcoffset() is None:
            raise ValueError("observed_at must include a timezone offset.")


def validate_observation(
    observation: Observation,
    study: StudyMetadata,
    variables: Mapping[str, Variable],
) -> None:
    """Check study membership and variable/unit consistency for one record."""
    if observation.study_id != study.study_id:
        raise ValueError("Observation study_id does not match the supplied study.")
    if observation.variable_name not in variables:
        raise ValueError(f"Unknown variable: {observation.variable_name}")
    expected_unit = variables[observation.variable_name].unit
    if expected_unit is None:
        raise ValueError(
            f"Variable {observation.variable_name} has no declared unit; "
            "define one before validating numeric observations."
        )
    if observation.unit != expected_unit:
        raise ValueError(
            f"Unit mismatch for {observation.variable_name}: "
            f"expected {expected_unit!r}, received {observation.unit!r}."
        )


def validate_observations(
    observations: Iterable[Observation],
    study: StudyMetadata,
    variables: Mapping[str, Variable],
) -> tuple[Observation, ...]:
    """Validate a batch and return an immutable tuple in its original order."""
    records = tuple(observations)
    if not records:
        raise ValueError("At least one observation is required.")
    seen_ids: set[str] = set()
    for record in records:
        if record.observation_id in seen_ids:
            raise ValueError(f"Duplicate observation_id: {record.observation_id}")
        seen_ids.add(record.observation_id)
        validate_observation(record, study, variables)
    return records
