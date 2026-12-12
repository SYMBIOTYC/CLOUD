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
  apis: apisDoc.entries,
  agents: agentsDoc.agents,
  components: componentsDoc.components,
  relations: relationsDoc.relationships,
  parameters: parametersDoc.parameters,
  snapshot_dates: {
    apis: apisDoc.snapshot_date,
    agents: agentsDoc.snapshot_date,
    components: componentsDoc.snapshot_date,
    relations: relationsDoc.snapshot_date,
    parameters: parametersDoc.snapshot_date
  }
}, new Date().toISOString());

fs.mkdirSync('static/techmap', { recursive: true });
fs.writeFileSync('static/techmap/index.json', `${JSON.stringify(index, null, 2)}\n`);
console.log(`Generated static/techmap/index.json with ${index.record_count} records`);
