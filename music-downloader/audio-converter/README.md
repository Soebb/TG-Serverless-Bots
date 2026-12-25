# Standalone pure JavaScript → MP3 converter

The current converter is experimental and accepts M4A/AAC-LC input. It outputs MP3 without WebAssembly or FFmpeg at runtime. It is not imported by the bot handlers by default.

## Build

From this directory run:

```sh
npm run build
```

The build copies `src/pure-converter.js` to `../tgcloud/lib/audiojs/converter.js` and writes BUILD-INFO.txt. The checked-in source is a standalone bundle; this step does not compile or regenerate its codecs. No npm dependencies are required for this copy step. Do not use the legacy AudioJS/WASM build to replace the pure converter.

## API

The deployed ESM module exports `convertToMp3` and `audioJsCapabilities`. See the converter source for the current options and limitations. The old `src/index.js` is a legacy AudioJS implementation, not the current pure JavaScript entry point.

## Testing

Test with actual AAC-LC files and verify the resulting audio before deploying. Pure JavaScript does not guarantee compatibility with Telegram's runtime, memory or execution limits. The legacy AudioJS tests and lite/full build instructions do not apply to the pure bundle.

## Licensing

The bundle includes third-party codec code. Review LICENSES.md and upstream licenses before redistribution. The older package-pure.json and package-lite.json describe historical build dependencies.
