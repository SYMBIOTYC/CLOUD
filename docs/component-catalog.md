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

## Component status requirements

A component entry must distinguish source existence, configured state, provider deployment, independent health and end-to-end verification. A repository URL alone proves only that the source repository exists.


## Machine-readable component catalog

See [catalog/components.yaml](../catalog/components.yaml) for stable component IDs, sector, canonical public source and maturity status.
