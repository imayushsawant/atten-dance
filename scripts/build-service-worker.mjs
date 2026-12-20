import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';

const build = new URL('../dist/', import.meta.url);
export async function buildServiceWorker(calculatorPaths) {
  const template = await readFile(new URL('./service-worker.js', import.meta.url), 'utf8');
  const publicPages = Object.fromEntries(calculatorPaths.map(path => [path, path + '/index.html']));
  const assets = (await readdir(new URL('assets/', build), { withFileTypes: true }))
    .filter(entry => entry.isFile()).map(entry => '/assets/' + entry.name);
  const files = [
    '/offline.html', '/Logo.svg', '/manifest.webmanifest', '/pwa-192x192.png', '/pwa-512x512.png',
    ...Object.values(publicPages),
    ...assets,
  ].sort();
  const digest = createHash('sha256').update(template).update(JSON.stringify(publicPages));
  for (const file of files) {
    const contents = await readFile(new URL(file.slice(1), build));
    digest.update(file).update(createHash('sha256').update(contents).digest());
  }
  const version = digest.digest('hex').slice(0, 16);
  await writeFile(new URL('sw.js', build), [
    'const CACHE_NAME = ' + JSON.stringify('atten-dance-static-' + version) + ';',
    'const STATIC_URLS = ' + JSON.stringify(files) + ';',
    'const PUBLIC_PAGES = ' + JSON.stringify(publicPages) + ';',
    template,
  ].join('\n'));
  console.log('Prepared offline cache for ' + files.length + ' static files.');
}
