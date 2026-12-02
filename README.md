# Symbiotyc Cloud API Wiki

Public, searchable API and agent catalog for the Symbiotyc Cloud Platform.

The canonical operational inventory and private implementation notes remain in [SYMBIOTYC-CLOUD-WIKI](https://github.com/SYMBIOTYC/SYMBIOTYC-CLOUD-WIKI). This public repository contains only intentionally publishable contracts and architecture summaries.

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
- `catalog/components.yaml`
- `catalog/relations.yaml`
- `catalog/platform-parameters.yaml`
- `openapi/symbiotyc-cloud-observed.openapi.yaml`

These files are intended for fast agent lookup. Catalogs are descriptive metadata, not authorization grants. Source-observed routes are not necessarily publicly reachable APIs.


## Machine-readable catalog

- [TechMap lookup contract](https://symbiotyc.github.io/CLOUD/techmap-lookup)
- [Public JSON index](https://symbiotyc.github.io/CLOUD/techmap/index.json)

The index is generated from public YAML catalogs during the Docusaurus build. It is read-only and does not grant tool or API permissions.
