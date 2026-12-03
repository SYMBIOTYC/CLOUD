const METHODS = new Set(['get', 'post', 'put', 'patch', 'delete', 'head', 'options', 'trace']);
const SECRET_PATTERNS = [
  /\bgh[pousr]_[A-Za-z0-9]{20,}\b/i,
  /\bsk-[A-Za-z0-9_-]{20,}\b/,
  /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
  /\bAKIA[0-9A-Z]{16}\b/,
  /\bBearer\s+[A-Za-z0-9._~+/-]{24,}/i
];
const PRIVATE_IP_PATTERNS = [
  /\b10(?:\.\d{1,3}){3}\b/,
  /\b192\.168(?:\.\d{1,3}){2}\b/,
  /\b172\.(?:1[6-9]|2\d|3[01])(?:\.\d{1,3}){2}\b/
];
const PRIVATE_HOST_PATTERN = /(?:https?:\/\/|wss?:\/\/)(?:localhost|(?:[a-z0-9-]+\.)+(?:internal|local|corp|lan))(?=[:/]|$)/i;

export function validateOpenApiCatalog(apis, openapi, publicTexts = []) {
  const errors = [];
  const catalogRoutes = new Map();
  const openapiRoutes = new Map();

  if (!openapi || typeof openapi !== 'object' || !openapi.paths || typeof openapi.paths !== 'object') {
    return ['OpenAPI document must contain a paths object'];
  }
  if (!Array.isArray(apis)) return ['API catalog entries must be an array'];
  if (openapi.openapi !== '3.1.0') errors.push('OpenAPI version must be 3.1.0');

  const operationIds = new Set();

  for (const api of apis) {
    const method = String(api.method || '').toUpperCase();
    const key = `${method} ${api.path}`;
    if (!METHODS.has(method.toLowerCase()) || !api.path) {
      errors.push(`Invalid catalog route: ${api.id || '(unknown)'}`);
      continue;
    }
    if (catalogRoutes.has(key)) errors.push(`Duplicate catalog route: ${key}`);
    catalogRoutes.set(key, api);
  }

  for (const [path, pathItem] of Object.entries(openapi.paths)) {
    for (const [method, operation] of Object.entries(pathItem || {})) {
      if (!METHODS.has(method.toLowerCase())) continue;
      const key = `${method.toUpperCase()} ${path}`;
      const operationId = operation.operationId;
      if (!operationId) errors.push(`Missing operationId: ${key}`);
      else if (operationIds.has(operationId)) errors.push(`Duplicate operationId: ${operationId}`);
      else operationIds.add(operationId);
      if (!operation.responses || typeof operation.responses !== 'object' || Object.keys(operation.responses).length === 0) {
        errors.push(`Missing responses: ${key}`);
      } else {
        for (const [code, response] of Object.entries(operation.responses)) {
          if (!response || typeof response.description !== 'string' || !response.description.trim()) {
            errors.push(`Missing response description: ${key} ${code}`);
          }
        }
      }
      if (openapiRoutes.has(key)) errors.push(`Duplicate OpenAPI operation: ${key}`);
      openapiRoutes.set(key, operation || {});
    }
  }

  for (const [key, api] of catalogRoutes) {
    const operation = openapiRoutes.get(key);
    if (!operation) {
      errors.push(`Missing OpenAPI operation: ${key}`);
      continue;
    }
    if (api.status === 'source_observed' && operation['x-symbiotyc-evidence'] !== 'source-observed') {
      errors.push(`Evidence status mismatch: ${key}`);
    }
    const expectedAuth = String(api.auth || '').replaceAll('_', '-');
    if (operation['x-symbiotyc-auth'] !== expectedAuth) errors.push(`Auth mismatch: ${key}`);
    if (api.side_effect === 'preview_only' && operation['x-symbiotyc-side-effect'] !== 'preview-only') {
      errors.push(`side-effect mismatch: ${key}`);
    }
    if ((api.request_schema === 'unknown' || api.response_schema === 'unknown') && operation['x-symbiotyc-schema-status'] !== 'unverified') {
      errors.push(`Schema verification status mismatch: ${key}`);
    }
    if (api.request_schema === 'unknown' && api.method === 'POST' && !operation.requestBody) {
      errors.push(`Unknown request schema must retain a requestBody placeholder: ${key}`);
    }
    if (api.response_schema === 'unknown') {
      const successResponses = Object.entries(operation.responses || {}).filter(([code]) => String(code).startsWith('2'));
      if (!successResponses.length || successResponses.some(([, response]) => {
        const schema = response?.content?.['application/json']?.schema;
        return !schema || schema.type !== 'object' || schema.additionalProperties !== true;
      })) errors.push(`Unknown response schema must remain explicitly permissive: ${key}`);
    }
  }

  for (const key of openapiRoutes.keys()) {
    if (!catalogRoutes.has(key)) errors.push(`Missing catalog entry: ${key}`);
  }

  const text = publicTexts.join('\n');
  if (SECRET_PATTERNS.some((pattern) => pattern.test(text))) errors.push('Public export contains a possible credential');
  if (PRIVATE_IP_PATTERNS.some((pattern) => pattern.test(text))) errors.push('Public export contains a private network address');
  if (PRIVATE_HOST_PATTERN.test(text)) errors.push('Public export contains a private hostname');

  return errors;
}
