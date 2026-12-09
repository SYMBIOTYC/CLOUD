---
title: Relationship Map
description: Explore typed relationships between Symbiotyc Cloud platform sectors, repositories and services, with explicit evidence states.
---

# Symbiotyc Cloud Relationship Map

Relationships are typed, directed edges. A documented architecture edge or configured provider binding is not proof of active traffic.

| Relation ID | From | To | Relation type | Evidence state |
|---|---|---|---|---|
| `edge.amphetamin.group` | AMPHETAMIN MCP | GROUP | Service Binding | Configured Worker Service Binding observed 2026-12-09; runtime calls and compute dispatch remain unverified |
| `edge.group.compute-classes` | GROUP | Compute class repositories | Worker coordination contract | Source/documentation relationship; persistent capacity unverified |
| `edge.cloud.ecosystem-registry` | CLOUD | Ecosystem Registry | Public catalog reference | Public repository links |
| `edge.cloud.docs` | CLOUD | GitHub Pages | Static documentation publication | Workflow succeeded 2026-12-09; independent HTTP reachability remains unverified |
| `edge.cloud.amphetamin-api` | CLOUD | AMPHETAMIN MCP | Public API catalog entry | API surface documented; authenticated external MCP E2E remains unverified |

## Public/private topology boundary

The public relationship map contains curated documentation and architecture edges only. The detailed provider inventory contains 50 typed Worker binding edges; internal resource names and binding topology remain in the access-controlled source registry and are not copied into this public graph.

## Required edge fields

`relation_id`, `from_component_id`, `to_component_id`, `relation_type`, `mechanism`, `status`, `observed_at`, `source_ref`, `confidence`, `verification_method`.

Never infer a runtime edge from a README link alone. Use provider binding read-back, source manifests or authenticated end-to-end evidence, and retain the exact evidence class.

## Machine-readable relationship catalog

See [catalog/relations.yaml](../catalog/relations.yaml). The file uses stable component IDs and is checked for valid source/target references by CI.
