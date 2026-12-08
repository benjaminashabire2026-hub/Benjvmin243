import pytest

from ecocausal.causal_graph import CausalEdge, CausalGraph, Variable


def variables():
    return [
        Variable("soil_water", "Soil water availability", "environment", "%"),
        Variable("stomatal_conductance", "Stomatal conductance", "physiology", "mol m-2 s-1"),
        Variable("biomass", "Plant biomass", "growth", "g"),
    ]


def test_builds_dag_and_finds_ancestors():
    graph = CausalGraph(
        variables(),
        [
            CausalEdge("soil_water", "stomatal_conductance", "Physiological hypothesis"),
            CausalEdge("stomatal_conductance", "biomass", "Growth pathway hypothesis"),
        ],
    )
    assert set(graph.ancestors_of("biomass")) == {
        "soil_water",
        "stomatal_conductance",
    }


def test_rejects_cycle():
    with pytest.raises(ValueError, match="directed acyclic"):
        CausalGraph(
            variables(),
            [
                CausalEdge("soil_water", "stomatal_conductance", "Hypothesis"),
                CausalEdge("stomatal_conductance", "soil_water", "Alternative hypothesis"),
            ],
        )


def test_rejects_unknown_variable():
    with pytest.raises(ValueError, match="unknown variable"):
        CausalGraph(
            variables(),
            [CausalEdge("rainfall", "biomass", "Hypothesis")],
        )


def test_requires_edge_rationale():
    with pytest.raises(ValueError, match="explicit rationale"):
        CausalEdge("soil_water", "biomass", " ")


def test_rejects_self_loop():
    with pytest.raises(ValueError, match="Self-causation"):
        CausalEdge("biomass", "biomass", "Invalid self-loop")
