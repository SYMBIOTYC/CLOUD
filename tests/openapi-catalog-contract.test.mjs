import test from 'node:test';
import assert from 'node:assert/strict';
import { validateOpenApiCatalog } from '../scripts/openapi-catalog-contract.mjs';

const catalog = [
  { id: 'api.read', method: 'GET', path: '/v1/items', status: 'source_observed', auth: 'protected_auth_pending', side_effect: 'read' },
  { id: 'api.preview', method: 'POST', path: '/v1/preview', status: 'source_observed', auth: 'protected_auth_pending', side_effect: 'preview_only' }
];
const openapi = {
  openapi: '3.1.0',
  paths: {
    '/v1/items': { get: { 'x-symbiotyc-evidence': 'source-observed', 'x-symbiotyc-auth': 'protected-auth-pending' } },
    '/v1/preview': { post: { 'x-symbiotyc-evidence': 'source-observed', 'x-symbiotyc-auth': 'protected-auth-pending', 'x-symbiotyc-side-effect': 'preview-only' } }
  }
};

test('accepts an exact catalog/OpenAPI route and evidence match', () => {
  assert.deepEqual(validateOpenApiCatalog(catalog, openapi, ['Public documentation only']), []);
});

test('rejects catalog routes missing from OpenAPI', () => {
  const errors = validateOpenApiCatalog(catalog, { ...openapi, paths: { '/v1/items': openapi.paths['/v1/items'] } }, []);
  assert.ok(errors.some((error) => error.includes('Missing OpenAPI operation: POST /v1/preview')));
});

test('rejects undocumented OpenAPI routes', () => {
  const extra = { ...openapi, paths: { ...openapi.paths, '/v1/hidden': { get: {} } } };
  const errors = validateOpenApiCatalog(catalog, extra, []);
  assert.ok(errors.some((error) => error.includes('Missing catalog entry: GET /v1/hidden')));
});

test('rejects evidence/auth/side-effect drift', () => {
  const drift = structuredClone(openapi);
  drift.paths['/v1/preview'].post['x-symbiotyc-side-effect'] = 'dispatch';
  const errors = validateOpenApiCatalog(catalog, drift, []);
  assert.ok(errors.some((error) => error.includes('side-effect mismatch: POST /v1/preview')));
});

test('rejects likely credentials and private network endpoints in public content', () => {
  const errors = validateOpenApiCatalog(catalog, openapi, ['token=ghp_abcdefghijklmnopqrstuvwxyz123456', 'https://10.0.0.8/admin']);
  assert.ok(errors.some((error) => error.includes('possible credential')));
  assert.ok(errors.some((error) => error.includes('private network address')));
  const hostErrors = validateOpenApiCatalog(catalog, openapi, ['https://control.internal/v1']);
  assert.ok(hostErrors.some((error) => error.includes('private hostname')));
});
