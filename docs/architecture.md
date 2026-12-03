---
title: Platform Architecture
description: Understand the Symbiotyc Cloud logical planes, platform responsibilities and implementation maturity across control, execution and knowledge.
---

# Symbiotyc Cloud Platform Architecture

## Logical planes

| Plane | Responsibility | Maturity statement |
|---|---|---|
| Control Intelligence | Inventory, policy, identity, quotas, scheduling decisions, audit and reconciliation | Target architecture; some read and preview surfaces are source-observed |
| Execution Intelligence | Worker classes, isolated execution, leases, results and artifact manifests | Contracts and repositories exist; persistent worker capacity is not established by hosted CI |
| Knowledge Intelligence | Searchable TechMap, API catalog, agent registry, evidence and freshness | Catalog design and public documentation are being established |
| Integration Intelligence | MCP/API adapters and typed tool invocations | Individual integrations have separate authorization and E2E gates |

## Compute flow (target contract)

1. A client submits a bounded intent to the compute control plane.
2. The control plane validates identity, tenant scope, policy, quota and idempotency.
3. Scheduler preview determines eligible worker classes; production reservation/dispatch remains separately gated.
4. A dispatcher delivers an attempt-bound request to an authorized worker.
5. The worker executes in an isolated runtime and returns a typed result and artifact manifest.
6. A validator checks attempt identity, lease, schema, policy and artifact integrity.
7. The control plane records the terminal state and audit trail.

This is a target contract, not a statement that every stage is deployed or enabled.

## Trust boundaries

- Catalog presence does not authorize an API or tool invocation.
- Worker registration does not grant tenant access.
- MCP transport or CORS/Origin validation is not authentication.
- Provider deployment status does not prove health.
- CI success on a hosted runner does not prove persistent compute.
- Public documentation excludes private runtime addresses and secret names.

See [Evidence Model](./evidence-model) before interpreting any status.
