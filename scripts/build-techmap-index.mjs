import fs from 'node:fs';
import yaml from 'js-yaml';
import { buildIndex } from './techmap-index-lib.mjs';

const load = (path) => yaml.load(fs.readFileSync(path, 'utf8'));
const apisDoc = load('catalog/apis.yaml');
const agentsDoc = load('catalog/agents.yaml');
const componentsDoc = load('catalog/components.yaml');
const relationsDoc = load('catalog/relations.yaml');
const parametersDoc = load('catalog/platform-parameters.yaml');

const index = buildIndex({
  snapshot_date: apisDoc.snapshot_date,
  apis: apisDoc.entries,
  agents: agentsDoc.agents,
  components: componentsDoc.components,
  relations: relationsDoc.relationships,
  parameters: parametersDoc.parameters
}, new Date().toISOString());

fs.mkdirSync('static/techmap', { recursive: true });
fs.writeFileSync('static/techmap/index.json', `${JSON.stringify(index, null, 2)}\n`);
console.log(`Generated static/techmap/index.json with ${index.record_count} records`);
