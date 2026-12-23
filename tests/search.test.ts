import test from 'node:test';
import assert from 'node:assert/strict';
import { buildIndex, normalize, search, type SearchDoc } from '../src/lib/search.ts';
import { siteDocs, siteIndex } from '../src/lib/site-index.ts';

const titles = (query: string) => search(siteIndex(), query).hits.map(h => h.doc.title);

test('British and American theater spellings, and a half-typed one, find the same work', () => {
  const american = titles('theater');
  assert.deepEqual(titles('theatre'), american);
  assert.deepEqual(titles('Theatr').sort(), [...american].sort());
  for (const name of ['Ed Sullivan Theater', 'A Christmas Carol VR', 'Your Mind, Girls...', 'The Orchard']) {
    assert.ok(american.includes(name), name);
  }
});

test('accents, punctuation, joined words and alternate names do not hide a project', () => {
  assert.equal(titles('pasion')[0], 'La Pasión XR');
  assert.equal(titles('lovebird')[0], 'Love Bird');
  assert.equal(titles('skii')[0], 'SK-II');
  assert.equal(titles('your mind girls')[0], 'Your Mind, Girls...');
  assert.deepEqual(titles('motion capture'), titles('mocap'));
  assert.deepEqual(titles('virtual reality'), titles('vr'));
});

test('typos still find the work, but nonsense finds nothing', () => {
  assert.ok(titles('hollodeck').includes('Holodeck Anywhere'));
  assert.ok(titles('architecure').includes('Statue of Liberty Museum'));
  assert.deepEqual(titles('zzzzqqq'), []);
  assert.deepEqual(titles(''), []);
  assert.deepEqual(titles('   '), []);
});

test('every word must match, and a near miss is reported as partial', () => {
  assert.deepEqual(titles('joby dubai'), ['Joby Aviation Dubai']);
  const result = search(siteIndex(), 'joby zzzzqqq');
  assert.equal(result.partial, true);
  assert.ok(result.hits.length >= 2);
});

test('short words match whole words only, so "ar" is not every architecture project', () => {
  const doc = (title: string, text: string): SearchDoc => ({ group: 'Project', title, href: title, fields: [{ text, weight: 3 }] });
  const index = buildIndex([doc('One', 'architecture'), doc('Two', 'an AR app')]);
  assert.deepEqual(search(index, 'ar').hits.map(h => h.doc.title), ['Two']);
});

test('a match outside the title explains itself', () => {
  const [hit] = search(siteIndex(), 'mocopi').hits;
  assert.match(hit.excerpt ?? '', /mocopi/i);
});

test('every result links somewhere once', () => {
  const docs = siteDocs();
  assert.equal(new Set(docs.map(d => d.group + d.href + d.title)).size, docs.length);
  assert.equal(docs.filter(d => d.href === '/unrealnyc').length, 1);
  for (const d of docs) assert.ok(d.href.startsWith('/'), d.title);
});

test('normalizing is stable', () => {
  for (const text of ['Apple Vision Pro', 'La Pasión — Theatre & Dance', "Frederic Church's Ombra"]) {
    assert.equal(normalize(normalize(text)), normalize(text));
  }
});
