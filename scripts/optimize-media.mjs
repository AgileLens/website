// Generates responsive WebP derivatives of every raster image in public/ media
// folders, plus a manifest the site uses to build srcset/width/height.
// Runs before dev, build and test. Originals are never modified.
//
//   public/portfolio/x/01.jpg  ->  public/_media/portfolio/x/01.jpg-640.webp ...
//
// An animated GIF with an .mp4 of the same name beside it is played as that
// video on the site; the derivative is a still from the middle of it.
import { createHash } from 'node:crypto';
import { copyFile, mkdir, readdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises';
import { availableParallelism } from 'node:os';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = fileURLToPath(new URL('..', import.meta.url));
const publicDir = join(root, 'public');
const outDir = join(publicDir, '_media');
const cacheDir = join(root, '.next', 'cache', 'media');
const manifestPath = join(root, 'src', 'data', 'media.generated.json');

const FOLDERS = ['home', 'logos', 'portfolio', 'products', 'team', 'unrealnyc'];
const FILES = ['sxsw-2026.jpg'];
const RASTER = /\.(jpe?g|png|gif|webp|avif)$/i;
const WIDTHS = [160, 320, 640, 960, 1280, 2000];
const QUALITY = 78;
const SETTINGS = `v2 q${QUALITY}`;

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true }).catch(() => []);
  const nested = await Promise.all(entries.map(e => e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));
  return nested.flat();
}

const exists = path => stat(path).then(() => true, () => false);

async function processImage(file) {
  const url = '/' + relative(publicDir, file).split(sep).join('/');
  const input = await readFile(file);
  const meta = await sharp(input).metadata();
  const video = file.replace(/\.gif$/i, '.mp4');
  const hasVideo = video !== file && await exists(video);
  // A derivative would freeze an animation, so without a video it stays as is.
  if ((meta.pages ?? 1) > 1 && !hasVideo) return null;
  // EXIF orientations 5-8 swap the displayed width and height.
  const turned = (meta.orientation ?? 1) >= 5;
  const width = turned ? meta.height : meta.width;
  const height = turned ? meta.width : (meta.pageHeight ?? meta.height);
  const largest = Math.min(width, WIDTHS.at(-1));
  // Skip sizes within 15% of the largest one; they would save almost nothing.
  const widths = [...WIDTHS.filter(w => w < largest * 0.85), largest];
  // Animations often open on a blank frame, so the still is taken mid-way.
  const still = Math.floor((meta.pages ?? 1) / 2);
  const hash = createHash('sha1').update(input).update(SETTINGS).digest('hex');

  for (const w of widths) {
    const cached = join(cacheDir, `${hash}-${w}.webp`);
    if (!(await exists(cached))) {
      const tmp = `${cached}.${process.pid}.tmp`;
      await sharp(input, { page: still }).rotate().resize({ width: w, withoutEnlargement: true })
        .webp({ quality: QUALITY }).toFile(tmp);
      await rename(tmp, cached);
    }
    const target = join(outDir, `${url.slice(1)}-${w}.webp`);
    await mkdir(dirname(target), { recursive: true });
    await copyFile(cached, target);
  }

  const entry = { w: width, h: height, sizes: widths };
  if (hasVideo) entry.video = url.replace(/\.gif$/i, '.mp4');
  return [url, entry];
}

const found = (await Promise.all(FOLDERS.map(f => walk(join(publicDir, f))))).flat();
const files = [...found, ...FILES.map(f => join(publicDir, f))].filter(f => RASTER.test(f)).sort();

await rm(outDir, { recursive: true, force: true });
await mkdir(cacheDir, { recursive: true });

const results = [];
const failures = [];
let next = 0;
await Promise.all(Array.from({ length: availableParallelism() }, async () => {
  while (next < files.length) {
    const file = files[next++];
    try {
      const result = await processImage(file);
      if (result) results.push(result);
    } catch (error) {
      // An unreadable image is served as the original instead of failing the build.
      failures.push(`${relative(root, file)}: ${error.message}`);
    }
  }
}));

results.sort(([a], [b]) => a.localeCompare(b));
await writeFile(manifestPath, JSON.stringify(Object.fromEntries(results), null, 1) + '\n');
console.log(`media: ${results.length} images optimized` + (failures.length ? `, ${failures.length} skipped` : ''));
failures.forEach(f => console.warn(`  skipped ${f}`));
