import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const read = path => readFile(new URL(path, root), "utf8");

test("Docusaurus metadata identifies the public project URL and project base path", async () => {
  const config = await read("docusaurus.config.js");
  assert.match(config, /url:\s*'https:\/\/symbiotyc\.github\.io'/);
  assert.match(config, /baseUrl:\s*'\/CLOUD\/'/);
  assert.match(config, /trailingSlash:\s*false/);
});

test("default page metadata includes description, Open Graph and Twitter summary", async () => {
  const config = await read("docusaurus.config.js");
  assert.match(config, /name:\s*'description'/);
  assert.match(config, /property:\s*'og:title'/);
  assert.match(config, /property:\s*'og:description'/);
  assert.match(config, /name:\s*'twitter:card'/);
  assert.match(config, /content:\s*'summary'/);
});

test("homepage and key catalog pages have unique search descriptions", async () => {
  const paths = [
    "docs/index.md",
    "docs/api-catalog.md",
    "docs/agent-catalog.md",
    "docs/component-catalog.md",
    "docs/relationship-map.md",
    "docs/architecture.md",
    "docs/evidence-model.md"
  ];
  const descriptions = [];
  for (const path of paths) {
    const content = await read(path);
    const match = content.match(/^description:\s*(.+)$/m);
    assert.ok(match, path + " must define a page description");
    descriptions.push(match[1].trim());
  }
  assert.equal(new Set(descriptions).size, descriptions.length, "page descriptions must be unique");
});

test("robots.txt permits public documentation crawling and declares the project sitemap", async () => {
  const robots = await read("static/robots.txt");
  assert.match(robots, /^User-agent:\s*\*$/m);
  assert.match(robots, /^Allow:\s*\/CLOUD\/$/m);
  assert.match(robots, /^Sitemap:\s*https:\/\/symbiotyc\.github\.io\/CLOUD\/sitemap\.xml$/m);
});
