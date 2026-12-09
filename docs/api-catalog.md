---
title: API Catalog
description: Browse source-observed Symbiotyc Cloud API routes, methods, side effects and evidence maturity without assuming unverified production availability.
---

# Symbiotyc Cloud API Catalog

**Snapshot:** 2026-12-09. **Base URL:** not published; no public production API base URL has been independently verified. **Authentication:** protected control-plane routes are documented in source, but the production auth binding is not verified as complete. Do not send requests to guessed hosts.

## Source-observed route inventory

The following routes were observed in the control-plane source inventory. Request/response schemas, public availability, rate limits and live authenticated behavior remain unverified unless explicitly stated.

| API ID | Method | Path | Side effect | Evidence status | Notes |
|---|---|---|---|---|---|
| `api.control.providers` | GET | `/v1/providers` | Read | Source-observed | Live authenticated request not verified |
| `api.control.resources` | GET | `/v1/resources` | Read | Source-observed | Live authenticated request not verified |
| `api.control.agents` | GET | `/v1/agents` | Read | Source-observed | Live authenticated request not verified |
| `api.control.quotas` | GET | `/v1/quotas` | Read | Source-observed | Live authenticated request not verified |
| `api.control.quotas_summary` | GET | `/v1/quotas/summary` | Read | Source-observed | Live authenticated request not verified |
| `api.control.scheduler_preview` | POST | `/v1/scheduler/preview` | Preview only | Source-observed | Does not reserve or dispatch compute |
| `api.control.failover_preview` | POST | `/v1/failover/preview` | Preview only | Source-observed | Does not execute failover |


## MCP integration surfaces

These are distinct service endpoints, not additional REST control-plane routes. All use the MCP JSON-RPC endpoint path `/mcp`; service identity and authentication boundary differ. No public base URL is published here.

| API ID | Service | Method / path | Authentication boundary | Evidence status | Scope |
|---|---|---|---|---|---|
| `api.amphetamin.mcp` | AMPHETAMIN MCP | POST `/mcp` | Cloudflare Access Managed OAuth / DCR | Worker and bindings observed; authenticated roundtrip unverified | Read-only: `group.health`, `compute_capabilities`, `compute_get_job` |
| `api.remoteview.production.mcp` | RemoteView production MCP | POST `/mcp` | RemoteView session and agent credentials behind secure ingress | Public edge health and anonymous rejection verified; authenticated tools and device E2E pending | Operation-scoped remote management |
| `api.remoteview.oauth.staging.mcp` | RemoteView OAuth staging MCP | POST `/mcp` | Cloudflare Access Managed OAuth JWT | Configuration and upstream binding observed; external OAuth and authenticated MCP E2E unverified | Staging only; separate from owner-device enrollment |

The 2026-12-09 public-edge smoke verified RemoteView edge identity/version and rejected anonymous MCP initialization with HTTP 401. It did **not** verify an authenticated MCP handshake, tool discovery, device pairing, heartbeat freshness or `system_info`. Browser Remote MCP separately passed health, initialize, ping and `tools/list` with eight advertised tools; no host action or device access was invoked.

## Contract completeness

| Contract dimension | Current public documentation state |
|---|---|
| HTTP method and path | Source-observed for the seven routes above |
| Production base URL | Unknown / intentionally omitted |
| Authentication mechanism | Protected deployment; complete production auth not verified |
| Request schemas | Not yet published as verified schemas |
| Response schemas | Not yet published as verified schemas |
| Rate limits | Unknown |
| Idempotency | Unknown for preview POST routes |
| Runtime health | Not verified |
| Public availability | Not verified |

## OpenAPI

The [OpenAPI 3.1 route inventory](../openapi/symbiotyc-cloud-observed.openapi.yaml) is intentionally a partial source map. Generic response objects do not represent a complete response contract. It omits a server URL because none is verified as public. It must not be used to generate production clients until the missing schema and authentication gates are closed.

## Proposed API domains (not deployed claims)

Future catalog sections may cover identity and policy, agent registry, compute jobs, worker lifecycle, artifact storage, knowledge search, audit and observability. They remain proposals until an owning source repository provides a contract and test evidence.


## Machine-readable catalog

The canonical public-safe route list is available at [catalog/apis.yaml](../catalog/apis.yaml). It preserves stable API IDs and status/auth/schema fields for agent consumers. The partial [OpenAPI document](../openapi/symbiotyc-cloud-observed.openapi.yaml) is maintained alongside this table.
