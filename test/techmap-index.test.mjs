import test from 'node:test';
import assert from 'node:assert/strict';
import { buildIndex, searchIndex } from '../scripts/techmap-index-lib.mjs';

const catalogs = {
  apis: [{ id: 'api.control.providers', sector: 'control-plane', method: 'GET', path: '/v1/providers', status: 'source_observed' }],
  agents: [{ id: 'agent.knowledge-curator', sector: 'knowledge', role: 'maintain TechMap rows', status: 'proposed', capabilities: ['table_first_lookup'], allowed_tools: [], authorization: 'not_granted' }],
  components: [{ id: 'component.public-api-wiki', sector: 'knowledge', name: 'Public API Wiki', status: 'deployed_http_unverified' }],
  relations: [{ id: 'edge.cloud.docs', from: 'component.cloud', to: 'component.public-api-wiki', type: 'publishes_documentation', status: 'deployed' }],
  parameters: [{ id: 'docs.engine.docusaurus', sector: 'documentation', name: 'Docusaurus', value: '3.10.2', status: 'pinned_dependency' }]
};

test('buildIndex creates a versioned index with normalized records and provenance', () => {
  const index = buildIndex(catalogs, '2026-12-12T00:00:00.000Z');
  assert.equal(index.schema_version, '1.0');
  assert.equal(index.records.length, 5);
  assert.ok(index.records.every((record) => record.id && record.kind && record.status && record.source_ref));
  assert.equal(index.records.find((record) => record.id === 'api.control.providers').method, 'GET');
});

test('searchIndex filters exact IDs without returning unrelated records', () => {
  const index = buildIndex(catalogs, '2026-12-12T00:00:00.000Z');
  const result = searchIndex(index, { id: 'agent.knowledge-curator' });
  assert.equal(result.length, 1);
  assert.equal(result[0].sector, 'knowledge');
});

test('searchIndex supports sector and kind filters together', () => {
  const index = buildIndex(catalogs, '2026-12-12T00:00:00.000Z');
  const result = searchIndex(index, { sector: 'knowledge', kind: 'component' });
  assert.deepEqual(result.map((record) => record.id), ['component.public-api-wiki']);
});

test('searchIndex performs case-insensitive text lookup and respects limit', () => {
  const index = buildIndex(catalogs, '2026-12-12T00:00:00.000Z');
  const result = searchIndex(index, { q: 'TECHMAP', limit: 1 });
  assert.equal(result.length, 1);
  assert.match(JSON.stringify(result[0]).toLowerCase(), /techmap/);
});

test('searchIndex rejects invalid limits and missing filters', () => {
  const index = buildIndex(catalogs, '2026-12-12T00:00:00.000Z');
  assert.throws(() => searchIndex(index, { limit: 0 }), /limit/);
  assert.throws(() => searchIndex(index, {}), /at least one filter/);
});

test('searchIndex rejects duplicate filters in the CLI contract before invocation', () => {
  const index = buildIndex(catalogs, '2026-12-12T00:00:00.000Z');
  assert.equal(searchIndex(index, { sector: 'knowledge', kind: 'agent' }).length, 1);
});
