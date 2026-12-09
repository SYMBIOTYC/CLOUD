---
title: Component Catalog
description: Review public-safe Symbiotyc Cloud platform components, their source repositories, maturity and verification boundaries.
---

# Public Component Catalog

This page contains public-safe architectural components. Internal resource identifiers, provider account IDs, private endpoints and secret bindings are deliberately excluded.

| Component ID | Component | Sector | Public source | Maturity / evidence boundary |
|---|---|---|---|---|
| `component.cloud` | Symbiotyc Cloud foundation | Platform | [CLOUD](https://github.com/SYMBIOTYC/CLOUD) | Public repository initialized; publication and live API reachability are separate checks |
| `component.public-api-wiki` | Symbiotyc Cloud API Wiki | Knowledge | [CLOUD](https://github.com/SYMBIOTYC/CLOUD) | Documentation source and GitHub Pages workflow; independent HTTP reachability remains separately verified |
| `component.group` | GROUP Compute Control Plane | Compute | [GROUP](https://github.com/SYMBIOTYC/GROUP) | Source and provider deployment records exist; production dispatch remains gated |
| `component.compute-classes` | Compute class contracts | Compute | [CLOUD-COMPUTE](https://github.com/SYMBIOTYC/CLOUD-COMPUTE) | Public contracts and CI; hosted CI is ephemeral |
| `component.cpu` | CPU worker class | Compute | [CLOUD-CPU](https://github.com/SYMBIOTYC/CLOUD-CPU) | Repository/CI evidence only; persistent worker not established |
| `component.vps` | VPS worker class | Compute | [CLOUD-VPS](https://github.com/SYMBIOTYC/CLOUD-VPS) | Repository/CI evidence only; persistent VPS not established |
| `component.ecosystem-registry` | Ecosystem Registry | Registry | [Ecosystem-Registry](https://github.com/SYMBIOTYC/Ecosystem-Registry) | Canonical public asset/repository registry |
| `component.plugins` | Public plugin workflow/runtime | Integration | [PLUGINS](https://github.com/SYMBIOTYC/PLUGINS) | Public source; individual integrations need independent auth/E2E verification |
| `component.amphetamin-mcp` | AMPHETAMIN MCP ingress | Integration | [GROUP](https://github.com/SYMBIOTYC/GROUP) | Worker deployment and GROUP/D1 bindings observed on 2026-12-09; authenticated external MCP E2E remains unverified |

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

## Ecosystem and inventory count scopes

The public Cloud component catalog is a curated architecture view, not a complete list of repositories, products, deployed services or provider resources. Its machine-readable file currently contains 14 component/resource-family records; these describe selected platform building blocks and aggregate Cloudflare resource families.

The separately maintained [Ecosystem Registry](https://github.com/SYMBIOTYC/Ecosystem-Registry/blob/main/registry/counts.md) uses different counting scopes:

| Inventory | Count | Snapshot / interpretation |
|---|---:|---|
| Repository metadata records | **86** | 2026-12-03; owner-scoped records, including repositories outside the SYMBIOTYC organization and two external catalog sources |
| Asset records | **72** | 2026-12-03; typed ecosystem records, not a repository or provider-resource count |
| Product records | **9** | 2026-12-03; deduplicated product-family records |
| Independently verified production services | **0** | 2026-12-03 registry snapshot; this is an evidence status, not a claim that no source code or deployments exist |
| Selected Cloudflare resource families | **36 Workers, 10 D1, 17 KV, 4 Queues, 2 Durable Object namespaces** | Read-only provider inventory, 2026-12-09, across two separately scoped profiles; R2 is not enabled in either profile |

The earlier **85 repository** figure was the prior registry snapshot. The 2026-12-03 snapshot records **86**, after `SYMBIOTYC/company-history` was added. These 86 records must not be described as 86 SYMBIOTYC-owned products: the Registry preserves owner scope and external catalog-source boundaries.

These values are intentionally not added together: `86 repositories ≠ 72 assets ≠ Cloudflare resource counts ≠ verified production services`. Provider resource counts are infrastructure metadata, and 100% deployment allocation is not a health check or end-to-end acceptance result. See the [Registry counting rules](https://github.com/SYMBIOTYC/Ecosystem-Registry/blob/main/registry/taxonomy.md) before comparing totals.
