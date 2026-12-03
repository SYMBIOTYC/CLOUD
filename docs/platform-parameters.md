---
title: Platform Parameters
description: Reference the Docusaurus, local search, Node.js and OpenAPI parameters that define the Symbiotyc Cloud documentation toolchain.
---

# Public Documentation Platform Parameters

These parameters describe the documentation toolchain, not production compute infrastructure.

| Parameter ID | Name | Value | Evidence |
|---|---|---|---|
| docs.engine.docusaurus | Docusaurus | 3.10.2 | Pinned stable dependency |
| docs.search.local | Local search plugin | 0.55.3 | Pinned package release |
| docs.runtime.node | Node.js | >=20 | Upstream Docusaurus engine requirement |
| docs.openapi.version | OpenAPI | 3.1.0 | Spec version used by route inventory |

Machine-readable source: [catalog/platform-parameters.yaml](../catalog/platform-parameters.yaml).

The current public site build uses Node.js 22 on GitHub-hosted Ubuntu runners. These runners are ephemeral CI capacity, not persistent Symbiotyc compute.
