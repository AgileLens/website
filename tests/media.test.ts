import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { imageProps, mediaInfo, mediaUrl } from '../src/lib/media.ts';
import { listedProjects } from '../src/data/projects.ts';
import { products } from '../src/data/products.ts';
import { team } from '../src/data/team.ts';
import { loadSite } from './support/render.ts';

const publicDir = fileURLToPath(new URL('../public', import.meta.url));
const onDisk = (url: string) => publicDir + decodeURIComponent(url);

test('every card, gallery, product and team image has derivatives that exist', () => {
  const sources = [
    ...listedProjects('All').flatMap(p => [p.image, ...p.images]),
    ...products.map(p => p.image),
    ...team.map(t => t.photo),
  ].filter(Boolean);
  for (const src of sources) {
    const entry = mediaInfo(src);
    assert.ok(entry, `no derivative for ${src}`);
    for (const width of entry.sizes) assert.ok(existsSync(onDisk(mediaUrl(src, width))), `${src} ${width}`);
  }
});

test('srcset names real widths and unknown images pass through untouched', () => {
  const props = imageProps('/portfolio/the-harmnf/01.jpg', '50vw');
  assert.match(props.srcSet ?? '', /-320\.webp 320w, /);
  assert.equal(props.sizes, '50vw');
  assert.deepEqual(imageProps('/logos/Icon.svg'), { src: '/logos/Icon.svg' });
});

test('derivative URLs written into stylesheets exist', () => {
  const css = readFileSync(new URL('../src/app/globals.css', import.meta.url), 'utf8');
  const urls = [...css.matchAll(/url\('(\/_media\/[^']+)'\)/g)].map(m => m[1]);
  assert.equal(urls.length, 2);
  for (const url of urls) assert.ok(existsSync(onDisk(url)), url);
});

test('GIFs over 1 MB have a much smaller video to play instead', () => {
  const big = readdirSync(publicDir + '/portfolio', { recursive: true, encoding: 'utf8' })
    .filter(f => f.endsWith('.gif') && statSync(`${publicDir}/portfolio/${f}`).size > 1_000_000);
  assert.ok(big.length > 0);
  for (const file of big) {
    const video = mediaInfo(`/portfolio/${file}`)?.video;
    assert.ok(video, `${file}: add an .mp4 beside it`);
    assert.ok(statSync(onDisk(video)).size < statSync(`${publicDir}/portfolio/${file}`).size / 5, file);
  }
});

test('the sitemap lists public pages only', () => {
  const sitemap = loadSite('./src/app/sitemap.ts').default as () => { url: string }[];
  const paths = sitemap().map(e => new URL(e.url).pathname);
  assert.equal(new Set(paths).size, paths.length);
  assert.ok(paths.includes('/portfolio/the-orchard'));
  for (const hidden of ['/subscribe', '/mountain-view', '/saved-lab']) {
    assert.ok(!paths.some(p => p.startsWith(hidden)), hidden);
  }
});
