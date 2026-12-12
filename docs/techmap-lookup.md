---
title: TechMap Static Lookup
description: Public, read-only machine-readable index for Symbiotyc Cloud catalogs.
---

# TechMap Static Lookup

The public catalog is published as a versioned, machine-readable JSON index. Agents and integrations should fetch this index before starting external discovery, then search by stable ID, sector, kind or text.

## Public index

`https://symbiotyc.github.io/CLOUD/techmap/index.json`

The index is generated from the public YAML catalogs during every Docusaurus build. It contains API, agent, component, relationship and parameter records, plus catalog counts, schema version, generation time, per-catalog snapshot dates, per-record snapshot date, status and source references. Stable IDs must be unique across all catalog kinds.

## Retrieval contract

| Field | Meaning |
|---|---|
| `schema_version` | Index format version |
| `generated_at` | UTC build timestamp | 
| `snapshot_dates` | Source snapshot date for each catalog kind; dates are not collapsed into one misleading timestamp | 
| `records[].snapshot_date` | Snapshot date inherited from that record's source catalog |
| `record_count` | Number of indexed records |
| `kinds` | Per-kind record counts |
| `records[].id` | Stable catalog identifier |
| `records[].kind` | `api`, `agent`, `component`, `relation` or `parameter` |
| `records[].sector` | Domain/sector where applicable |
| `records[].status` | Evidence maturity; not an execution permission |
| `records[].source_ref` | Source catalog or owning evidence reference |

Relations retain `from`, `to` and `type`. API records retain `method`, `path`, `auth` and `side_effect`. Agent records retain `capabilities`, `allowed_tools` and `authorization`.

## Example: fetch and filter

A client can fetch the JSON once and filter locally. No API key or write permission is implied by reading this public index.

```js
const response = await fetch(
  'https://symbiotyc.github.io/CLOUD/techmap/index.json'
);
if (!response.ok) throw new Error(`TechMap HTTP ${response.status}`);
const index = await response.json();

const matches = index.records.filter((record) =>
  record.sector === 'knowledge' && record.kind === 'agent'
);
console.log(matches);
```

## CLI lookup for repository contributors

Generate the index and query it locally:

```bash
npm install
npm run build:techmap-index
npm run techmap:lookup -- --id agent.knowledge-curator
npm run techmap:lookup -- --sector compute --kind component
npm run techmap:lookup -- --q scheduler --limit 20
```

Supported filters: `--id`, `--sector`, `--kind`, `--q`, `--limit`. At least one filter is required; limit is 1–500.

## Shared read-only client contract

`scripts/techmap-client.mjs` exports `createTechMapClient()` for Node.js agents, MCP adapters and automations. It fetches the public index with HTTPS GET only, omits credentials, sends no authorization header, validates schema/record counts/stable IDs/kind counts, and caches the index in memory for 60 seconds by default. It never invokes an API, dispatches compute, or grants authorization.

```js
import { createTechMapClient } from './scripts/techmap-client.mjs';

const techmap = createTechMapClient();
const result = await techmap.lookup({ sector: 'knowledge', kind: 'component' });
for (const record of result.results) {
  console.log(record.id, record.status, record.freshness, record.source_ref);
}
```

The default freshness windows are API 7 days, agent 24 hours, and component/relation/parameter 7 days. Consumers must treat `freshness: stale` as a stop-and-revalidate signal, not permission to trust or silently discard the record.

### Independent consumers

- Contributor CLI: `npm run techmap:lookup -- --remote --id component.techmap-static-index`
- Agent preflight: `npm run techmap:preflight -- --id component.techmap-static-index`

The preflight output includes `reusedRecordIds`, `staleRecordIds`, and `authorizationGranted: false`. Exit code 2 means at least one matched record is stale; revalidate the owning source before external discovery. These scripts are reference consumers; an MCP server or automation must import the same client and log reused IDs in its own execution record.

## Required RemoteView integration gate

The recurring integration workflow includes Symbiotyc RemoteView as a required health/auth-boundary check alongside TechMap preflight. The current evidence confirms the public health endpoint (HTTP 200, edge version 1.0.5) and fail-closed anonymous MCP initialize (HTTP 401). Authenticated RemoteView `tools/list` and device E2E are explicitly not verified because the CI credential is unavailable. Do not treat this smoke as authenticated MCP acceptance.

## Freshness and trust

- The index is a public-safe read-only mirror of the public YAML catalogs, not the private TechMap.
- Each record links back to a source reference. The index does not elevate source evidence confidence.
- Proposed, source-observed, deployed, healthy and E2E-verified states remain distinct.
- A record does not authorize tool use, API invocation, compute dispatch or agent execution.
- Agents must check status and snapshot freshness before reuse. If missing or stale, consult the owning source and submit a catalog update.
- Private resource identifiers, secrets, tokens, private hostnames and restricted implementation details must never be added to the public catalogs.
