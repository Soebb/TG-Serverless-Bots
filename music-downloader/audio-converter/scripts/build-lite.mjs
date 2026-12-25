import { build } from 'esbuild';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
const dir = new URL('../../tgcloud/lib/audiojs-lite/', import.meta.url);
await mkdir(dir, { recursive: true });
const file = new URL('converter.js', dir);
await build({
  entryPoints: [new URL('../src/lite.js', import.meta.url).pathname],
  outfile: file.pathname, bundle: true, splitting: false, format: 'esm',
  platform: 'neutral', target: ['es2022'], conditions: ['browser', 'import', 'default'],
  inject: [new URL('./wasm-offline.js', import.meta.url).pathname],
  mainFields: ['browser', 'module', 'main'], legalComments: 'eof', minify: false
});
// Injected bindings load embedded WASM bytes without network access.
await writeFile(new URL('BUILD-INFO.txt', dir), 'AudioJS Lite: AAC/M4A and WAV to MP3; WebAssembly required.\n');
console.log('Lite bundle bytes:', (await readFile(file)).length);
