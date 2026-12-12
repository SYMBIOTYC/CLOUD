import test from 'node:test';
import assert from 'node:assert/strict';
import { validateCatalogs } from '../scripts/catalog-integrity-lib.mjs';

const vocabulary = {
  apis: ['source_observed'],
  agents: ['proposed'],
  components: ['deployed_http_verified'],
  relations: ['deployed_http_verified'],
  parameters: ['deployed_http_verified']
};

const valid = () => ({
  apis: { schema_version: '1.0', snapshot_date: '2026-12-02', entries: [{ id: 'api.control.providers', sector: 'control-plane', method: 'GET', path: '/v1/providers', side_effect: 'read', status: 'source_observed', auth: 'protected_auth_pending', source_ref: 'evidence:api-inventory-2026-12-02' }] },
  agents: { schema_version: '1.0', snapshot_date: '2026-12-02', agents: [{ id: 'agent.knowledge-curator', sector: 'knowledge', role: 'maintain TechMap', status: 'proposed', capabilities: ['lookup'], allowed_tools: [], authorization: 'not_granted', source_ref: 'catalog/agents.yaml' }] },
  components: { schema_version: '1.0', snapshot_date: '2026-12-12', components: [{ id: 'component.cloud', sector: 'platform', name: 'Cloud', status: 'deployed_http_verified', source: 'https://example.org/cloud' }] },
  relations: { schema_version: '1.0', snapshot_date: '2026-12-12', relationships: [{ id: 'edge.cloud.docs', from: 'component.cloud', to: 'component.cloud', type: 'publishes', status: 'deployed_http_verified', source_ref: 'evidence:edge-cloud-docs' }] },
  parameters: { schema_version: '1.0', snapshot_date: '2026-12-12', parameters: [{ id: 'docs.engine.version', sector: 'documentation', name: 'Engine', value: '1.0', value_type: 'semver', status: 'deployed_http_verified', source: 'docs/README.md' }] }
});

test('accepts complete catalogs with provenance and snapshot dates', () => {
  assert.doesNotThrow(() => validateCatalogs(valid(), vocabulary));
});

test('rejects missing required fields in every catalog family', () => {
  for (const [key, collection] of [['apis', 'entries'], ['agents', 'agents'], ['components', 'components'], ['relations', 'relationships'], ['parameters', 'parameters']]) {
    const fixture = valid();
    delete fixture[key][collection][0].id;
    assert.throws(() => validateCatalogs(fixture, vocabulary), /required field|stable ID/i, key);
  }
});

test('accepts existing stable IDs with underscore segments', () => {
  const fixture = valid();
  fixture.apis.entries[0].id = 'api.control.quotas_summary';
  assert.doesNotThrow(() => validateCatalogs(fixture, vocabulary));
});

test('rejects duplicate IDs across different catalogs', () => {
  const fixture = valid();
  fixture.agents.agents[0].id = fixture.apis.entries[0].id;
  assert.throws(() => validateCatalogs(fixture, vocabulary), /duplicate.*id/i);
});

test('rejects statuses outside the declared vocabulary', () => {
  const fixture = valid();
  fixture.components.components[0].status = 'healthy_without_evidence';
  assert.throws(() => validateCatalogs(fixture, vocabulary), /unknown status/i);
});

test('rejects relations with missing component endpoints', () => {
  const fixture = valid();
  fixture.relations.relationships[0].to = 'component.missing';
  assert.throws(() => validateCatalogs(fixture, vocabulary), /unknown relation target/i);
});

test('rejects unsafe or missing source references', () => {
  const fixture = valid();
  fixture.components.components[0].source = 'javascript:alert(1)';
  assert.throws(() => validateCatalogs(fixture, vocabulary), /invalid source reference/i);
  const missing = valid();
  delete missing.parameters.parameters[0].source;
  assert.throws(() => validateCatalogs(missing, vocabulary), /source reference/i);
});

test('rejects malformed catalog snapshot and observation timestamps', () => {
  const fixture = valid();
  fixture.components.snapshot_date = '2026-13-42';
  assert.throws(() => validateCatalogs(fixture, vocabulary), /snapshot_date/i);
  const observed = valid();
  observed.components.components[0].observed_at = 'yesterday';
  assert.throws(() => validateCatalogs(observed, vocabulary), /timestamp/i);
});

test('rejects secret-like values and private key material', () => {
  const fixture = valid();
  fixture.components.components[0].notes = 'token=ghp_123456789012345678901234567890123456';
  assert.throws(() => validateCatalogs(fixture, vocabulary), /secret pattern/i);
  const keyFixture = valid();
  keyFixture.components.components[0].notes = '-----BEGIN PRIVATE KEY-----';
  assert.throws(() => validateCatalogs(keyFixture, vocabulary), /secret pattern/i);
});
