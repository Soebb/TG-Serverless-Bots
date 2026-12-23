# Music Downloader Bot — Telegram Serverless

This is a work in progress, not a working downloader. The previous Vercel/Node implementation was removed because it is incompatible with Telegram Serverless.

The runtime supports only SDK and local modules, not npm dependencies or Node APIs. AudioJS is the preferred candidate for investigation because its codecs use JS/WASM, but WebAssembly availability, bundle size, and codec initialization in Telegram's V8 sandbox are not yet verified. Mediabunny's MP3 encoder requires WASM and a worker, and its server extension uses native dependencies. Neither has been verified to work here.

The SDK HTTP response limit is 30 MB. YouTube and SoundCloud extraction must also be implemented and tested with SDK fetch, not Node libraries.

## Current prototype
Deploy the tgcloud folder using Telegram's tgcloud CLI. /start explains the current status; /probe reports available runtime primitives. No conversion or downloads are implemented yet. Do not treat this as a completed bot.

Enable Serverless in BotFather, then use `npx @tgcloud/cli login` and `npx @tgcloud/cli push` from this directory. Keep the CLI access token private. See https://core.telegram.org/bots/serverless/ .
