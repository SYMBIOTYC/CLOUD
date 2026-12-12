import { createTechMapClient } from './techmap-client.mjs';

const args = process.argv.slice(2);
const filters = {};
for (let i = 0; i < args.length; i += 1) {
  const key = args[i];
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

const response = await createTechMapClient().lookup(filters);
const stale = response.results.filter((record) => record.freshness === 'stale');
const output = {
  purpose: 'agent_preflight_before_external_discovery',
  readOnly: true,
  authorizationGranted: false,
  schemaVersion: response.schemaVersion,
  generatedAt: response.generatedAt,
  cache: response.cache,
  reusedRecordIds: response.results.map((record) => record.id),
  staleRecordIds: stale.map((record) => record.id),
  records: response.results
};
console.log(JSON.stringify(output, null, 2));
if (stale.length) process.exitCode = 2;
