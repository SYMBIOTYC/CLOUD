import fs from 'node:fs';
import { searchIndex } from './techmap-index-lib.mjs';
import { createTechMapClient } from './techmap-client.mjs';

const args = process.argv.slice(2);
const remote = args.includes('--remote');
const filters = {};
for (let i = 0; i < args.length; i += 1) {
  const key = args[i];
  if (key === '--remote') continue;
  const value = args[i + 1];
  if (!key?.startsWith('--') || value === undefined || value.startsWith('--')) {
    throw new Error(`Expected --filter value, got ${key}`);
  }
  const name = key.slice(2);
  if (!['id', 'sector', 'kind', 'q', 'limit'].includes(name)) throw new Error(`Unknown filter: ${name}`);
  if (Object.hasOwn(filters, name)) throw new Error(`Duplicate filter: ${name}`);
  filters[name] = name === 'limit' ? Number(value) : value;
  i += 1;
}

let results;
let metadata;
if (remote) {
  const response = await createTechMapClient().lookup(filters);
  results = response.results;
  metadata = { source: 'public_http', cache: response.cache, schemaVersion: response.schemaVersion, generatedAt: response.generatedAt };
} else {
  const index = JSON.parse(fs.readFileSync('static/techmap/index.json', 'utf8'));
  results = searchIndex(index, filters);
  metadata = { source: 'local_build_artifact', schemaVersion: index.schema_version, generatedAt: index.generated_at };
}
console.log(JSON.stringify({ count: results.length, ...metadata, results }, null, 2));
