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
// Patch only the MP3 encoder's embedded data URI loader. Fail closed if upstream changes.
let source = await readFile(file, 'utf8');
const start = source.indexOf('  "string" != typeof A2 || WebAssembly.instantiateStreaming || (A2 =');
const end = source.indexOf(', w22 = _object_spread_props', start);
if (start < 0 || end < 0) throw new Error('AudioJS WASM loader changed; review lite build patch');
const loader = `  if (typeof A2 === "string") {
    const match = /^data:application\\/(?:octet-stream|wasm);base64,([A-Za-z0-9+/=]+)$/.exec(A2);
    if (!match) throw Error("Passed non-data URI");
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    const data = match[1];
    const out = new Uint8Array(Math.floor(data.replace(/=+$/, "").length * 6 / 8));
    let bits = 0, acc = 0, pos = 0;
    for (const ch of data) {
      if (ch === "=") break;
      acc = (acc << 6) | alphabet.indexOf(ch);
      bits += 6;
      if (bits >= 8) { bits -= 8; out[pos++] = (acc >> bits) & 255; }
    }
    A2 = out;
  }
  let D22 = await WebAssembly.instantiate(A2, g22)`;
await writeFile(file, source.slice(0, start) + loader + source.slice(end));
await writeFile(new URL('BUILD-INFO.txt', dir), 'AudioJS Lite: AAC/M4A and WAV to MP3; WebAssembly required.\n');
console.log('Lite bundle bytes:', (await readFile(file)).length);
