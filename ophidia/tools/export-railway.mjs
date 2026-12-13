// node ophidia/tools/export-railway.mjs /path/to/story.html [--collection]
// Requires esbuild on PATH or its executable in ESBUILD_BINARY_PATH.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';

const story = fileURLToPath(new URL('../railway-case/', import.meta.url));
const destination = process.argv[2];
const collection = process.argv.slice(3).includes('--collection');
if (!destination) throw Error('Pass the output HTML path as the first argument.');
const read = (name) => readFileSync(resolve(story, name), 'utf8');
const types = {
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
};
const encoded = new Map();
function embed(path, base = story) {
  const filename = resolve(base, path);
  if (!encoded.has(filename)) {
    const mime = types[extname(filename)];
    if (!mime) throw Error('Unsupported embedded asset: ' + filename);
    const bytes = readFileSync(filename);
    encoded.set(filename, 'data:' + mime + ';base64,' + bytes.toString('base64'));
  }
  return encoded.get(filename);
}

const binary = process.env.ESBUILD_BINARY_PATH || 'esbuild';
const bundle = execFileSync(
  binary,
  [
    collection ? 'app.mjs' : 'railway-only.mjs',
    '--bundle',
    '--platform=browser',
    '--format=iife',
    '--target=es2020',
    '--charset=utf8',
    '--legal-comments=inline',
  ],
  { cwd: story, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 },
);
const js = bundle.replace(
  /(['"])(\.\.?\/[^'"\n]+\.(?:png|webp|svg))\1/g,
  (_, quote, path) => quote + embed(path, path.startsWith('./assets/') ? resolve(story, '..') : story) + quote,
);
function inlineStylesheet(tag) {
  const match = tag.match(/\bhref=["']([^"']+)["']/i);
  if (!match) throw Error('Missing stylesheet href: ' + tag);
  const filename = resolve(story, match[1]);
  const css = readFileSync(filename, 'utf8').replace(
    /url\(\s*(['"]?)(\.\.?\/[^)'"]+)\1\s*\)/g,
    (_, quote, path) => 'url("' + embed(path, dirname(filename)) + '")',
  );
  return '<style>\n' + css + '\n</style>';
}

const credits = [
  '../../LICENSE',
  '../assets/CREDITS.txt',
  '../../assets/fonts/OFL.txt',
  '../../assets/fonts/LICENSES/ark-pixel/OFL.txt',
  '../../assets/fonts/LICENSES/cubic-11/OFL.txt',
  '../../assets/fonts/LICENSES/galmuri/LICENSE.txt',
  '../../assets/fonts/LICENSES/pixelmplus/LICENSE_E',
  '../../assets/fonts/LICENSES/pixelmplus/NOTICE.txt',
];
const notices = Object.fromEntries(credits.map((path) => [path, read(path)]));
notices['railway-case'] =
  'Additional carriage views rendered from the original project model.\nUMWELT · https://umwelt.fivsevn.com/';
function inlineTag(source, pattern, replacement) {
  if (!pattern.test(source)) throw Error('Missing expected page resource ' + pattern);
  return source.replace(pattern, () => replacement);
}
let html = read('index.html');
html = html.replace('<html ', collection ? '<html data-offline data-collection ' : '<html data-offline ');
html = html.replace(/<link\b[^>]*\brel=["'](?:preload|modulepreload)["'][^>]*>/gi, '');
html = html.replace(/<link\b[^>]*\brel=["']stylesheet["'][^>]*>/gi, inlineStylesheet);
html = html.replace(
  /(\bsrc=["'])(\.\.?\/[^"']+\.(?:png|webp|svg))(["'])/gi,
  (_, before, path, after) => before + embed(path) + after,
);
html = inlineTag(
  html,
  /<script\b[^>]*src=["'](?:\.\/)?app\.mjs["'][^>]*>\s*<\/script>/i,
  '<script>\n' + js.replace(/<\/script/gi, '<\\/script') + '\n</script>',
);
html = html.replace(
  '</body>',
  () =>
    '<script type="application/json" id="asset-notices">' +
    JSON.stringify(notices).replace(/</g, '\\u003c') +
    '</script>\n</body>',
);

const output = resolve(destination);
mkdirSync(dirname(output), { recursive: true });
const staging = output + '.' + randomUUID() + '.tmp';
try {
  writeFileSync(staging, html, { flag: 'wx' });
  renameSync(staging, output);
} finally {
  rmSync(staging, { force: true });
}
console.log(
  output + ' (' + encoded.size + ' embedded assets, ' + Buffer.byteLength(html) + ' bytes)',
);
