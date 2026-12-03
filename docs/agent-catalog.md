---
title: Agent Catalog
description: Explore Symbiotyc Cloud agent roles, responsibilities, maturity and capability boundaries, distinguishing proposed agents from deployed services.
---

# Symbiotyc Cloud Agent Catalog

This catalog distinguishes agent roles from deployed services. A role marked `proposed` or `blocked` is not a running autonomous agent and has no execution authority.

| Agent ID | Sector | Responsibility | Status | Capability boundary |
|---|---|---|---|---|
| `agent.platform-intelligence-core` | Platform Intelligence | Reconcile repositories, resources, versions and dependencies | Proposed | Read-only inventory; changes via reviewed PR |
| `agent.knowledge-curator` | Knowledge | Maintain TechMap rows, evidence and freshness | Proposed | Cannot grant permissions or change source-of-truth registries unreviewed |
| `agent.api-catalog-maintainer` | API Catalog | Extract routes, validate schemas and update OpenAPI | Proposed | Source-derived contracts only; no production invocation |
| `agent.compute-scheduler` | Compute | Evaluate worker eligibility, quota and placement | Blocked / preview-only | No production dispatch |
| `agent.worker-runtime` | Compute | Execute bounded, isolated tasks | Target contract | Requires worker identity, lease and policy enforcement |
| `agent.security-reviewer` | Security | Review authentication, authorization and capability boundaries | Proposed | Read-only review; no secret extraction |
| `agent.recovery-operator` | Reliability | Maintain backup/restore evidence and recovery procedures | Proposed | Non-production drills only until separately authorized |
| `agent.sa2spine-pipeline` | SA/2Spine | Coordinate PSD-to-Spine artifact workflows | Proposed | Real Spine Editor import and desktop/mobile playback required for E2E acceptance |

## Required agent manifest fields

Every future registered agent must publish:

- Stable `agent_id`, name, owner, sector and manifest version.
- Purpose, input/output schema and supported protocol versions.
- Capability IDs and exact allowed invocation IDs.
- Tenant scope, data classification, authorization policy and approval requirements.
- Side-effect classes, idempotency, retry and timeout behavior.
- Evidence sources, health state, last-seen timestamp and version provenance.
- Denied-by-default permissions and explicit prohibited operations.

An agent catalog row is descriptive metadata, never a credential or authorization grant.


## Machine-readable agent catalog

See [catalog/agents.yaml](../catalog/agents.yaml). It is intended for fast lookup by other agents and networks. The catalog is descriptive only; every entry has an explicit authorization state and none of the proposed roles receives execution permissions from catalog presence.


## Additional proposed specialist agents

| Agent ID | Sector | Responsibility | Status |
|---|---|---|---|
| `agent.provider-inventory-auditor` | platform-intelligence | Provider Inventory Auditor | Proposed |
| `agent.dependency-graph-curator` | platform-intelligence | Dependency Graph Curator | Proposed |
| `agent.version-provenance-auditor` | release-engineering | Version Provenance Auditor | Proposed |
| `agent.runtime-health-prober` | reliability | Runtime Health Prober | Proposed |
| `agent.database-schema-auditor` | data | Database Schema Auditor | Proposed |
| `agent.api-contract-auditor` | api-catalog | API Contract Auditor | Proposed |
| `agent.capacity-forecaster` | compute | Compute Capacity Forecaster | Proposed |
| `agent.security-posture-auditor` | security | Security Posture Auditor | Proposed |
| `agent.backup-restore-auditor` | reliability | Backup and Restore Auditor | Proposed |
| `agent.release-readiness-auditor` | release-engineering | Release Readiness Auditor | Proposed |
| `agent.knowledge-search-router` | knowledge | Knowledge Search Router | Proposed |
| `agent.docs-publisher` | knowledge | Documentation Publisher | Proposed |
| `agent.spine-asset-validator` | sa2spine | Spine Asset Validator | Proposed |
| `agent.spine-player-e2e-auditor` | sa2spine | Spine Player E2E Auditor | Proposed |
