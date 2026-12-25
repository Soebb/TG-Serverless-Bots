import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
const require = createRequire(import.meta.url);
const browserify = require('browserify');
const root = new URL('../', import.meta.url);
const src = new URL('src/', root);
const out = new URL('../../tgcloud/lib/audiojs/', root);
const lameUrl = 'https://raw.githubusercontent.com/zhuker/lamejs/582bbba6a12f981b984d8fb9e1874499fed85675/lame.min.js';
const response = await fetch(lameUrl);
if (!response.ok) throw Error('Cannot fetch pinned LAME bundle: ' + response.status);
await writeFile(new URL('lame-bundle.cjs', src), await response.text() + '\nmodule.exports = lamejs;\n');
const bundle = await new Promise((resolve, reject) => {
  browserify(fileURLToPath(new URL('pure-entry.cjs', src)), {standalone:'PureAudio'})
    .bundle((err, buf) => err ? reject(err) : resolve(buf.toString()));
});
const source = 'var global = globalThis;\nconst module = {exports:{}}; const exports = module.exports;\n' + bundle +
  '\nexport const convertToMp3 = module.exports.convertToMp3;\nexport const audioJsCapabilities = module.exports.audioJsCapabilities;\n';
await mkdir(out, {recursive:true});
await writeFile(new URL('converter.js', out), source);
await writeFile(new URL('BUILD-INFO.txt', out), 'Experimental pure JS AAC-LC to MP3. Built from source with Browserify. No WASM or FFmpeg.\n');
console.log('Built converter.js from source');
