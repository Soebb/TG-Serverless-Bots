# Music Downloader — Telegram Serverless

A standalone music downloader for Telegram's own Serverless runtime. It uses only local JavaScript modules and the Telegram SDK; no npm imports, FFmpeg, yt-dlp, Python, Vercel, or external hosting.

## YouTube

- Accepts standard YouTube, youtu.be, Shorts, embed, live, and YouTube Music video links.
- Uses YouTube's InnerTube player endpoint (the same underlying API family used by `youtubei.js`) to retrieve video details and direct audio formats.
- Tries Android and Web client contexts and selects the highest-bitrate direct AAC/MP4 audio stream.
- If direct AAC is unavailable or fails, tries the available HLS manifest automatically using the shared local HLS downloader (HTTPS googlevideo.com hosts only). Only unencrypted, finite fragmented-MP4 playlists with an initialization segment are supported; MPEG-TS, live, encrypted, and unsupported manifests are rejected. No external hls.js dependency is needed.
- Converts the AAC/M4A stream to MP3 using the bundled AudioJS converter, then sends it with title, performer, ID3 tags and an optional thumbnail.
- Direct URLs and the HLS fallback are supported. Streams that require signature deciphering/SABR, age/login verification, or other unsupported player flows may be rejected with a diagnostic.
- The response is limited to 30 MiB by Telegram Serverless, so longer or higher-bitrate audio may be rejected.

**Important:** The full `youtubei.js` npm package is not imported or vendored. Telegram Serverless only resolves the platform SDK and local project modules, and does not resolve npm packages. `lib/youtube.js` is a small local InnerTube adapter implementing the subset needed for AAC audio extraction and HLS fallback; it is not the complete youtubei.js library.

## SoundCloud

- Supports public SoundCloud track URLs and `on.soundcloud.com` short links.
- Resolves the public web client ID and track metadata.
- Prefers progressive MP3; if unavailable, selects HLS and downloads an fMP4 init segment plus media segments.
- Accepts HTTPS media URLs on SoundCloud's `sndcdn.com` and `soundcloud.cloud` domains.
- MP3 output receives ID3 title, artist and optional JPEG/PNG artwork.
- HLS AAC is converted to MP3 with AudioJS before sending. Native MP3 streams are not re-encoded.

## Runtime limitations

Telegram Serverless has no npm packages, filesystem, or network access except through the SDK's `fetch`. SDK responses are capped at 30 MB. Non-MP3 audio is converted in memory using the bundled AudioJS converter (192 kbps, 44.1 kHz, stereo). Conversion is limited to 30 MB input/output and 20 minutes of decoded audio; runtime memory and execution limits may be lower. Conversion failures are reported rather than sending an M4A file. The converter does not require FFmpeg or npm at runtime. `/probe` reports runtime globals; it does not verify codecs. Emulator tests do not prove compatibility with the official Telegram Serverless runtime.

Use only content you have permission to download.

## Deploy

Enable Serverless in BotFather. From this directory use the Telegram tgcloud CLI to log in and push the `tgcloud` folder. Keep the CLI access token private. See https://core.telegram.org/bots/serverless/ .

## Experimental pure JavaScript converter

The built converter output has already been generated and placed at `tgcloud/lib/audiojs/converter.js`. No manual download or integration is needed for the current version.

If the converter source in `audio-converter/` changes, run **Build pure JS audio converter** in Actions again. The workflow builds and tests the AAC-LC (M4A) to MP3 converter and publishes a Release only after the test passes. Download the new `converter.js` from the Release and replace `tgcloud/lib/audiojs/converter.js` with it. Changes to the source alone do not update the deployed converter.

The converter uses AAC.js/Aurora and lamejs without WASM or FFmpeg at runtime. FFmpeg is used only on the GitHub runner to generate a test fixture. This is experimental; Telegram runtime compatibility and real input files are not yet verified. HE-AAC, WAV and raw ADTS are not supported by this experiment. See upstream licenses (AAC.js LGPL, Aurora MIT, lamejs LGPL).
