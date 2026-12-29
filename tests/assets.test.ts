import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ts from 'typescript';
import { projects, imageMap } from '../src/data/projects.ts';
import { products } from '../src/data/products.ts';
import { presentations } from '../src/data/presentations.ts';
import { siteOrigin, webUrl } from '../src/lib/project-content.ts';
import { loadSite } from './support/render.ts';

const root = fileURLToPath(new URL('../', import.meta.url));
const publicFiles = new Set(readdirSync(join(root, 'public'), { recursive: true, withFileTypes: true })
  .filter(entry => entry.isFile())
  .map(entry => join(entry.parentPath, entry.name).slice(join(root, 'public').length)));

function checkAsset(value: string) {
  if (/^https?:\/\//i.test(value)) {
    const url = webUrl(value);
    assert.ok(url, value);
    if (url.origin !== siteOrigin) return; // External resources stay offline.
    value = url.pathname;
  }
  assert.ok(value.startsWith('/') && !value.startsWith('//'), value);
  const path = decodeURIComponent(new URL(value, siteOrigin).pathname);
  assert.ok(publicFiles.has(path), `Missing public file (exact case): ${value}`);
}

test('every curated card, gallery, fallback and product image or deck exists', () => {
  for (const p of projects) {
    if (p.image) checkAsset(p.image);
    p.images.forEach(checkAsset);
  }
  Object.values(imageMap).forEach(checkAsset);
  for (const p of products) {
    checkAsset(p.image);
    if (p.deckUrl) checkAsset(p.deckUrl.replace(/\/?$/, '/index.html'));
  }
  assert.throws(() => checkAsset('/logos/icon.svg'), /exact case/);
  assert.throws(() => checkAsset('logos/Icon.svg'));
});

test('literal media references in production source use deployable paths', () => {
  const dir = join(root, 'src');
  for (const file of readdirSync(dir, { recursive: true, encoding: 'utf8' })) {
    if (!/\.tsx?$/.test(file)) continue;
    const source = ts.createSourceFile(file, readFileSync(join(dir, file), 'utf8'), ts.ScriptTarget.Latest, false);
    function visit(node: ts.Node) {
      if (ts.isStringLiteralLike(node) && /\.(avif|gif|jpe?g|png|svg|webp|mp4|webm|glb|splat)(?:[?#].*)?$/i.test(node.text)) {
        checkAsset(node.text);
      }
      ts.forEachChild(node, visit);
    }
    visit(source);
  }
});

test('the rendered event marquee loads both copies of each photo and the featured event is dated', () => {
  const html = renderToStaticMarkup(createElement(loadSite('./src/app/unrealnyc/page.tsx').default));
  const sources = [...html.matchAll(/<img\b[^>]*\bsrc="([^"]+)"/g)].map(m => m[1]);
  sources.forEach(checkAsset);
  const photos = sources.filter(s => s.startsWith('/_media/unrealnyc/photos/'));
  assert.ok(photos.length >= 2);
  assert.deepEqual(photos.slice(0, photos.length / 2), photos.slice(photos.length / 2));
  assert.match(html, /Past event/);
  assert.doesNotMatch(html, />RSVP on /);
});

test('static deck entry points, case images, favicons and absolute share images exist', () => {
  const pages = [...presentations.map(p => `/presentations/${p.slug}`), '/decks/holodeck-anywhere'];
  for (const page of pages) {
    checkAsset(page + '/index.html');
    const html = readFileSync(join(root, 'public', page, 'index.html'), 'utf8');
    const image = /property="og:image" content="([^"]+)"/.exec(html)?.[1];
    assert.ok(image?.startsWith(siteOrigin + '/'), page);
    checkAsset(image!);
    for (const [, asset] of html.matchAll(/(?:bgImg|img):\s*'((?:images\/|\/portfolio\/)[^']+)'/g)) {
      checkAsset(asset.startsWith('/') ? asset : page + '/' + asset);
    }
    for (const [, asset] of html.matchAll(/\$\{ASSET_BASE\}(media\/[\w.-]+)/g)) checkAsset(page + '/' + asset);
    for (const [, href] of html.matchAll(/rel="icon"[^>]+href="([^"]+)"/g)) checkAsset(href);
  }
});
