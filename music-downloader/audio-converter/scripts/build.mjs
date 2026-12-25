import { mkdir, readFile, writeFile } from 'node:fs/promises';

// Rebuild from the checked-in standalone pure JavaScript source.
// The old AudioJS/WASM build must not overwrite this converter.
const source = new URL('../src/pure-converter.js', import.meta.url);
const outdir = new URL('../../tgcloud/lib/audiojs/', import.meta.url);
const bundle = await readFile(source, 'utf8');
if (!bundle.includes('export const convertToMp3') ||
    !bundle.includes('wasmRequired:false') ||
    !bundle.includes('ffmpegRequired:false')) {
  throw new Error('Unexpected pure converter source; refusing to overwrite output');
}
await mkdir(outdir, { recursive: true });
await writeFile(new URL('converter.js', outdir), bundle);
await writeFile(new URL('BUILD-INFO.txt', outdir),
  'Standalone pure JavaScript converter (experimental).\n' +
  'Source: music-downloader/audio-converter/src/pure-converter.js\n' +
  'Build: node music-downloader/audio-converter/scripts/build.mjs\n' +
  'Input: M4A / AAC-LC; output: MP3.\n' +
  'No WebAssembly or FFmpeg required at runtime.\n' +
  'This build copies the checked-in standalone source; it does not compile a codec.\n' +
  'The bot handler does not import this module by default.\n');
console.log('Pure JavaScript converter copied to tgcloud/lib/audiojs/converter.js');
