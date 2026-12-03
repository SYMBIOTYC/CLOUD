---
title: Publication Status
description: Review the deployment evidence and independent reachability checks for the Symbiotyc Cloud API Wiki.
---

# Publication and Reachability Status

**Observed:** 2026-12-02 16:57:15 UTC

| Gate | Result | Evidence |
|---|---|---|
| Catalog validation | Passed | GitHub Actions run #6 |
| Docusaurus build | Passed | GitHub Actions run #6 |
| Pages artifact upload | Passed | Artifact: 296,727 bytes |
| GitHub Pages deploy action | Passed | Deploy job conclusion: success |
| Independent public HTTP reachability | Unverified | Web fetch did not return a usable response |
| Public control-plane API routes | Unverified | No public API base URL or authenticated probe is established |

**Published site URL:** https://symbiotyc.github.io/CLOUD/

The deployment is recorded as `deployed`, not `healthy`. A separate HTTP probe from an independent network is required before upgrading the status to `healthy`. Documentation deployment does not imply that the API routes described in the catalog are live.

Machine-readable evidence: [catalog/publication-status.yaml](../catalog/publication-status.yaml). Workflow: [GitHub Actions run #6](https://github.com/SYMBIOTYC/CLOUD/actions/runs/46929938564).
