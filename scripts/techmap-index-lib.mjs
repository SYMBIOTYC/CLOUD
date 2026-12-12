const COLLECTIONS = [
  ['api', 'apis', 'catalog/apis.yaml'],
  ['agent', 'agents', 'catalog/agents.yaml'],
  ['component', 'components', 'catalog/components.yaml'],
  ['relation', 'relations', 'catalog/relations.yaml'],
  ['parameter', 'parameters', 'catalog/platform-parameters.yaml']
];

export function buildIndex(catalogs, generatedAt = new Date().toISOString()) {
  const records = [];
  const seenIds = new Set();
  const snapshotDates = catalogs.snapshot_dates ?? {};

  for (const [kind, collection, sourcePath] of COLLECTIONS) {
    for (const item of catalogs[collection] ?? []) {
      if (!item?.id || !item?.status) {
        throw new Error(`Invalid ${kind} record: stable id and status are required`);
      }
      if (seenIds.has(item.id)) {
        throw new Error(`Duplicate TechMap ID across catalogs: ${item.id}`);
      }
      seenIds.add(item.id);
      records.push({
        ...item,
        id: item.id,
        kind,
        source_ref: item.source_ref ?? item.source ?? sourcePath,
        snapshot_date: item.snapshot_date ?? snapshotDates[collection] ?? generatedAt
      });
    }
  }

  records.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  return {
    schema_version: '1.0',
    catalog: 'Symbiotyc Cloud TechMap Static Lookup Index',
    generated_at: generatedAt,
    snapshot_dates: snapshotDates,
    record_count: records.length,
    kinds: Object.fromEntries(COLLECTIONS.map(([kind, collection]) => [kind, (catalogs[collection] ?? []).length])),
    records
  };
}

export function searchIndex(index, filters = {}) {
  const { id, sector, kind, q, limit = 100 } = filters;
  if (!Number.isInteger(limit) || limit < 1 || limit > 500) throw new Error('limit must be an integer from 1 to 500');
  if (!id && !sector && !kind && !q) throw new Error('Provide at least one filter: id, sector, kind or q');
  const needle = q?.toLowerCase();
  return index.records.filter((record) => {
    if (id && record.id !== id) return false;
    if (sector && record.sector !== sector) return false;
    if (kind && record.kind !== kind) return false;
    if (needle && !JSON.stringify(record).toLowerCase().includes(needle)) return false;
    return true;
  }).slice(0, limit);
}
