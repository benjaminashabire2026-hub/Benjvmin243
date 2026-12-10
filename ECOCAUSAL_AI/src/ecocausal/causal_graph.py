"""Minimal DAG representation with explicit assumption provenance.

This module validates graph structure only. It does not infer causal direction,
identify causal effects, or establish biological mechanisms.
"""
from __future__ import annotations

from dataclasses import dataclass
from typing import Iterable

import networkx as nx


@dataclass(frozen=True)
class Variable:
    """A measured or conceptual variable in a research model."""

    name: str
    description: str
    domain: str
    unit: str | None = None

    def __post_init__(self) -> None:
        if not self.name.strip():
            raise ValueError("Variable name must not be empty.")
        if not self.domain.strip():
            raise ValueError("Variable domain must not be empty.")


@dataclass(frozen=True)
class CausalEdge:
    """A hypothesized directed relationship and its justification."""

    cause: str
    effect: str
    rationale: str
    evidence_reference: str | None = None
    status: str = "hypothesis"

    def __post_init__(self) -> None:
        if self.cause == self.effect:
            raise ValueError("Self-causation is not allowed.")
        if not self.rationale.strip():
            raise ValueError("Every edge requires an explicit rationale.")
        if self.status not in {"hypothesis", "supported", "established", "unverified"}:
            raise ValueError("Unsupported evidence status.")


class CausalGraph:
    """A directed acyclic graph of explicitly stated causal assumptions."""

    def __init__(
        self,
        variables: Iterable[Variable],
        edges: Iterable[CausalEdge] = (),
    ) -> None:
        self.variables = {variable.name: variable for variable in variables}
        if not self.variables:
            raise ValueError("At least one variable is required.")
        self.edges = list(edges)
        self._graph = nx.DiGraph()
        self._graph.add_nodes_from(self.variables)

        for edge in self.edges:
            if edge.cause not in self.variables or edge.effect not in self.variables:
                raise ValueError(
                    f"Edge references an unknown variable: {edge.cause} -> {edge.effect}"
                )
            self._graph.add_edge(edge.cause, edge.effect)

        if not nx.is_directed_acyclic_graph(self._graph):
            raise ValueError("Causal assumptions must form a directed acyclic graph (DAG).")

    @property
    def nodes(self) -> tuple[str, ...]:
        return tuple(self._graph.nodes)

    @property
    def directed_edges(self) -> tuple[tuple[str, str], ...]:
        return tuple(self._graph.edges)

    def ancestors_of(self, variable: str) -> tuple[str, ...]:
        """Return upstream graph nodes; this is graph traversal, not causal proof."""
        if variable not in self._graph:
            raise KeyError(variable)
        return tuple(nx.ancestors(self._graph, variable))
