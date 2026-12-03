---
title: Relationship Map
description: Explore typed relationships between Symbiotyc Cloud platform sectors, repositories and services, with explicit evidence states.
---

# Symbiotyc Cloud Relationship Map

Relationships are typed, directed edges. A documented architecture edge is not proof of active traffic.

| Relation ID | From | To | Relation type | Evidence state |
|---|---|---|---|---|
| `edge.amphetamin.group` | AMPHETAMIN MCP | GROUP | Compute intent submission | Documented architecture; production dispatch not verified |
| `edge.group.compute-classes` | GROUP | Compute class repositories | Worker coordination contract | Source/documentation relationship |
| `edge.cloud.ecosystem-registry` | CLOUD | Ecosystem Registry | Public catalog reference | Public repository links |
| `edge.cloud.docs` | CLOUD | GitHub Pages | Static documentation publication | Workflow configured in source; deployment pending |
| `edge.wiki.public-mirror` | Private Cloud Wiki | Public API Wiki | Sanitized documentation mirror | Policy/architecture only; private data must pass allowlist |

## Required edge fields

`relation_id`, `from_component_id`, `to_component_id`, `relation_type`, `mechanism`, `status`, `observed_at`, `source_ref`, `confidence`, `verification_method`.

Never infer a runtime edge from a README link alone. Use provider binding readback, source manifests or authenticated end-to-end evidence, and retain the exact evidence class.


## Machine-readable relationship catalog

See [catalog/relations.yaml](../catalog/relations.yaml). The file uses stable component IDs and is checked for valid source/target references by CI.
