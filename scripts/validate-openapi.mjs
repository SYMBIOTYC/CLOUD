import fs from 'node:fs';
import yaml from 'js-yaml';
import { validateOpenApiCatalog } from './openapi-catalog-contract.mjs';

const readYaml = (path) => yaml.load(fs.readFileSync(path, 'utf8'));
const apis = readYaml('catalog/apis.yaml').entries;
const openapi = readYaml('openapi/symbiotyc-cloud-observed.openapi.yaml');
const publicPaths = [
  'catalog/apis.yaml',
  'catalog/agents.yaml',
  'catalog/components.yaml',
  'catalog/relations.yaml',
  'catalog/platform-parameters.yaml',
  'openapi/symbiotyc-cloud-observed.openapi.yaml'
];
const publicTexts = publicPaths.map((path) => fs.readFileSync(path, 'utf8'));
const errors = validateOpenApiCatalog(apis, openapi, publicTexts);

if (errors.length) {
  console.error(JSON.stringify({ result: 'failed', errors }, null, 2));
  process.exitCode = 1;
} else {
  console.log(JSON.stringify({
    result: 'passed',
    openapi_version: openapi.openapi,
    routes: apis.length,
    public_files_scanned: publicPaths.length,
    checks: ['catalog_to_openapi', 'openapi_to_catalog', 'auth_metadata', 'evidence_metadata', 'preview_side_effects', 'credential_redaction', 'private_ip_redaction']
  }, null, 2));
}
