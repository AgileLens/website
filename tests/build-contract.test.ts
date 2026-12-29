import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { Writable } from 'node:stream';
import { once } from 'node:events';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { products } from '../src/data/products.ts';
import { previewServer } from '../scripts/preview.mjs';
import { loadSite } from './support/render.ts';

test('local preview serves clean static routes, redirects and 404s without a network socket', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'website-preview-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  writeFileSync(join(dir, 'team.html'), 'Team');
  const server = previewServer(dir);
  const request = async (url: string) => {
    const chunks: Buffer[] = [];
    const headers: Record<string, string> = {};
    const res = Object.assign(new Writable({
      write(chunk, _encoding, done) { chunks.push(chunk); done(); },
    }), {
      statusCode: 0,
      setHeader(key: string, value: string) { headers[key] = value; },
      writeHead(status: number, values: object) { this.statusCode = status; Object.assign(headers, values); },
    });
    const finish = once(res, 'finish');
    server.emit('request', { url, headers: {}, method: 'GET' }, res);
    await finish;
    return { status: res.statusCode, body: Buffer.concat(chunks).toString(), headers };
  };
  assert.equal((await request('/team')).body, 'Team');
  assert.equal((await request('/missing')).status, 404);
  const legacy = await request('/portfolio/ny-dbox-holodeck');
  assert.equal(legacy.status, 308);
  assert.equal(legacy.headers.Location, '/portfolio/ny-dbox-space');
});

test('homepage exposes each canonical product card exactly once', () => {
  const home = loadSite('./src/app/page.tsx').default;
  const html = renderToStaticMarkup(createElement(home));
  for (const product of products) {
    assert.equal(html.split(`href="/products/${product.slug}"`).length, 2, product.slug);
  }
});

test('standalone route renders only its main content while normal pages retain site navigation', () => {
  const { LayoutRouterContext } = loadSite('next/dist/shared/lib/app-router-context.shared-runtime');
  const Frame = loadSite('./src/components/SiteFrame.tsx').default;
  const render = (segment: string) => renderToStaticMarkup(createElement(LayoutRouterContext.Provider, {
    value: { parentTree: ['', { children: [segment, {}] }] },
  }, createElement(Frame, {
    navigation: createElement('nav'), footer: createElement('footer'),
  }, 'Page')));
  assert.equal(render('(standalone)'), '<main id="content" tabindex="-1" class="flex-1 outline-none">Page</main>');
  assert.equal(render('portfolio'), '<a href="#content" class="skip-link">Skip to content</a><nav></nav><main id="content" tabindex="-1" class="flex-1 outline-none">Page</main><footer></footer>');
});
