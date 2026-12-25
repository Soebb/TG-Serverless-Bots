import { build } from 'esbuild';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
const dir = new URL('../../tgcloud/lib/audiojs-lite/', import.meta.url);
await mkdir(dir, { recursive: true });
const file = new URL('converter.js', dir);
await build({
  entryPoints: [new URL('../src/lite.js', import.meta.url).pathname],
  outfile: file.pathname, bundle: true, splitting: false, format: 'esm',
  platform: 'neutral', target: ['es2022'], conditions: ['browser', 'import', 'default'],
  mainFields: ['browser', 'module', 'main'], legalComments: 'eof', minify: false
});
// The lite dependency graph differs from the full bundle, so generated
// variable names are not stable. Leave the upstream loader intact.
await writeFile(new URL('BUILD-INFO.txt', dir), 'AudioJS Lite: AAC/M4A and WAV to MP3; WebAssembly required.\n');
console.log('Lite bundle bytes:', (await readFile(file)).length);
