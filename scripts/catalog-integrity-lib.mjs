const FAMILIES = [
  { key: 'apis', collection: 'entries', required: ['id', 'sector', 'method', 'path', 'side_effect', 'status', 'auth'] },
  { key: 'agents', collection: 'agents', required: ['id', 'sector', 'role', 'status', 'capabilities', 'allowed_tools', 'authorization'] },
  { key: 'components', collection: 'components', required: ['id', 'sector', 'name', 'status'] },
  { key: 'relations', collection: 'relationships', required: ['id', 'from', 'to', 'type', 'status'] },
  { key: 'parameters', collection: 'parameters', required: ['id', 'sector', 'name', 'value', 'value_type', 'status'] }
];

const METHODS = new Set(['GET', 'POST', 'PUT', 'PATCH', 'DELETE']);
const ID_PATTERN = /^[a-z0-9]+(?:[.-][a-z0-9_]+)+$/;
const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIMESTAMP_PATTERN = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d{1,9})?(?:Z|[+-]\d{2}:\d{2})$/;
const SECRET_PATTERNS = [
  /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/i,
  /\bgh[pousr]_[A-Za-z0-9]{20,}\b/,
  /\bgithub_pat_[A-Za-z0-9_]{20,}\b/,
  /\bAKIA[0-9A-Z]{16}\b/,
  /\bBearer\s+[A-Za-z0-9._~+/-]{20,}/i,
  /\b(?:api[_-]?key|access[_-]?token|client[_-]?secret)\s*[:=]\s*["']?[A-Za-z0-9/_+=.-]{20,}/i
];

function isValidDate(value) {
  const match = typeof value === 'string' && value.match(DATE_PATTERN);
  if (!match) return false;
  const [, year, month, day] = match;
  const date = new Date(value + 'T00:00:00.000Z');
  return date.getUTCFullYear() === Number(year)
    && date.getUTCMonth() + 1 === Number(month)
    && date.getUTCDate() === Number(day);
}

function isValidTimestamp(value) {
  const match = typeof value === 'string' && value.match(TIMESTAMP_PATTERN);
  if (!match || !isValidDate(match[1])) return false;
  const hour = Number(match[2]);
  const minute = Number(match[3]);
  const second = Number(match[4]);
  return hour <= 23 && minute <= 59 && second <= 59 && Number.isFinite(Date.parse(value));
}

function isSafeSourceReference(value) {
  if (typeof value !== 'string' || !value.trim()) return false;
  const ref = value.trim();
  if (ref.startsWith('https://')) {
    try {
      const url = new URL(ref);
      return Boolean(url.hostname) && !url.username && !url.password;
    } catch {
      return false;
    }
  }
  if (ref.startsWith('evidence:')) return /^evidence:[a-z0-9][a-z0-9._-]*$/.test(ref);
  if (ref.startsWith('/') || ref.includes('\\') || /(^|\/)\.\.?($|\/)/.test(ref)) return false;
  return /^[A-Za-z0-9._-]+(?:\/[A-Za-z0-9._ -]+)*$/.test(ref);
}

export function validateCatalogs(catalogs, statusVocabulary) {
  const errors = [];
  const ids = new Set();
  const componentIds = new Set();
  const routes = new Set();
  const counts = {};

  if (!statusVocabulary || typeof statusVocabulary !== 'object') {
    throw new Error('Catalog integrity validation failed:\n- status vocabulary is required');
  }

  for (const family of FAMILIES) {
    const document = catalogs?.[family.key];
    if (!document || typeof document !== 'object' || Array.isArray(document)) {
      errors.push(family.key + ': catalog document is required');
      continue;
    }
    if (document.schema_version !== '1.0') errors.push(family.key + ': schema_version must be 1.0');
    if (!isValidDate(document.snapshot_date)) errors.push(family.key + ': invalid snapshot_date');
    const items = document[family.collection];
    if (!Array.isArray(items)) {
      errors.push(family.key + ': ' + family.collection + ' must be an array');
      continue;
    }
    counts[family.key] = items.length;
    const vocabulary = statusVocabulary[family.key];
    if (!Array.isArray(vocabulary) || vocabulary.length === 0 || vocabulary.some((value) => typeof value !== 'string' || !value.trim()) || new Set(vocabulary).size !== vocabulary.length) {
      errors.push(family.key + ': status vocabulary must be a non-empty unique string array');
    }
    const allowedStatuses = new Set(Array.isArray(vocabulary) ? vocabulary : []);

    for (const [index, item] of items.entries()) {
      const label = family.key + '[' + index + ']';
      if (!item || typeof item !== 'object' || Array.isArray(item)) {
        errors.push(label + ': record must be an object');
        continue;
      }
      for (const field of family.required) {
        const value = item[field];
        const empty = value === undefined || value === null || value === ''
          || (Array.isArray(value) && !['capabilities', 'allowed_tools'].includes(field));
        if (empty) errors.push(label + ': required field ' + field + ' is missing');
      }
      if (typeof item.id === 'string') {
        if (!ID_PATTERN.test(item.id)) errors.push(label + ': invalid stable ID ' + item.id);
        if (ids.has(item.id)) errors.push('duplicate stable ID across catalogs: ' + item.id);
        ids.add(item.id);
        if (family.key === 'components') componentIds.add(item.id);
      }
      if (typeof item.status === 'string' && allowedStatuses.size && !allowedStatuses.has(item.status)) {
        errors.push(label + ': unknown status ' + item.status);
      }
      if (family.key === 'apis') {
        if (!METHODS.has(item.method)) errors.push(label + ': invalid HTTP method ' + item.method);
        if (typeof item.path !== 'string' || !item.path.startsWith('/')) errors.push(label + ': API path must start with /');
        const route = item.method + ' ' + item.path;
        if (routes.has(route)) errors.push('duplicate API route: ' + route);
        routes.add(route);
      }
      if (family.key === 'agents') {
        for (const field of ['capabilities', 'allowed_tools']) {
          if (!Array.isArray(item[field]) || item[field].some((entry) => typeof entry !== 'string')) {
            errors.push(label + ': ' + field + ' must be an array of strings');
          }
        }
      }
      const sourceRef = item.source_ref ?? item.source;
      if (!isSafeSourceReference(sourceRef)) errors.push(label + ': invalid source reference (missing or unsafe)');
      if (item.snapshot_date !== undefined && !isValidDate(item.snapshot_date)) errors.push(label + ': invalid snapshot_date');
      for (const field of ['observed_at', 'expires_at', 'created_at', 'updated_at']) {
        if (item[field] !== undefined && !isValidTimestamp(item[field])) errors.push(label + ': invalid timestamp ' + field);
      }
    }
  }

  const relations = catalogs?.relations?.relationships ?? [];
  for (const [index, edge] of relations.entries()) {
    if (edge?.from && !componentIds.has(edge.from)) errors.push('relations[' + index + ']: unknown relation source ' + edge.from);
    if (edge?.to && !componentIds.has(edge.to)) errors.push('relations[' + index + ']: unknown relation target ' + edge.to);
  }

  const serialized = JSON.stringify(catalogs);
  for (const pattern of SECRET_PATTERNS) {
    if (pattern.test(serialized)) errors.push('public catalog contains a secret pattern (' + pattern + ')');
  }

  if (errors.length) throw new Error('Catalog integrity validation failed:\n- ' + errors.join('\n- '));
  return { result: 'passed', counts };
}
