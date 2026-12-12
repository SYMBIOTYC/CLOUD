import { searchIndex } from './techmap-index-lib.mjs';

export const TECHMAP_INDEX_URL = 'https://symbiotyc.github.io/CLOUD/techmap/index.json';
export const DEFAULT_CACHE_TTL_MS = 60_000;
export const DEFAULT_FRESHNESS_TTL_MS = Object.freeze({
  api: 7 * 24 * 60 * 60 * 1000,
  agent: 24 * 60 * 60 * 1000,
  component: 7 * 24 * 60 * 60 * 1000,
  relation: 7 * 24 * 60 * 60 * 1000,
  parameter: 7 * 24 * 60 * 60 * 1000
});

const ALLOWED_KINDS = new Set(Object.keys(DEFAULT_FRESHNESS_TTL_MS));
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export class TechMapLookupError extends Error {
  constructor(code, message, status) {
    super(message);
    this.name = 'TechMapLookupError';
    this.code = code;
    if (status !== undefined) this.status = status;
  }
}

function isValidDate(value) {
  if (typeof value !== 'string' || !DATE_PATTERN.test(value)) return false;
  const date = new Date(value + 'T00:00:00.000Z');
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function validateIndex(index) {
  if (!index || typeof index !== 'object' || Array.isArray(index)) {
    throw new TechMapLookupError('INVALID_INDEX', 'TechMap index must be an object');
  }
  if (index.schema_version !== '1.0') {
    throw new TechMapLookupError('INVALID_INDEX', 'Unsupported TechMap schema_version');
  }
  if (!Array.isArray(index.records)) {
    throw new TechMapLookupError('INVALID_INDEX', 'TechMap records must be an array');
  }
  if (!Number.isInteger(index.record_count) || index.record_count !== index.records.length) {
    throw new TechMapLookupError('INVALID_INDEX', 'TechMap record_count does not match records length');
  }
  if (!index.kinds || typeof index.kinds !== 'object' || Array.isArray(index.kinds)) {
    throw new TechMapLookupError('INVALID_INDEX', 'TechMap kinds summary is required');
  }

  const ids = new Set();
  const counts = Object.fromEntries([...ALLOWED_KINDS].map((kind) => [kind, 0]));
  for (const [position, record] of index.records.entries()) {
    if (!record || typeof record !== 'object' || Array.isArray(record)) {
      throw new TechMapLookupError('INVALID_INDEX', 'TechMap record ' + position + ' must be an object');
    }
    if (typeof record.id !== 'string' || !record.id.trim()) {
      throw new TechMapLookupError('INVALID_INDEX', 'TechMap record ' + position + ' has no stable ID');
    }
    if (ids.has(record.id)) {
      throw new TechMapLookupError('INVALID_INDEX', 'TechMap duplicate stable ID: ' + record.id);
    }
    ids.add(record.id);
    if (!ALLOWED_KINDS.has(record.kind)) {
      throw new TechMapLookupError('INVALID_INDEX', 'TechMap record has unsupported kind: ' + record.kind);
    }
    counts[record.kind] += 1;
    if (typeof record.status !== 'string' || !record.status.trim()) {
      throw new TechMapLookupError('INVALID_INDEX', 'TechMap record ' + record.id + ' has no status');
    }
    if (typeof record.source_ref !== 'string' || !record.source_ref.trim()) {
      throw new TechMapLookupError('INVALID_INDEX', 'TechMap record ' + record.id + ' has no source_ref');
    }
    if (!isValidDate(record.snapshot_date)) {
      throw new TechMapLookupError('INVALID_INDEX', 'TechMap record ' + record.id + ' has an invalid snapshot_date');
    }
  }

  for (const kind of ALLOWED_KINDS) {
    if (!Number.isInteger(index.kinds[kind]) || index.kinds[kind] !== counts[kind]) {
      throw new TechMapLookupError('INVALID_INDEX', 'TechMap kinds count does not match records for ' + kind);
    }
  }
  if (typeof index.generated_at !== 'string' || !Number.isFinite(Date.parse(index.generated_at))) {
    throw new TechMapLookupError('INVALID_INDEX', 'TechMap generated_at must be a valid timestamp');
  }
  return index;
}

export function createTechMapClient({
  fetchImpl = globalThis.fetch,
  indexUrl = TECHMAP_INDEX_URL,
  cacheTtlMs = DEFAULT_CACHE_TTL_MS,
  freshnessTtlMs = DEFAULT_FRESHNESS_TTL_MS,
  now = () => Date.now()
} = {}) {
  if (typeof fetchImpl !== 'function') {
    throw new TechMapLookupError('CONFIG_ERROR', 'A Fetch-compatible implementation is required');
  }
  if (typeof indexUrl !== 'string' || !indexUrl.startsWith('https://')) {
    throw new TechMapLookupError('CONFIG_ERROR', 'TechMap index URL must use HTTPS');
  }
  if (!Number.isFinite(cacheTtlMs) || cacheTtlMs < 0) {
    throw new TechMapLookupError('CONFIG_ERROR', 'cacheTtlMs must be a non-negative number');
  }

  let cachedIndex;
  let cachedAt = 0;

  async function loadIndex({ forceRefresh = false } = {}) {
    const currentTime = now();
    if (!forceRefresh && cachedIndex && currentTime - cachedAt < cacheTtlMs) {
      return { index: cachedIndex, cache: 'hit' };
    }

    let response;
    try {
      response = await fetchImpl(indexUrl, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        credentials: 'omit',
        cache: 'no-store'
      });
    } catch {
      throw new TechMapLookupError('NETWORK_ERROR', 'Unable to retrieve the public TechMap index');
    }

    if (!response?.ok) {
      throw new TechMapLookupError('HTTP_ERROR', 'TechMap index request failed with HTTP ' + (response?.status ?? 'unknown'), response?.status);
    }

    let payload;
    try {
      payload = await response.json();
    } catch {
      throw new TechMapLookupError('INVALID_JSON', 'TechMap index response is not valid JSON');
    }

    const index = validateIndex(payload);
    cachedIndex = index;
    cachedAt = currentTime;
    return { index, cache: 'miss' };
  }

  async function lookup(filters = {}) {
    const { forceRefresh = false, ...searchFilters } = filters;
    const { index, cache } = await loadIndex({ forceRefresh });
    const results = searchIndex(index, searchFilters).map((record) => {
      const snapshotTime = Date.parse(record.snapshot_date + 'T00:00:00.000Z');
      const ttl = freshnessTtlMs[record.kind];
      const validTtl = Number.isFinite(ttl) && ttl >= 0;
      const stale = !validTtl || !Number.isFinite(snapshotTime) || now() - snapshotTime > ttl;
      return { ...record, freshness: stale ? 'stale' : 'fresh' };
    });
    return {
      schemaVersion: index.schema_version,
      generatedAt: index.generated_at,
      cache,
      results
    };
  }

  return Object.freeze({ loadIndex, lookup });
}
