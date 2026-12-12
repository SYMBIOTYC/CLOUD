import test from 'node:test';
import assert from 'node:assert/strict';
import { createTechMapClient, TechMapLookupError } from '../scripts/techmap-client.mjs';

const index = () => ({
  schema_version: '1.0',
  catalog: 'Symbiotyc Cloud TechMap Static Lookup Index',
  generated_at: '2026-12-12T20:16:46.651Z',
  snapshot_dates: { apis: '2026-12-02', agents: '2026-12-02', components: '2026-12-12', relations: '2026-12-12', parameters: '2026-12-12' },
  record_count: 3,
  kinds: { api: 1, agent: 1, component: 1, relation: 0, parameter: 0 },
  records: [
    { id: 'api.control.providers', kind: 'api', sector: 'control-plane', status: 'source_observed', snapshot_date: '2026-12-02', source_ref: 'evidence:api-inventory' },
    { id: 'agent.knowledge-curator', kind: 'agent', sector: 'knowledge', status: 'proposed', snapshot_date: '2026-12-02', source_ref: 'catalog/agents.yaml' },
    { id: 'component.techmap-static-index', kind: 'component', sector: 'knowledge', status: 'deployed_http_verified', snapshot_date: '2026-12-12', source_ref: 'https://symbiotyc.github.io/CLOUD/techmap/index.json' }
  ]
});

function fakeFetch(body, status = 200) {
  const calls = [];
  const fetchImpl = async (url, options) => {
    calls.push({ url, options });
    return { ok: status >= 200 && status < 300, status, json: async () => body };
  };
  return { fetchImpl, calls };
}

test('requests the public index with GET and without credentials or authorization headers', async () => {
  const { fetchImpl, calls } = fakeFetch(index());
  const client = createTechMapClient({ fetchImpl, now: () => Date.parse('2026-12-12T20:20:00Z') });
  await client.lookup({ id: 'agent.knowledge-curator' });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].options.method, 'GET');
  assert.equal(calls[0].options.credentials, 'omit');
  assert.equal(calls[0].options.headers.Accept, 'application/json');
  assert.equal(Object.keys(calls[0].options.headers).some((key) => key.toLowerCase() === 'authorization'), false);
});

test('returns stable-ID lookup results with cache metadata', async () => {
  const { fetchImpl } = fakeFetch(index());
  const client = createTechMapClient({ fetchImpl });
  const result = await client.lookup({ id: 'component.techmap-static-index' });
  assert.equal(result.results.length, 1);
  assert.equal(result.results[0].id, 'component.techmap-static-index');
  assert.equal(result.cache, 'miss');
  assert.equal(result.results[0].freshness, 'fresh');
});

test('reports records with expired per-kind snapshot TTL as stale', async () => {
  const { fetchImpl } = fakeFetch(index());
  const client = createTechMapClient({ fetchImpl, now: () => Date.parse('2026-12-12T20:20:00Z') });
  const result = await client.lookup({ sector: 'knowledge' });
  const byId = Object.fromEntries(result.results.map((record) => [record.id, record]));
  assert.equal(byId['agent.knowledge-curator'].freshness, 'stale');
  assert.equal(byId['component.techmap-static-index'].freshness, 'fresh');
});

test('reuses the in-memory index within the configured cache TTL', async () => {
  let now = Date.parse('2026-12-12T20:20:00Z');
  const { fetchImpl, calls } = fakeFetch(index());
  const client = createTechMapClient({ fetchImpl, now: () => now, cacheTtlMs: 1000 });
  assert.equal((await client.lookup({ kind: 'agent' })).cache, 'miss');
  now += 500;
  assert.equal((await client.lookup({ kind: 'agent' })).cache, 'hit');
  assert.equal(calls.length, 1);
});

test('refreshes the index after cache TTL expires', async () => {
  let now = Date.parse('2026-12-12T20:20:00Z');
  const { fetchImpl, calls } = fakeFetch(index());
  const client = createTechMapClient({ fetchImpl, now: () => now, cacheTtlMs: 1000 });
  await client.lookup({ kind: 'agent' });
  now += 1001;
  const result = await client.lookup({ kind: 'agent' });
  assert.equal(result.cache, 'miss');
  assert.equal(calls.length, 2);
});

test('forceRefresh bypasses a valid cache entry', async () => {
  const { fetchImpl, calls } = fakeFetch(index());
  const client = createTechMapClient({ fetchImpl });
  await client.lookup({ kind: 'agent' });
  await client.lookup({ kind: 'agent', forceRefresh: true });
  assert.equal(calls.length, 2);
});

test('rejects non-success HTTP responses with a typed error', async () => {
  const { fetchImpl } = fakeFetch({}, 503);
  const client = createTechMapClient({ fetchImpl });
  await assert.rejects(client.lookup({ kind: 'agent' }), (error) => error instanceof TechMapLookupError && error.code === 'HTTP_ERROR' && error.status === 503);
});

test('rejects incompatible index schemas and inconsistent record counts', async () => {
  const badSchema = { ...index(), schema_version: '2.0' };
  const client1 = createTechMapClient({ fetchImpl: fakeFetch(badSchema).fetchImpl });
  await assert.rejects(client1.lookup({ kind: 'agent' }), /schema_version/);
  const badCount = { ...index(), record_count: 99 };
  const client2 = createTechMapClient({ fetchImpl: fakeFetch(badCount).fetchImpl });
  await assert.rejects(client2.lookup({ kind: 'agent' }), /record_count/);
});

test('rejects duplicate stable IDs in fetched public data', async () => {
  const bad = index();
  bad.records.push({ ...bad.records[0] });
  bad.record_count += 1;
  const client = createTechMapClient({ fetchImpl: fakeFetch(bad).fetchImpl });
  await assert.rejects(client.lookup({ kind: 'api' }), /duplicate stable ID/);
});

test('validates query filters and never treats the index as an authorization grant', async () => {
  const { fetchImpl } = fakeFetch(index());
  const client = createTechMapClient({ fetchImpl });
  await assert.rejects(client.lookup({}), /at least one filter/);
  const result = await client.lookup({ id: 'api.control.providers' });
  assert.equal(result.results[0].authorization, undefined);
  assert.equal(typeof client.invoke, 'undefined');
});
