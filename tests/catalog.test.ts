import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { projects, categories, projectHref, getAdjacentProjects, getProjectBySlug, isListed, listedProjects, portfolioCategory, projectYears } from '../src/data/projects.ts';
import { products, getAdjacentProducts, getProductBySlug } from '../src/data/products.ts';
import { projectMetadata, productMetadata, pressLink, videoEmbed, webUrl } from '../src/lib/project-content.ts';
import { loadSite } from './support/render.ts';

const projectPage = loadSite('./src/app/portfolio/[slug]/page.tsx');
const productPage = loadSite('./src/app/products/[slug]/page.tsx');
const props = (slug: string) => ({ params: Promise.resolve({ slug }) });

test('all catalog slugs are unique, URL-safe and resolve to the original record', () => {
  for (const catalog of [projects, products]) {
    const slugs = catalog.map(x => x.slug);
    assert.equal(new Set(slugs).size, slugs.length);
    for (const slug of slugs) assert.match(slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  }
  for (const p of projects) assert.equal(getProjectBySlug(p.slug), p);
  for (const p of products) assert.equal(getProductBySlug(p.slug), p);
  assert.equal(getProjectBySlug('La Pasión XR'), undefined);
});

test('static params include direct-only pages, exclude custom destinations and retain redirect targets', async () => {
  const params = projectPage.generateStaticParams();
  assert.deepEqual(params, projects.filter(p => !p.href).map(({ slug }) => ({ slug })));
  assert.deepEqual(await productPage.generateStaticParams(), products.map(({ slug }) => ({ slug })));
  assert.ok(params.some(({ slug }: { slug: string }) => slug === 'mastaba'));
  assert.ok(!params.some(({ slug }: { slug: string }) => slug === 'unreal-nyc'));
  const config = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));
  for (const { source, destination } of config.redirects) {
    assert.ok(!projects.some(p => projectHref(p) === source));
    assert.ok(projects.some(p => projectHref(p) === destination));
  }
  for (const slug of ['missing', 'unreal-nyc']) {
    await assert.rejects(projectPage.default(props(slug)), /404/);
    await assert.rejects(projectPage.generateMetadata(props(slug)), /404/);
  }
  await assert.rejects(productPage.default(props('missing')), /404/);
});

test('neighbor navigation handles both boundaries, custom routes, unknown slugs and unlisted entries', async () => {
  for (const get of [getAdjacentProducts, getAdjacentProjects]) assert.deepEqual(get('missing'), { prev: null, next: null });
  const listed = projects.filter(isListed);
  listed.forEach((p, i) => assert.deepEqual(getAdjacentProjects(p.slug), { prev: listed[i - 1] ?? null, next: listed[i + 1] ?? null }));
  products.forEach((p, i) => assert.deepEqual(getAdjacentProducts(p.slug), { prev: products[i - 1] ?? null, next: products[i + 1] ?? null }));
  const detail = renderToStaticMarkup(await projectPage.default(props('frederic-church-ombra-exhibition')));
  assert.match(detail, /href="\/unrealnyc"/);
  assert.doesNotMatch(detail, /href="\/portfolio\/unreal-nyc"/);
});

test('category URL state resets on absent/unknown values and includes secondary matches', () => {
  for (const input of [null, '', 'bogus']) assert.equal(portfolioCategory(input), 'All');
  for (const c of categories.slice(1)) {
    assert.equal(portfolioCategory(c), c);
    assert.deepEqual(new Set(listedProjects(c)), new Set(projects.filter(p => isListed(p) && [p.category1, p.category2].includes(c))));
  }
  assert.ok(listedProjects('Social Impact').some(p => p.category2 === 'Social Impact'));
  assert.ok(!listedProjects('All').some(p => p.hidden));
});

test('featured-first descending sort uses known years, preserves ties and leaves input intact', () => {
  const record = projects[0];
  const sample = [
    { ...record, slug: 'unknown', yearStarted: '', yearCompleted: '', featured: false },
    { ...record, slug: 'fallback', yearStarted: '2022', yearCompleted: 'TBD', featured: false },
    { ...record, slug: 'tie', yearStarted: '2022', yearCompleted: '', featured: false },
    { ...record, slug: 'featured', yearCompleted: '2010', featured: true },
    { ...record, slug: 'draft', status: 'Prospect' },
  ];
  assert.deepEqual(listedProjects('All', sample).map(p => p.slug), ['featured', 'fallback', 'tie', 'unknown']);
  assert.equal(sample[0].slug, 'unknown');
});

test('detail years include completion-only projects and open-ended ranges', async () => {
  for (const [yearStarted, yearCompleted, expected] of [['', '2021', '2021'], ['2019', '2019', '2019'], ['2020', '', '2020 - Present'], ['2020', '2022', '2020 - 2022'], ['', '', '']]) {
    assert.equal(projectYears({ ...projects[0], yearStarted, yearCompleted }), expected);
  }
  const html = renderToStaticMarkup(await projectPage.default(props('david-geffen-hall')));
  assert.match(html, /Year Released<\/div><div[^>]*>2021/);
});

test('real metadata exports resolve local and remote previews and fall back to descriptive copy', async () => {
  for (const p of projects.filter(p => !p.href)) {
    const meta = await projectPage.generateMetadata(props(p.slug));
    assert.deepEqual(meta, projectMetadata(p));
    assert.equal(meta.alternates.canonical, 'https://www.agilelens.com' + projectHref(p));
    assert.equal(meta.openGraph.url, meta.alternates.canonical);
    assert.ok(meta.description && meta.title.includes(p.name));
    assert.equal(meta.openGraph.images[0], new URL(p.image, 'https://www.agilelens.com').href);
  }
  for (const p of products) {
    const meta = await productPage.generateMetadata(props(p.slug));
    assert.deepEqual(meta, productMetadata(p));
    assert.equal(meta.openGraph.url, 'https://www.agilelens.com/products/' + p.slug);
    assert.equal(meta.openGraph.images[0], new URL(p.image, meta.openGraph.url).href);
  }
});

test('video URLs use exact provider hosts and IDs and tolerate query parameters', () => {
  const id = 'iqZQZzXkTRQ';
  for (const url of [`https://youtu.be/${id}?si=share`, `https://youtube.com/watch?t=20&v=${id}`, `https://www.youtube.com/embed/${id}`]) {
    assert.equal(videoEmbed(url)?.src, `https://www.youtube.com/embed/${id}`);
  }
  assert.equal(videoEmbed('https://vimeo.com/874205089')?.src, 'https://player.vimeo.com/video/874205089');
  assert.equal(videoEmbed('https://drive.google.com/file/d/test_123/view?usp=sharing')?.src, 'https://drive.google.com/file/d/test_123/preview');
  for (const url of ['https://notyoutube.com/watch?v=' + id, 'https://youtu.be/x', '/vimeo.com/1', 'https://example.com/vimeo.com/123']) assert.equal(videoEmbed(url), null);
  for (const p of projects.filter(p => !p.href)) {
    for (const url of p.videos ?? (p.video ? [p.video] : [])) assert.ok(videoEmbed(url), p.slug);
  }
});

test('press and external links retain valid text and only make explicit HTTP(S) destinations clickable', () => {
  const url = 'https://example.org/report_(2025)';
  assert.deepEqual(pressLink(`[Review](${url})`), { label: 'Review', url });
  assert.deepEqual(pressLink(url), { label: url, url });
  for (const text of ['A citation', 'httpoops', '/relative', '//remote.test', 'data:text/plain,text', 'https://bad host']) {
    assert.equal(webUrl(text), null);
    assert.equal(pressLink(text), null);
  }
});
