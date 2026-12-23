# Music Downloader — Telegram Serverless

A standalone music downloader for Telegram's own Serverless runtime. It uses only local JavaScript modules and the Telegram SDK; no npm imports, FFmpeg, yt-dlp, Python, Vercel, or external hosting.

## YouTube

- Accepts standard YouTube, youtu.be, Shorts, embed, live, and YouTube Music video links.
- Uses YouTube's InnerTube player endpoint (the same underlying API family used by `youtubei.js`) to retrieve video details and direct audio formats.
- Tries Android and Web client contexts and selects the highest-bitrate direct AAC/MP4 audio stream.
- Sends the result as M4A with Telegram title, performer, and an optional small YouTube thumbnail.
- Direct URL formats only are supported. Streams that require signature deciphering/SABR, age/login verification, or other unsupported player flows are rejected with a diagnostic.
- The response is limited to 30 MiB by Telegram Serverless, so longer or higher-bitrate audio may be rejected.

**Important:** The full `youtubei.js` npm package is not imported or vendored. Telegram Serverless only resolves the platform SDK and local project modules, and does not resolve npm packages. `lib/youtube.js` is a small local InnerTube adapter implementing the subset needed for direct AAC audio extraction; it is not the complete youtubei.js library.

## SoundCloud

- Supports public SoundCloud track URLs and `on.soundcloud.com` short links.
- Resolves the public web client ID and track metadata.
- Prefers progressive MP3; if unavailable, selects HLS and downloads an fMP4 init segment plus media segments.
- Accepts HTTPS media URLs on SoundCloud's `sndcdn.com` and `soundcloud.cloud` domains.
- MP3 output receives ID3 title, artist and optional JPEG/PNG artwork.
- HLS AAC is sent as M4A with Telegram title/performer fields; ID3 artwork is not embedded in M4A.

## Runtime limitations

Telegram Serverless has no npm packages, filesystem, or network access except through the SDK's `fetch`. SDK responses are capped at 30 MB. The bot does not convert arbitrary formats to MP3. `/probe` reports runtime globals; it does not verify codecs. Emulator tests do not prove compatibility with the official Telegram Serverless runtime.

Use only content you have permission to download.

## Deploy

Enable Serverless in BotFather. From this directory use the Telegram tgcloud CLI to log in and push the `tgcloud` folder. Keep the CLI access token private. See https://core.telegram.org/bots/serverless/ .
