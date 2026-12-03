import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const workflow = await readFile(new URL("../.github/workflows/kilo-mcp-smoke.yml", import.meta.url), "utf8");

test("public Kilo smoke checks service health and MCP discovery without invoking inference", () => {
  assert.match(workflow, /method:\s*"initialize"/);
  assert.match(workflow, /method:\s*"tools\/list"/);
  assert.doesNotMatch(workflow, /method:\s*"tools\/call"/);
  assert.doesNotMatch(workflow, /cost_microdollars|KILO_MCP_SMOKE_OK/);
  assert.match(workflow, /inference is intentionally not invoked/);
});
