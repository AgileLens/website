import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { getProjectBySlug, slugify } from '../src/data/projects.ts';
import { getProductBySlug } from '../src/data/products.ts';
import { readColumns, readCsv } from './support/reference-csv.ts';

test('quoted cells preserve commas, doubled quotes, and embedded record separators', () => {
  assert.deepEqual(readCsv('\uFEFFname,note,other\r\n"One, Two","said ""yes""\r\nagain",\r\n'), [
    ['name', 'note', 'other'], ['One, Two', 'said "yes"\r\nagain', ''],
  ]);
  assert.deepEqual(readCsv('"",,""'), [['', '', '']]);
  assert.deepEqual(readCsv(''), []);
  assert.deepEqual(readCsv('a\rb\nc'), [['a'], ['b'], ['c']]);
});

test('rejects broken quoting, missing or ambiguous headings, and shifted records', () => {
  for (const bad of ['"open', 'par"t', '"end"x']) assert.throws(() => readCsv(bad), /quote/i);
  for (const bad of ['other', 'name,name']) assert.throws(() => readColumns(bad, ['name']), /column/);
  for (const bad of ['name,status\nx', 'name,status\nx,y,z']) {
    assert.throws(() => readColumns(bad, ['name']), /record 2/);
  }
  assert.deepEqual(readColumns('status,name,x,x,,\n,One,,,,', ['name', 'status']), [{ name: 'One', status: '' }]);
});

test('historical project names reconcile to curated routes, including retained slugs and product-only entries', () => {
  const source = readFileSync(new URL('../portfolio_data.csv', import.meta.url), 'utf8');
  const columns = ['Project Name', 'Status', 'Year Started', 'Year Completed', 'Brief Project Overview', 'Video', 'Image Carousel', 'Category 1', 'Category 2'];
  const rows = readColumns(source, columns);
  // Only public entries are expected to have routes. Other rows include old pitches,
  // incomplete projects and internal fees. The CSV predates several published pages.
  const referenceOnly = new Set(['I, Your Glass', "Kiehl's", 'Line!', 'Ink & Paint', 'Weapons Free', 'Virtually Tonight']);
  const aliases = new Map([
    ['BuildFinal_FINAL @ WLab', 'buildfinal-final'],
    ['RSC XR Network+ Grant (virtual rehearsal room)', 'virtual-rehearsal-room'],
  ]);
  const names = rows.map(r => r['Project Name'].trim());
  assert.equal(new Set(names).size, rows.length);
  for (const entry of rows) {
    const name = entry['Project Name'].trim();
    assert.ok(name && entry.Status);
    const slug = aliases.get(name) ?? slugify(name);
    if (referenceOnly.has(name)) continue;
    if (['Completed', 'In-Progress'].includes(entry.Status)) {
      assert.ok(getProjectBySlug(slug) ?? getProductBySlug(slug), name);
    }
    if (entry['Image Carousel']) assert.ok(URL.canParse(entry['Image Carousel']), name);
  }
  for (const alias of aliases.keys()) assert.ok(names.includes(alias));
  assert.ok(names.includes('PerforMR') && getProductBySlug('performr'));
  assert.ok(names.includes('La Pasión XR') && getProjectBySlug(slugify('La Pasión XR')));
  assert.ok(names.includes('Rice University Music and Performing Arts Center') && getProjectBySlug('rice-university-music-and-performing-arts-center'));
});
