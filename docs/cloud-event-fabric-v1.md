---
title: Cloud Event Fabric v1
description: Versioned event envelope, append-only ledger semantics, scoped access controls and deployment readiness for Symbiotyc Cloud.
---

# Cloud Event Fabric v1

**Status:** The v1 event contract is published and its D1 domain store is implemented in the private Cloud source repository. No public event-ingress or event-read endpoint is enabled yet.

Cloud Event Fabric is the return channel for service-originated outcomes. It is intended to let an authorized caller retrieve the same operation status, completion receipt, failure, cancellation result or artifact reference that a service produced.

## Bidirectional flow

```text
ChatGPT / client
    -> authorized MCP or API gateway
    -> service adapter
    -> worker or service operation

worker or service
    -> authenticated event producer
    -> Cloud Event Fabric
    -> scoped event reader
    -> MCP or API gateway
    -> ChatGPT / client
```

The event ledger is the return path; it is not a task dispatcher, remote-command endpoint, or authorization system.

## Event envelope

The canonical JSON Schema is [cloud-event-envelope.v1.schema.json](../contracts/cloud-event-envelope.v1.schema.json).

Required fields:

| Field | Meaning |
|---|---|
| `schemaVersion` | Contract version: `symbiotyc.event.v1` |
| `eventId` | Stable UUID reused across retries |
| `tenantId` / `projectId` | Event scope; checked against trusted scope from the authenticated producer |
| `sourceId` | Stable service or integration identity |
| `eventType` | Dotted event name, such as `remote.device.heartbeat` |
| `idempotencyKey` | Stable source key for retries of one event |
| `occurredAt` | Source event timestamp |
| `payload` | Bounded JSON object |

Optional field: `correlationId` (UUID). Unknown envelope fields are rejected. Payloads are limited to 64 KiB; large files and secrets must be represented by authorized artifact references, not embedded in event bodies.

## Store semantics

The private reference implementation provides:

- append-only event records with an ordered database sequence;
- unique event IDs and source-scoped idempotency keys;
- canonical SHA-256 digest checks, so an exact retry returns the original event while changed content under the same identity is rejected;
- tenant/project-scoped reads and bounded sequence pagination;
- a 30-day default retention window, configurable within the implementation's supported range.

These are storage-layer guarantees. They do not imply exactly-once execution across external services. Producers must use stable IDs and consumers must tolerate replay.

## Security requirements

The transport layer must authenticate the producer before calling the store. It must derive tenant and project scope from the authenticated service identity and pass that scope separately; caller-supplied envelope fields are not authorization.

Before an ingress or read API is enabled, the implementation must provide:

1. a private service-binding or signed service-identity boundary;
2. least-privilege producer identities and explicit source capabilities;
3. server-derived tenant/project scope and cross-tenant isolation tests;
4. replay-safe ingestion, bounded reads and audit telemetry;
5. a verified event round trip from a source service through the ledger to an authorized client.

## Deployment state

The event schema and storage implementation are source-controlled. The production D1 migration has not been applied, no event transport route is enabled, no service producer is bound, and no ChatGPT-facing event-read tool is advertised. Do not treat proposed future routes as available APIs.

Compute dispatch, browser mutations, device commands and GPU execution remain separate capabilities with independent authorization and validation gates.
