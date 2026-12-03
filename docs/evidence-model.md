---
title: Evidence and Status Model
description: Learn how Symbiotyc Cloud distinguishes proposed, observed, configured, deployed, healthy and end-to-end verified platform states.
---

# Evidence and Status Model

| Status | Meaning | Minimum evidence |
|---|---|---|
| `proposed` | Target design only | Reviewed architecture/specification |
| `observed` | Source/provider inventory returned an entity or route | Timestamped source/API readback |
| `configured` | A binding, manifest or workflow is present | Configuration readback |
| `deployed` | Provider reports a deployed version/resource | Provider deployment readback |
| `healthy` | Independent health probe succeeded | Timestamped probe tied to exact endpoint/version |
| `e2e_verified` | Real operation completed and result was checked | Test/run ID, assertions and artifact/result evidence |
| `blocked` | A required dependency or policy gate prevents use | Explicit blocker and source |
| `unverified` | Evidence is missing or unavailable | Unknown state retained; no inference |
| `stale` | Evidence exceeded its freshness TTL | Last observation retained with stale marker |
| `retired` | Component is intentionally decommissioned | Approved change and final state evidence |

## Rules

- Source code is not runtime proof.
- CI is not persistent compute proof.
- A 100% traffic allocation is not health proof.
- CORS/Origin validation is not authentication.
- A route in source is not a publicly reachable API.
- A backup manifest is not a successful restore.
- A preview response is not a production action.
- Missing data is never interpreted as success.

Every catalog row must link to a source and include an observation timestamp. Revalidate time-sensitive data before using it for operational decisions.


## Public documentation parameter baseline

See [catalog/platform-parameters.yaml](../catalog/platform-parameters.yaml) for the pinned documentation engine, local-search plugin, Node.js minimum and OpenAPI version. Runtime infrastructure parameters remain in the restricted TechMap unless explicitly approved for public release.
