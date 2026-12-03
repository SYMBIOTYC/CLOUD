import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir, stat } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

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

test("every documentation page has a unique search description", async () => {
  const docsRoot = fileURLToPath(new URL("../docs/", import.meta.url));
  async function markdownFiles(directory) {
    const entries = await readdir(directory);
    const nested = await Promise.all(entries.map(async name => {
      const path = join(directory, name);
      const details = await stat(path);
      if (details.isDirectory()) return markdownFiles(path);
      return details.isFile() && /\.(md|mdx)$/.test(name) ? [path] : [];
    }));
    return nested.flat().sort();
  }

  const files = await markdownFiles(docsRoot);
  assert.ok(files.length > 0, "docs directory must contain Markdown pages");
  const descriptions = [];
  for (const path of files) {
    const content = await readFile(path, "utf8");
    const frontmatter = content.match(/^---\s*\n([\s\S]*?)\n---(?:\s*\n|$)/);
    assert.ok(frontmatter, path + " must have frontmatter");
    const description = frontmatter[1].match(/^description:\s*(.+)$/m)?.[1]?.trim();
    assert.ok(description, path + " must define a search description");
    descriptions.push(description);
  }
  assert.equal(new Set(descriptions).size, descriptions.length, "all documentation page descriptions must be unique");
});

test("robots.txt permits public documentation crawling and declares the project sitemap", async () => {
  const robots = await read("static/robots.txt");
  assert.match(robots, /^User-agent:\s*\*$/m);
  assert.match(robots, /^Allow:\s*\/CLOUD\/$/m);
  assert.match(robots, /^Sitemap:\s*https:\/\/symbiotyc\.github\.io\/CLOUD\/sitemap\.xml$/m);
});
