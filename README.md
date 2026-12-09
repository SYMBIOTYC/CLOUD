# Symbiotyc Cloud API Wiki

Public, searchable API and agent catalog for the Symbiotyc Cloud Platform.

The canonical operational inventory and private implementation notes remain in the access-controlled private Cloud Wiki. This public repository contains only intentionally publishable contracts and architecture summaries.

The documentation site is built with Docusaurus and published through GitHub Pages.

## Build locally

```bash
npm install
npm run validate:catalogs
npm run build
```

The documentation uses Docusaurus 3.10.2 and local search plugin 0.55.3. Node.js 22 is used in GitHub Actions. GitHub Pages publication is configured through `.github/workflows/deploy-pages.yml`; the repository Pages source must be set to GitHub Actions before the deployment job can publish.

## Machine-readable catalog files

- `catalog/apis.yaml`
- `catalog/agents.yaml`
- `catalog/components.yaml` — public-safe component and provider-resource counts (snapshot 2026-12-09)
- `catalog/relations.yaml`
- `catalog/platform-parameters.yaml`
- `catalog/inventory-summary.yaml` — dated, aggregate-only reconciliation across the public catalog, private TechMap and canonical Ecosystem Registry
- `openapi/symbiotyc-cloud-observed.openapi.yaml`
- `contracts/cloud-event-envelope.v1.schema.json` — published Cloud Event Fabric v1 envelope; no event endpoint is enabled yet.

These files are intended for fast agent lookup. Catalogs are descriptive metadata, not authorization grants. Source-observed routes are not necessarily publicly reachable APIs.

- [Cloud Event Fabric v1](docs/cloud-event-fabric-v1.md) — bidirectional event contract, idempotency and security requirements. The schema is published; ingress/read transport is not deployed.
- [Inventory counts and evidence boundaries](docs/inventory-counts.md) — explains why repository, asset, TechMap-row and provider-resource counts are different measures.

## SYMBIOTYC Cloud — Documentation & Integration

### Canonical Documentation
- [Public API Wiki](https://github.com/SYMBIOTYC/CLOUD)
- [Public Site](https://symbiotyc.github.io/CLOUD/) — target URL; live publication not independently verified

### Component Documentation
- Sector: Public API Wiki / API Catalog
- [Canonical sector documentation](<https://github.com/SYMBIOTYC/CLOUD>)
- Component repository: https://github.com/SYMBIOTYC/CLOUD

### Ownership
- Platform architecture: private Cloud Wiki
- Public API contracts and catalogs: SYMBIOTYC/CLOUD
- Component implementation: owning repositories
- Cross-project assets and repository metadata: Ecosystem Registry
