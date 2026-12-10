import { existsSync } from 'node:fs';
import { createServer } from 'node:http';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import serve from 'next/dist/compiled/serve-handler/index.js';
import vercel from '../vercel.json' with { type: 'json' };

// The same static file handler bundled with the installed Next version.
export function previewServer(directory = 'out') {
  return createServer((req, res) => {
    const url = req.url || '/';
    const path = url.split('?')[0];
    const redirect = vercel.redirects.find(rule => rule.source === path);
    if (redirect) {
      res.writeHead(redirect.permanent ? 308 : 307, { Location: redirect.destination + url.slice(path.length) });
      res.end();
      return;
    }
    return serve(req, res, { public: directory, cleanUrls: true, directoryListing: false });
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { values } = parseArgs({ options: {
    port: { type: 'string', short: 'p', default: process.env.PORT || '3000' },
    hostname: { type: 'string', short: 'H', default: '127.0.0.1' },
  } });
  if (!existsSync('out/index.html')) throw new Error('Run npm run build to create out/ first.');
  previewServer().listen(Number(values.port), values.hostname, () => {
    console.log(`Serving out/ at http://${values.hostname}:${values.port}`);
  });
}
