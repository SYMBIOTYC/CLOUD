import fs from 'node:fs';
import yaml from 'js-yaml';
import assert from 'node:assert/strict';

const readYaml = (path) => yaml.load(fs.readFileSync(path, 'utf8'));
const apis = readYaml('catalog/apis.yaml').entries;
const agents = readYaml('catalog/agents.yaml').agents;
const components = readYaml('catalog/components.yaml').components;
const relations = readYaml('catalog/relations.yaml').relationships;
const parameters = readYaml('catalog/platform-parameters.yaml').parameters;

function unique(items, key, label) {
  const values = items.map((item) => item[key]);
  assert.equal(new Set(values).size, values.length, `${label} contains duplicate ${key}`);
  assert.ok(values.every(Boolean), `${label} has empty ${key}`);
}
unique(apis, 'id', 'API catalog');
unique(agents, 'id', 'Agent catalog');
unique(components, 'id', 'Component catalog');
unique(relations, 'id', 'Relationship catalog');
unique(parameters, 'id', 'Parameter catalog');

const componentIds = new Set(components.map((item) => item.id));
for (const edge of relations) {
  assert.ok(componentIds.has(edge.from), `Unknown relation source: ${edge.from}`);
  assert.ok(componentIds.has(edge.to), `Unknown relation target: ${edge.to}`);
}

const routeKeys = new Set();
for (const api of apis) {
  assert.ok(['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].includes(api.method), `Invalid method: ${api.id}`);
  const key = `${api.method} ${api.path}`;
  assert.ok(!routeKeys.has(key), `Duplicate route: ${key}`);
  routeKeys.add(key);
  assert.ok(api.status && api.auth && api.side_effect, `Incomplete API metadata: ${api.id}`);
}

console.log(JSON.stringify({
  result: 'passed',
  counts: {
    apis: apis.length,
    agents: agents.length,
    components: components.length,
    relations: relations.length,
    parameters: parameters.length
  }
}, null, 2));
