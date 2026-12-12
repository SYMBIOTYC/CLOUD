---
title: Symbiotyc Cloud API Wiki
slug: /
description: Searchable public reference for Symbiotyc Cloud APIs, agent roles, platform components, architecture and evidence states.
---

# Symbiotyc Cloud API Wiki

A public, searchable catalog of Symbiotyc Cloud platform interfaces, agent roles, components, and architectural relationships.

<div className="statusNote">

**Publication status (2026-12-12):** GitHub Actions catalog validation, OpenAPI/redaction checks, Docusaurus build and GitHub Pages deployment succeeded in [workflow run #99](https://github.com/SYMBIOTYC/CLOUD/actions/runs/49021185860). Independent fetches confirmed the public homepage and TechMap lookup page are reachable; the static index returned schema 1.0 JSON with 57 records. Live API route availability and authenticated runtime behavior remain separate, unverified gates.

</div>

## Start here

- [Provider resource inventory](./component-catalog#provider-resource-inventory-snapshot--2026-12-09) — sanitized Cloudflare resource counts with health and ownership boundaries.
- [Ecosystem and inventory count scopes](./component-catalog#ecosystem-and-inventory-count-scopes) — repository, asset, product, production-service and provider-resource totals.
- [API Catalog](./api-catalog) — route inventory and contract maturity.
- [Agent Catalog](./agent-catalog) — agent roles, capabilities, and authorization boundaries.
- [Component Catalog](./component-catalog) — public platform building blocks and implementation status.
- [Relationship Map](./relationship-map) — typed relationships between platform sectors.
- [Evidence Model](./evidence-model) — how to interpret observed, configured, deployed, healthy, and E2E-verified states.
- [TechMap Static Lookup](./techmap-lookup) — machine-readable read-only index for agents and integrations.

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
