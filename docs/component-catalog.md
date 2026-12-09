---
title: Component Catalog
description: Review public-safe Symbiotyc Cloud platform components, their source repositories, maturity and verification boundaries.
---

# Public Component Catalog

This page contains public-safe architectural components. Internal resource identifiers, provider account IDs, private endpoints and secret bindings are deliberately excluded.

| Component ID | Component | Sector | Public source | Maturity / evidence boundary |
|---|---|---|---|---|
| `component.cloud` | Symbiotyc Cloud foundation | Platform | [CLOUD](https://github.com/SYMBIOTYC/CLOUD) | Public repository initialized; Pages deployment pending verification |
| `component.group` | GROUP Compute Control Plane | Compute | [GROUP](https://github.com/SYMBIOTYC/GROUP) | Source repository exists; production execution lifecycle remains gated |
| `component.compute.classes` | Compute class contracts | Compute | [CLOUD-COMPUTE](https://github.com/SYMBIOTYC/CLOUD-COMPUTE) | Public contracts and CI; hosted CI is ephemeral |
| `component.cpu` | CPU worker class | Compute | [CLOUD-CPU](https://github.com/SYMBIOTYC/CLOUD-CPU) | Repository/CI evidence only; persistent worker not established |
| `component.vps` | VPS worker class | Compute | [CLOUD-VPS](https://github.com/SYMBIOTYC/CLOUD-VPS) | Repository/CI evidence only; persistent VPS not established |
| `component.ecosystem-registry` | Ecosystem Registry | Registry | [Ecosystem-Registry](https://github.com/SYMBIOTYC/Ecosystem-Registry) | Canonical public asset/repository registry |
| `component.plugins` | Public plugin workflow/runtime | Integration | [PLUGINS](https://github.com/SYMBIOTYC/PLUGINS) | Public source; individual integrations need independent auth/E2E verification |
| `component.amphetamin-mcp` | AMPHETAMIN MCP ingress | Integration | [GROUP](https://github.com/SYMBIOTYC/GROUP) | Worker deployment and GROUP/D1 bindings observed on 2026-12-09; three read-only tools are documented; authenticated external MCP E2E remains unverified |

## Component status requirements

A component entry must distinguish source existence, configured state, provider deployment, independent health and end-to-end verification. A repository URL alone proves only that the source repository exists.


## Machine-readable component catalog

See [catalog/components.yaml](../catalog/components.yaml) for stable component IDs, sector, canonical public source and maturity status.

## Provider resource inventory snapshot — 2026-12-09

A read-only provider API inventory observed the following aggregate resource counts across **two separately scoped linked Cloudflare profiles**. The profiles are kept separate in the private source registry; aggregation here is for public catalogue discovery only and does not imply shared ownership, billing scope or production readiness.

| Resource family | Observed count | Evidence boundary |
|---|---:|---|
| Worker scripts | **36** | 36/36 have a latest deployment record; deployment allocation is not health proof. |
| D1 databases | **10** | Provider metadata observed; schema inventories remain separate. |
| Workers KV namespaces | **17** | Namespace metadata observed; KV data was not enumerated. |
| Queues | **4** | All four report zero producers and one consumer total; event delivery is not established. |
| Durable Object namespaces | **2** | Namespace metadata and Worker bindings observed; runtime use is not E2E verified. |
| R2 buckets | **0 verified** | R2 is not enabled in either observed profile. |

The 36 Worker scripts have provider deployment records, with the latest deployment routing 100% to one version in each case. This is configuration evidence only: no independent health probes or authenticated end-to-end tests were performed as part of this inventory.

Internal resource names, account identifiers, private endpoints, secret-binding names and secret values are intentionally omitted from this public view. The detailed read-only snapshot and 50 typed Worker binding edges are maintained in the access-controlled Cloud Wiki. These provider-resource counts are separate from the Ecosystem Registry's 72 asset records and 86 repository metadata records.

Machine-readable public summary: [catalog/components.yaml](../catalog/components.yaml).