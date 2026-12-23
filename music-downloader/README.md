# Music Downloader — Telegram Serverless

Experimental SoundCloud downloader for Telegram's own Serverless runtime. Send a public individual track URL. It prefers a progressive MP3 stream and falls back to supported finite, unencrypted HLS AAC in fragmented MP4, assembled as an M4A file without FFmpeg.

## SoundCloud behavior
- Supports public SoundCloud track URLs and `on.soundcloud.com` short links.
- Resolves the public web client ID and track metadata.
- Prefers progressive MP3; if unavailable, selects HLS and downloads an fMP4 init segment plus media segments.
- Accepts HTTPS media URLs on SoundCloud's `sndcdn.com` and `soundcloud.cloud` domains.
- MP3 output receives ID3 title, artist and optional JPEG/PNG artwork. HLS AAC is sent as M4A with Telegram title/performer fields; ID3 artwork is not embedded in M4A.
- Unsupported HLS (MPEG-TS/raw AAC, encrypted/live playlists, unsupported init byte ranges) is rejected with a diagnostic. The HLS downloader caps assembled audio at 30 MiB.

This is an unofficial integration. SoundCloud may change its public web client or restrict requests. Use only content you have permission to download.

## YouTube and conversion
YouTube remains an oEmbed metadata probe only. `youtubei.js` and `@snwfdhmp/soundcloud-downloader` are not installed; Telegram's runtime does not support direct npm imports. The SoundCloud resolver is an independent adapter, not a port of that package. YouTube audio extraction and conversion of non-MP3 formats are not implemented. No FFmpeg, yt-dlp, Python or external hosting is used.

## Runtime limitations
`/probe` reports runtime globals; it does not verify codecs. SDK HTTP responses are capped at 30 MB. Telegram upload limits also apply. The emulator's mocked tests are useful for regression checks but do not prove compatibility with the official Telegram Serverless runtime.

## Deploy
Enable Serverless in BotFather. From this directory use the Telegram tgcloud CLI to log in and push the tgcloud folder. Keep the CLI access token private. See https://core.telegram.org/bots/serverless/ .
