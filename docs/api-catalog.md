---
title: API Catalog
description: Browse source-observed Symbiotyc Cloud API routes, methods, side effects and evidence maturity without assuming unverified production availability.
---

# Symbiotyc Cloud API Catalog

**Snapshot:** 2026-12-09. **Base URL:** not published; no public production API base URL has been independently verified. **Authentication:** protected Control Plane routes remain source-observed with production auth unverified. The AMPHETAMIN MCP integration is provider-deployed with Access Managed OAuth configuration, but authenticated external protocol verification is still pending. Do not send requests to guessed hosts.

## Control Plane REST route inventory

The following seven routes were observed in the Control Plane source. Request/response schemas, public availability, rate limits and live authenticated behavior remain unverified.

| API ID | Method | Path | Side effect | Evidence status | Notes |
|---|---|---|---|---|---|
| `api.control.providers` | GET | `/v1/providers` | Read | Source-observed | Live authenticated request not verified |
| `api.control.resources` | GET | `/v1/resources` | Read | Source-observed | Live authenticated request not verified |
| `api.control.agents` | GET | `/v1/agents` | Read | Source-observed | Live authenticated request not verified |
| `api.control.quotas` | GET | `/v1/quotas` | Read | Source-observed | Live authenticated request not verified |
| `api.control.quotas_summary` | GET | `/v1/quotas/summary` | Read | Source-observed | Live authenticated request not verified |
| `api.control.scheduler_preview` | POST | `/v1/scheduler/preview` | Preview only | Source-observed | Does not reserve or dispatch compute |
| `api.control.failover_preview` | POST | `/v1/failover/preview` | Preview only | Source-observed | Does not execute failover |

## AMPHETAMIN MCP integration surface

| API ID | Method | Path | Transport | Auth boundary | Evidence status |
|---|---|---|---|---|---|
| `api.amphetamin.mcp` | POST | `/mcp` | MCP Streamable HTTP / JSON-RPC | Cloudflare Access Managed OAuth | Provider deployment observed; authenticated MCP E2E unverified |

The documented MCP tool surface is read-only and includes `group.health`, `compute_capabilities` and `compute_get_job`. This list is based on the source package contract; a live authenticated `initialize` and `tools/list` round-trip has not been verified. Request/response schemas and rate limits remain unknown. No submit, cancel or dispatch operation is documented. The public catalog intentionally omits a server hostname until public reachability is independently verified.

## Contract completeness

| Contract dimension | Current public documentation state |
|---|---|
| HTTP method and path | Seven source-observed Control Plane REST routes plus one provider-deployed MCP ingress |
| Production base URL | Unknown / intentionally omitted |
| Control Plane authentication | Protected deployment; complete production auth not verified |
| AMPHETAMIN authentication | Cloudflare Access Managed OAuth configured; authenticated external handshake not verified |
| Request schemas | Not yet published as verified schemas |
| Response schemas | Not yet published as verified schemas |
| Rate limits | Unknown |
| Idempotency | Not applicable to documented read-only MCP calls; preview POST semantics remain source-only |
| Runtime health | Not verified |
| Public availability | Not verified |

## OpenAPI

The [OpenAPI 3.1 route inventory](../openapi/symbiotyc-cloud-observed.openapi.yaml) is intentionally partial. It describes seven source-observed Control Plane REST routes and the AMPHETAMIN MCP surface with explicit evidence boundaries. Generic response objects do not represent complete response contracts. It omits server URLs because none is verified as public. It must not be used to generate production clients until the missing schema and authentication gates are closed.

## Proposed API domains (not deployed claims)

Future catalog sections may cover identity and policy, agent registry, compute jobs, worker lifecycle, artifact storage, knowledge search, audit and observability. They remain proposals until an owning source repository provides a contract and test evidence.

## Machine-readable catalog

The canonical public-safe route list is available at [catalog/apis.yaml](../catalog/apis.yaml). It preserves stable API IDs and status/auth/schema fields for agent consumers. The partial [OpenAPI document](../openapi/symbiotyc-cloud-observed.openapi.yaml) is maintained alongside this table.
