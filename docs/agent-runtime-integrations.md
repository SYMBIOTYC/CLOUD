---
title: Agent Runtime Integrations
description: Compare Symbiotyc RemoteView, Symbiotyc Browser, BrowserAct, NVIDIA Agent Skills and WebMCP using verified runtime evidence and explicit security boundaries.
---

# Agent Runtime Integrations

This page separates **agent instructions**, **MCP tool services**, **browser automation runtimes**, and **browser-native WebMCP**. They solve different problems and must not be treated as interchangeable.

Last verified: 2026-12-03.

## Runtime verification

| Component | Verified state | Evidence and boundary |
|---|---|---|
| Symbiotyc RemoteView | Production MCP Worker responds; 4 tools advertised | Public GitHub-hosted Ubuntu smoke run [46987223008](https://github.com/SYMBIOTYC/CLOUD/actions/runs/46987223008). Deployed Worker: `0.1.12`; repository source: `0.1.17`; private Plugin Creator package: `0.1.21`. The annotation update is source/package verified, not yet deployed. |
| Symbiotyc Browser | Public MCP Worker responds; 8 tools advertised | Same smoke run. Worker health version: `0.9.7`. It is stateless, HTTP/WASM and public-host scoped—not a persistent authenticated Chromium browser. |
| BrowserAct CLI | Installation and core skill retrieval passed | Public runner [46987049121](https://github.com/SYMBIOTYC/CLOUD/actions/runs/46987049121) installed `uv`, Python 3.12 and `browser-act-cli`, then passed `browser-act --version` and `browser-act get-skills core --skill-version 2.0.2`. The runner was ephemeral; this does not install BrowserAct on a user's device or prove an authenticated browser session. |
| NVIDIA Agent Skills | Official catalog and discovery route verified | [NVIDIA Skills catalog](https://github.com/NVIDIA/skills) and [official documentation](https://docs.nvidia.com/skills). No CUDA/NIM/NeMo product runtime or GPU is assumed present. |
| WebMCP | Current API contract documented; no target-site E2E claimed | Chrome's [WebMCP API updates](https://developer.chrome.com/docs/ai/webmcp/updates) and [Imperative API](https://developer.chrome.google.cn/docs/ai/webmcp/imperative-api?hl=en). Browser support remains experimental/limited. |
| ChatGPT host registration | Not verified in this execution host | The host did not expose RemoteView or Symbiotyc Browser MCP actions. Public Worker health and `tools/list` success do not prove that ChatGPT has registered those tools. |

## Symbiotyc RemoteView

MCP endpoint:

`https://symbiotyc-remoteview-mcp.vladyslavchaplygin.workers.dev/mcp`

The live Worker advertised these four tools in the public smoke test:

- `remote_pair` — creates a one-time pairing code and private session token.
- `remote_status` — checks the paired device and its heartbeat.
- `remote_execute` — queues a bounded operation on the paired device.
- `remote_job_result` — retrieves a queued operation result.

The Worker requires a paired local agent for computer operations. Pairing is an explicit security boundary: a code is single-use and short-lived, and the session token must remain private. A healthy MCP endpoint is not evidence that a device is paired or online. Do not report a device as online without a recent `remote_status` heartbeat.

### MCP tool safety annotations

The repository source and private Plugin Creator package now expose wire-visible `ToolAnnotations` in `tools/list`:

| Tool | readOnlyHint | destructiveHint | idempotentHint | openWorldHint |
|---|---:|---:|---:|---:|
| `remote_pair` | false | false | false | false |
| `remote_status` | true | false | true | false |
| `remote_execute` | false | true | false | true |
| `remote_job_result` | true | false | true | false |

`remote_execute` is classified by its strongest reachable operation because the same tool can write files, execute commands and invoke browser tasks. These annotations are protocol hints, not authorization controls; the server must continue enforcing pairing, session validation, allowed paths, command policy and browser approvals. See the [MCP ToolAnnotations contract](https://modelcontextprotocol.io/specification/2025-03-26/server/tools#toolannotations).

The plugin package version and Worker version are independent: the private RemoteView plugin is `0.1.21`, the repository Worker source is `0.1.17`, and the live production Worker remains `0.1.12`. The source/package annotation update is not live until a separately reviewed production release succeeds.

## Symbiotyc Browser

MCP endpoint:

`https://symbiotyc-browser-mcp.vladyslavchaplygin.workers.dev/mcp`

The live Worker advertised eight tools:

- `symbiotyc_session`
- `symbiotyc_open`
- `symbiotyc_read`
- `symbiotyc_act`
- `symbiotyc_run`
- `symbiotyc_select`
- `symbiotyc_click`
- `symbiotyc_find`

This service is a public-HTTPS research and interaction gateway with a stateless HTTP/WASM path and policy restrictions. It does not provide a persistent authenticated browser profile, private account access, cookie access, or a general local Chromium session. It is not a substitute for BrowserAct.

The private plugin package was cataloged as `1.1.5`; the live Worker health response reported `0.9.7`. Keep package and Worker versions distinct.

## BrowserAct

BrowserAct is a separate browser automation CLI. The public-runner verification workflow uses the documented installation path:

```bash
uv python install 3.12
uv tool install browser-act-cli --python 3.12
browser-act --version
browser-act get-skills core --skill-version 2.0.2
```

The workflow proves that the CLI can be installed and that its core skill bundle can be retrieved in a clean public GitHub-hosted runner. It intentionally does not launch a browser, sign into an account, read a user browser profile, or perform website actions. Browser creation and sensitive operations remain subject to BrowserAct's confirmation gate.

## NVIDIA Skills and Agent Skills

Agent Skills are portable instruction sets: they describe workflows, tool use, prerequisites, and safety boundaries. MCP servers are executable tool providers. A plugin may bundle skills and an MCP server, but the presence of a skill file alone does not make a tool endpoint live.

Use the official NVIDIA catalog as the source of truth:

- [NVIDIA Skills repository](https://github.com/NVIDIA/skills)
- [NVIDIA Skills documentation](https://docs.nvidia.com/skills)

The official catalog includes NVIDIA-verified skills for CUDA/GPU development, inference, NeMo, NIM, RAPIDS, robotics, Omniverse and other NVIDIA product areas. NVIDIA documents cataloging, security scanning, evaluation, signing, and skill cards as trust controls. Choose a product-specific skill only after identifying the actual NVIDIA product or workflow; do not infer GPU hardware, drivers, model access, or credentials.

For Codex-compatible clients, NVIDIA documents the `skills` CLI route:

```bash
npx skills add nvidia/skills --agent codex
```

Catalog discovery is not the same as installing a skill into a particular user's agent environment.

## WebMCP implementation contract

WebMCP is a browser-native interface through which a web page exposes structured tools to a compatible browser agent. It is not a remote MCP server transport and it does not turn a static HTML-fetch service into a browser.

Current implementation guidance:

1. Feature-detect `document.modelContext`; do not rely on `navigator.modelContext`, which Chrome documents as removed from Chrome 152.
2. Register tools with stable names, accurate descriptions, JSON Schema input contracts, and bounded `execute` handlers.
3. Await `document.modelContext.registerTool(...)`; Chrome documents that registration returns a Promise from Chrome 151.
4. Use an `AbortController` signal to unregister tools on route/component teardown; the old `unregisterTool()` method was replaced by signal-based cleanup in Chrome 148.
5. For single-page applications, use `document.modelContext.waitForToolsUntil(promise)` when available so the agent can wait for asynchronous registration. Chrome documents this from Chrome 160.
6. Validate returned values against `outputSchema` in the agent harness; Chrome documents optional `outputSchema` support from Chrome 159.
7. Return only concise, JSON-serializable results. A success result must correspond to a completed visible state change. Require explicit confirmation for irreversible or materially consequential actions.
8. Keep a functional fallback when WebMCP is unavailable. The API remains experimental; feature detection and runtime tests are mandatory.

No Symbiotyc production site is declared WebMCP-enabled until its own browser runtime test confirms tool discovery, execution, state change, and teardown.

## Operational acceptance gates

- **RemoteView:** Worker health + MCP `tools/list` + explicit device pairing + fresh heartbeat + bounded job/result test.
- **Symbiotyc Browser:** Worker health + MCP `tools/list` + public-host policy test + response provenance/trace verification.
- **BrowserAct:** CLI version + core skill retrieval + separately authorized browser task with resulting-state verification.
- **NVIDIA Skills:** official catalog match + provenance/signature review + target-agent installation + target-specific first-value check.
- **WebMCP:** browser feature detection + awaited registration + discovery + valid/invalid input tests + visible state verification + abort/teardown test.
