import test from 'node:test';
import assert from 'node:assert/strict';
import { buildIndex, searchIndex } from '../scripts/techmap-index-lib.mjs';

const catalogs = {
  apis: [{ id: 'api.control.providers', sector: 'control-plane', method: 'GET', path: '/v1/providers', status: 'source_observed' }],
  agents: [{ id: 'agent.knowledge-curator', sector: 'knowledge', role: 'maintain TechMap rows', status: 'proposed', capabilities: ['table_first_lookup'], allowed_tools: [], authorization: 'not_granted' }],
  components: [{ id: 'component.public-api-wiki', sector: 'knowledge', name: 'Public API Wiki', status: 'deployed_http_unverified' }],
  relations: [{ id: 'edge.cloud.docs', from: 'component.cloud', to: 'component.public-api-wiki', type: 'publishes_documentation', status: 'deployed' }],
  parameters: [{ id: 'docs.engine.docusaurus', sector: 'documentation', name: 'Docusaurus', value: '3.10.2', status: 'pinned_dependency' }],
  snapshot_dates: { apis: '2026-12-02', agents: '2026-12-02', components: '2026-12-09', relations: '2026-12-02', parameters: '2026-12-12' }
};

test('buildIndex creates a versioned index with normalized records and provenance', () => {
  const index = buildIndex(catalogs, '2026-12-12T00:00:00.000Z');
  assert.equal(index.schema_version, '1.0');
  assert.equal(index.records.length, 5);
  assert.ok(index.records.every((record) => record.id && record.kind && record.status && record.source_ref));
  assert.equal(index.records.find((record) => record.id === 'api.control.providers').method, 'GET');
});

test('buildIndex preserves each source catalog snapshot date independently', () => {
  const index = buildIndex(catalogs, '2026-12-12T00:00:00.000Z');
  assert.equal(index.records.find((record) => record.kind === 'api').snapshot_date, '2026-12-02');
  assert.equal(index.records.find((record) => record.kind === 'component').snapshot_date, '2026-12-09');
  assert.equal(index.records.find((record) => record.kind === 'parameter').snapshot_date, '2026-12-12');
});

test('buildIndex rejects duplicate stable IDs across catalog kinds', () => {
  const invalid = { ...catalogs, agents: [...catalogs.agents, { id: 'api.control.providers', status: 'proposed' }] };
  assert.throws(() => buildIndex(invalid), /Duplicate TechMap ID/);
});

test('buildIndex rejects records without stable IDs or status', () => {
  assert.throws(() => buildIndex({ ...catalogs, components: [{ name: 'missing id', status: 'proposed' }] }), /stable id and status/);
  assert.throws(() => buildIndex({ ...catalogs, components: [{ id: 'component.missing-status' }] }), /stable id and status/);
});

test('searchIndex filters exact IDs without returning unrelated records', () => {
  const result = searchIndex(buildIndex(catalogs), { id: 'agent.knowledge-curator' });
  assert.equal(result.length, 1);
  assert.equal(result[0].sector, 'knowledge');
});

test('searchIndex supports sector and kind filters together', () => {
  const result = searchIndex(buildIndex(catalogs), { sector: 'knowledge', kind: 'component' });
  assert.deepEqual(result.map((record) => record.id), ['component.public-api-wiki']);
});

test('searchIndex performs case-insensitive text lookup and respects limit', () => {
  const result = searchIndex(buildIndex(catalogs), { q: 'TECHMAP', limit: 1 });
  assert.equal(result.length, 1);
  assert.match(JSON.stringify(result[0]).toLowerCase(), /techmap/);
});

test('searchIndex rejects invalid limits and missing filters', () => {
  const index = buildIndex(catalogs);
  assert.throws(() => searchIndex(index, { limit: 0 }), /limit/);
  assert.throws(() => searchIndex(index, {}), /at least one filter/);
});

test('buildIndex returns records in deterministic stable-ID order', () => {
  const result = buildIndex(catalogs);
  assert.deepEqual(result.records.map((record) => record.id), [...result.records.map((record) => record.id)].sort());
});
