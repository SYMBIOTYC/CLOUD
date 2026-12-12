import fs from 'node:fs';
import yaml from 'js-yaml';
import { validateCatalogs } from './catalog-integrity-lib.mjs';

const readYaml = (path) => yaml.load(fs.readFileSync(path, 'utf8'));
const catalogs = {
  apis: readYaml('catalog/apis.yaml'),
  agents: readYaml('catalog/agents.yaml'),
  components: readYaml('catalog/components.yaml'),
  relations: readYaml('catalog/relations.yaml'),
  parameters: readYaml('catalog/platform-parameters.yaml')
};
const statusVocabulary = readYaml('catalog/status-vocabulary.yaml').statuses;

const result = validateCatalogs(catalogs, statusVocabulary);
console.log(JSON.stringify(result, null, 2));
