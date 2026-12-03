import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const read = path => readFile(new URL(path, root), "utf8");
const workflow = await read(".github/workflows/kilo-mcp-smoke.yml");
const smoke = await read("scripts/kilo-mcp-auth-smoke.mjs");

test("live Kilo smoke delegates to a dedicated auth-boundary probe", () => {
  assert.match(workflow, /node scripts\/kilo-mcp-auth-smoke\.mjs/);
  assert.doesNotMatch(workflow, /kilo_free_infer|tools\/call|prompt:/);
});

test("public MCP smoke performs discovery and a no-prompt unauthenticated denial probe", () => {
  assert.match(smoke, /method:\s*"initialize"/);
  assert.match(smoke, /method:\s*"tools\/list"/);
  assert.match(smoke, /method:\s*"tools\/call"/);
  assert.match(smoke, /arguments:\s*\{\s*\}/);
  assert.match(smoke, /status\s*!==\s*401/);
  assert.match(smoke, /error\?\.code\s*!==\s*-32001/);
  assert.doesNotMatch(smoke, /prompt:\s*["'`]/);
  assert.doesNotMatch(smoke, /result\.ok|cost_microdollars|UPSTREAM/);
});

test("unauthenticated GitHub relay access is denied before request parsing", () => {
  assert.match(smoke, /\/relay/);
  assert.match(smoke, /relayResponse\.status\s*!==\s*401/);
});
