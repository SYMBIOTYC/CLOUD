import test from 'node:test';
import assert from 'node:assert/strict';
import { validateOpenApiCatalog } from '../scripts/openapi-catalog-contract.mjs';

const catalog = [
  { id: 'api.read', method: 'GET', path: '/v1/items', status: 'source_observed', auth: 'protected_auth_pending', side_effect: 'read', request_schema: 'unknown', response_schema: 'unknown' },
  { id: 'api.preview', method: 'POST', path: '/v1/preview', status: 'source_observed', auth: 'protected_auth_pending', side_effect: 'preview_only', request_schema: 'unknown', response_schema: 'unknown' }
];
const openapi = {
  openapi: '3.1.0',
  paths: {
    '/v1/items': { get: { operationId: 'listItems', 'x-symbiotyc-evidence': 'source-observed', 'x-symbiotyc-auth': 'protected-auth-pending', 'x-symbiotyc-schema-status': 'unverified', responses: { '200': { description: 'Unknown response shape', content: { 'application/json': { schema: { type: 'object', additionalProperties: true } } } } } } },
    '/v1/preview': { post: { operationId: 'previewItems', 'x-symbiotyc-evidence': 'source-observed', 'x-symbiotyc-auth': 'protected-auth-pending', 'x-symbiotyc-side-effect': 'preview-only', 'x-symbiotyc-schema-status': 'unverified', requestBody: { content: { 'application/json': { schema: { type: 'object', additionalProperties: true } } } }, responses: { '200': { description: 'Unknown response shape', content: { 'application/json': { schema: { type: 'object', additionalProperties: true } } } } } } }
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

test('rejects duplicate operation IDs and missing response contracts', () => {
  const broken = structuredClone(openapi);
  broken.paths['/v1/preview'].post.operationId = 'listItems';
  broken.paths['/v1/items'].get.responses = {};
  const errors = validateOpenApiCatalog(catalog, broken, []);
  assert.ok(errors.some((error) => error.includes('Duplicate operationId: listItems')));
  assert.ok(errors.some((error) => error.includes('Missing responses: GET /v1/items')));
});

test('rejects unknown schemas presented as verified or restrictive contracts', () => {
  const broken = structuredClone(openapi);
  delete broken.paths['/v1/preview'].post['x-symbiotyc-schema-status'];
  broken.paths['/v1/items'].get.responses['200'].content['application/json'].schema.additionalProperties = false;
  const errors = validateOpenApiCatalog(catalog, broken, []);
  assert.ok(errors.some((error) => error.includes('Schema verification status mismatch: POST /v1/preview')));
  assert.ok(errors.some((error) => error.includes('Unknown response schema must remain explicitly permissive: GET /v1/items')));
});

test('does not treat a catalog identifier suffix as a private hostname', () => {
  const errors = validateOpenApiCatalog(catalog, openapi, ['id: docs.search.local']);
  assert.ok(!errors.some((error) => error.includes('private hostname')));
});
