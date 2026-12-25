# Standalone AudioJS → MP3 converter

This is an isolated conversion module for the music downloader. It is intentionally **not imported by the SoundCloud or YouTube handlers yet**.

It uses the official AudioJS decoder and encoder packages:

- `@audio/decode@4.4.0` — format detection and decoding to Float32 PCM.
- `@audio/encode@1.13.0` — MP3 encoding using the AudioJS MP3 encoder (WASM/LAME).

No FFmpeg, external conversion service, or native Node addon is used.

## Supported input families

The pinned AudioJS decoder package documents decoding for MP3, WAV, FLAC, Ogg Vorbis, Opus, M4A/AAC/ALAC, MP4/MOV audio tracks, WebM/MKV audio tracks, AIFF, CAF, QOA, AMR, GSM, WMA, APE, WavPack, TTA, Musepack and DSD formats. Actual success depends on the codec, container variant, and the WASM/runtime features available in the target environment.

## API

```js
import { convertToMp3 } from './src/index.js';

const result = await convertToMp3(inputBytes, {
  bitrate: 192,
  sampleRate: 44100,
  channels: 2,
  maxInputBytes: 30_000_000,
  maxOutputBytes: 30_000_000,
  maxDurationSeconds: 1200,
  meta: { title: 'Track title', artist: 'Artist name' }
});

// result.bytes is a Uint8Array containing MP3 data.
```

The converter validates input size, decoded duration, output size and MPEG frame presence. Multi-channel input is folded down to mono or stereo; the encoder receives PCM and performs the MP3 encoding. The output object includes MIME type, extension, sample rate, channels, duration and bitrate.

## Build for Telegram Serverless

The Telegram runtime does not resolve npm package names. Install and bundle dependencies during a build step, then deploy the generated local ESM module:

```sh
cd music-downloader/audio-converter
npm ci
npm test
npm run build
```

The build writes a self-contained bundle to:

`music-downloader/tgcloud/lib/audiojs/converter.js`

That bundle is deliberately separate from `handlers/message.js`. It can later be imported by a dedicated conversion adapter after the official Telegram Serverless runtime has been verified to support WebAssembly compilation and the bundle's required JS features.

## Embedded WASM loading

The build replaces the bundled AudioJS data-URI loader with direct base64 decoding and `WebAssembly.instantiate` of the resulting bytes. This avoids global `fetch` and streaming instantiation for the embedded encoder. The build fails if the expected upstream loader changes. Rebuild the bundle before copying `converter.js` into the emulator. WebAssembly support is still required.

## Runtime caveat

A successful Node.js test does not prove that Telegram Serverless supports this bundle. The official runtime must be tested for `WebAssembly.compile`, required typed-array features, available memory, execution time, and Telegram's response/upload size limits. Audio decoding creates PCM buffers that are much larger than compressed audio; the input and duration guards are therefore important. The current module decodes whole files and is not a low-memory streaming transcoder.

## Licensing

AudioJS is modular and the licenses of individual codec packages differ. The umbrella decoder includes packages with GPL- and LGPL-covered codecs; the MP3 encoder contains LAME under LGPL-2.0-or-later. Review the upstream package and codec licenses before redistributing a bundled build. Upstream projects:

- https://github.com/audiojs/decode
- https://github.com/audiojs/encode

## Lite build (experimental)

Run **Build AudioJS converter** manually with `lite=true` (default). The release contains `converter.js` and `BUILD-INFO.txt`; the original full build remains available with `lite=false`. Lite is built separately under `tgcloud/lib/audiojs-lite/` and does not replace the full converter. Copy the release converter to the emulator's existing converter location only after testing.

Lite accepts AAC/ADTS, M4A (AAC/ALAC) and WAV; it does not support WebM/Opus or arbitrary video containers. MP3 input should be passed through by the caller, not sent to Lite. WebAssembly remains required. This is whole-file conversion, not streaming; size and duration guards do not guarantee low peak memory. The build uses direct codec packages and esbuild-injected offline WASM bindings for embedded data URIs. The workflow tests the generated bundle with global fetch disabled before release. Inspect the workflow result and test actual audio on Telegram before deployment. No claim of Telegram runtime compatibility is made by the Node tests.

Local build: copy `package-lite.json` to `package.json` in a temporary working copy, then `npm install && npm test && npm run build`. The build outputs to `music-downloader/tgcloud/lib/audiojs-lite/`. Codec licenses still apply.

## Lite M4A fallback

If AudioJS reports “No AAC/ALAC audio track in MP4”, Lite now attempts a local, bounded MP4 sample-table demux for non-fragmented AAC tracks, then feeds raw access units to the AudioJS decoder. This fallback does not support ALAC, fragmented MP4, or multiple sample descriptions. It does not preserve MP4 edit-list trimming; output may include encoder priming/padding. Other decoder errors are not masked. The Lite build workflow generates a short stereo AAC/M4A fixture with FFmpeg (CI only), tests the fallback and the bundled converter, and publishes only after tests pass. FFmpeg is not needed in the deployed converter. Test the actual source file in the emulator before relying on this patch.
