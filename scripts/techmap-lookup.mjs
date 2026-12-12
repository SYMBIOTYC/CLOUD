import fs from 'node:fs';
import { searchIndex } from './techmap-index-lib.mjs';

const args = process.argv.slice(2);
const filters = {};
for (let i = 0; i < args.length; i += 2) {
  const key = args[i];
  const value = args[i + 1];
  if (!key?.startsWith('--') || value === undefined) throw new Error(`Expected --filter value, got ${key}`);
  const name = key.slice(2);
  if (!['id', 'sector', 'kind', 'q', 'limit'].includes(name)) throw new Error(`Unknown filter: ${name}`);
  if (Object.hasOwn(filters, name)) throw new Error(`Duplicate filter: ${name}`);
  filters[name] = name === 'limit' ? Number(value) : value;
}
const index = JSON.parse(fs.readFileSync('static/techmap/index.json', 'utf8'));
const results = searchIndex(index, filters);
console.log(JSON.stringify({ count: results.length, results }, null, 2));
