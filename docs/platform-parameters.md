---
title: Platform Parameters
description: Reference the documentation toolchain and read-only Cloudflare provider inventory for Symbiotyc Cloud, with explicit evidence boundaries.
---

# Public Platform Parameters

## Documentation toolchain

| Parameter ID | Name | Value | Evidence |
|---|---|---|---|
| `docs.engine.docusaurus` | Docusaurus | 3.10.2 | Pinned dependency |
| `docs.search.local` | Local search plugin | 0.55.3 | Pinned package release |
| `docs.runtime.node` | Node.js minimum | >=20 | Upstream Docusaurus engine requirement |
| `docs.openapi.version` | OpenAPI | 3.1.0 | Spec version used by route inventory |

## Cloudflare provider inventory — 2026-12-09

A read-only provider API read-back confirmed the resource counts below across two separately scoped linked profiles. The profiles are not merged into one ownership or billing scope.

| Resource / parameter | Observed value | Evidence boundary |
|---|---:|---|
| Linked profile scopes | 2 | Scopes are kept separate; common ownership is not inferred |
| Total provider resources | **69** | Derived sum of 36 Workers + 10 D1 + 17 KV + 4 Queues + 2 Durable Object namespaces |
| Worker scripts | **36** | 36/36 have a latest deployment record; this is not health proof |
| D1 databases | **10** | Provider metadata only; no row data was read |
| Workers KV namespaces | **17** | Namespace metadata only; no KV values were read |
| Queues | **4** | All four report zero producers and one consumer total; delivery is not established |
| Durable Object namespaces | **2** | Namespace metadata and bindings observed; runtime use is not E2E verified |
| R2 | **Not enabled** | No R2 buckets are counted in either profile |
| Typed Worker binding edges | **50** | Aggregate count only; internal resource names and edges remain private |

All 36 latest Worker deployment records route 100% of traffic to one version. This proves provider deployment/allocation metadata only, not endpoint reachability, health, SLO compliance, authenticated behavior or end-to-end acceptance. No runtime health probes were run for this inventory.

The **69 resources** and **50 binding edges** are infrastructure counts. They must not be added to repository, product, asset or production-service counts. A provider resource can support multiple products, and a deployed Worker is not necessarily a production service.

Machine-readable source: [catalog/platform-parameters.yaml](../catalog/platform-parameters.yaml). The private source registry retains detailed resource inventory and binding topology; this page exposes only aggregated, sanitized values.

The public site build uses Node.js 22 on GitHub-hosted Ubuntu runners. These runners are ephemeral CI capacity, not persistent Symbiotyc compute.
