---
title: Symbiotyc Cloud API Wiki
slug: /
---

# Symbiotyc Cloud API Wiki

A public, searchable catalog of Symbiotyc Cloud platform interfaces, agent roles, components, and architectural relationships.

<div className="statusNote">

**Publication status (2026-12-02):** GitHub Actions build, catalog validation, artifact upload and GitHub Pages deployment all completed successfully in [workflow run #6](https://github.com/SYMBIOTYC/CLOUD/actions/runs/46929938564). Independent HTTP reachability of the public URL has not yet been confirmed. Live API route availability is a separate, unverified gate.

</div>

## Start here

- [API Catalog](./api-catalog) — route inventory and contract maturity.
- [Agent Catalog](./agent-catalog) — agent roles, capabilities, and authorization boundaries.
- [Component Catalog](./component-catalog) — public platform building blocks and implementation status.
- [Relationship Map](./relationship-map) — typed relationships between platform sectors.
- [Evidence Model](./evidence-model) — how to interpret observed, configured, deployed, healthy, and E2E-verified states.

## Documentation principles

1. Search the catalog before repeating platform discovery.
2. Every parameter and relationship must carry a stable ID, timestamp, source, and status.
3. Distinguish source-observed contracts from live, authenticated, end-to-end verified behavior.
4. Never publish secrets, customer data, private hostnames, internal credentials, or private operational details.
5. Unknown values remain unknown; proposed interfaces are not presented as deployed APIs.

## Canonical sources

- [Public CLOUD repository](https://github.com/SYMBIOTYC/CLOUD) — this documentation source.
- [Ecosystem Registry](https://github.com/SYMBIOTYC/Ecosystem-Registry) — canonical public asset and repository metadata.
- [GROUP](https://github.com/SYMBIOTYC/GROUP) — compute control-plane source.
- [CLOUD-COMPUTE](https://github.com/SYMBIOTYC/CLOUD-COMPUTE), [CLOUD-CPU](https://github.com/SYMBIOTYC/CLOUD-CPU), [CLOUD-VPS](https://github.com/SYMBIOTYC/CLOUD-VPS) — compute class contracts and repository CI.

The private operations Wiki remains the source for restricted implementation evidence. This public site is an intentionally limited mirror, not a replacement.


## Machine-readable TechMap

The public, read-only catalog index is generated during every site build: [TechMap lookup contract](./techmap-lookup) · [JSON index](./techmap/index.json). Agents should query stable IDs and sectors before repeating external discovery. The public index is not an authorization source.
