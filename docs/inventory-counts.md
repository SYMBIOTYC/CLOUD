---
title: SYMBIOTYC Cloud inventory counts
description: Dated public summary of repository, asset, TechMap and provider inventory counts with evidence boundaries.
---

# SYMBIOTYC Cloud inventory counts

**Snapshot:** 2026-12-09  
**Publication:** aggregate-only, sanitized public summary  
**Canonical sources:** private Cloud Wiki TechMap and the Ecosystem Registry

## Why the numbers differ

The platform has several inventories with different counting units. They are not interchangeable and must not be summed into one headline number.

| Inventory | Count | What is counted |
|---|---:|---|
| GitHub repository registry | 86 | Repository metadata records, snapshot 2026-12-03 |
| Ecosystem asset registry | 72 | Asset records, snapshot 2026-12-03 |
| Public Cloud catalog | 14 components | Curated, public-safe component entries |
| Private TechMap components table | 101 rows | Provider resources plus profile, resource-family, summary, repository, service and architecture records |
| Private TechMap parameters | 49 rows | Parameters and observations; five runtime-smoke rows are stale historical evidence |
| Private TechMap relations | 57 rows | 50 typed provider binding edges plus seven architecture/documentation relationships |
| Private TechMap APIs | 10 rows | Seven control-plane route records plus three integration MCP surface records |
| Private TechMap agents | 22 rows | 21 proposed roles and one blocked role; none authorized |

Sources: [Ecosystem Registry](https://github.com/SYMBIOTYC/Ecosystem-Registry), [TechMap index](https://github.com/SYMBIOTYC/SYMBIOTYC-CLOUD-WIKI/blob/main/registry/techmap/README.md).

## Provider inventory observed on 2026-12-09

Two linked Cloudflare profiles were inventoried independently. The resource counts are:

| Resource class | Count |
|---|---:|
| Worker scripts | 36 |
| D1 databases | 10 |
| KV namespaces | 17 |
| Queues | 4 |
| Durable Object namespaces | 2 |
| Typed binding edges | 50 |

All 36 Worker scripts had a latest deployment record, with 100% of traffic allocated to one version for each listed Worker. This is deployment/allocation metadata only: health and end-to-end behavior were not checked. The four observed Queues had zero producers, so event delivery is not established. R2 was not enabled in either profile.

See the [dated provider inventory audit](https://github.com/SYMBIOTYC/SYMBIOTYC-CLOUD-WIKI/blob/main/docs/cloudflare-live-resource-inventory-2026-12-09.md).

## Counting and evidence rules

- Repository records are not products or running services.
- Asset records are not provider resources.
- TechMap rows include aggregate and descriptive records; 101 rows does not mean 101 unique products.
- A deployed Worker or a 100% traffic allocation does not prove endpoint health, SLO compliance, authenticated behavior or E2E acceptance.
- A catalog entry does not grant authorization. All 22 agent records currently have `not_authorized` state.
- The two Cloudflare profiles are kept separate; access to a profile does not establish ownership by the same legal entity or product group.
- Public exports contain aggregate counts only. Resource identifiers, private hostnames, secrets and detailed private implementation data remain in the access-controlled Wiki.

The machine-readable version is [`catalog/inventory-summary.yaml`](../catalog/inventory-summary.yaml).
