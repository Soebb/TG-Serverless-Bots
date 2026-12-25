# Pure JavaScript AAC-LC to MP3 converter

Experimental M4A/AAC-LC to MP3 converter, without WebAssembly or FFmpeg at runtime.

## Build
From this directory (Node.js 22):
```sh
npm install
npm run build
npm test
```
The build downloads the pinned LAME browser bundle and uses Browserify to bundle the AAC decoder, demuxer and MP3 encoder into `../tgcloud/lib/audiojs/converter.js`. Internet access is required at build time only.

- `src/pure-entry.cjs`: conversion pipeline
- `src/pure-demux.cjs`: MP4/M4A demuxer
- `scripts/build.mjs`: build and bundle script
- `src/lame-bundle.cjs`: generated during build, not a source file

Run the **Build pure JS audio converter** workflow manually to publish a release.

## API
Exports `convertToMp3` and `audioJsCapabilities`. The bot does not import this module by default. AAC-LC mono/stereo only; experimental. Test with real audio before deployment. API smoke tests do not verify audio quality or Telegram runtime compatibility.

## Licensing
See LICENSES.md and upstream licenses before redistribution.
