# Music Downloader Bot — Telegram Serverless

Prototype only. This bot runs in Telegram's own Serverless (tgcloud), not Vercel. No Node.js, npm runtime, FFmpeg or yt-dlp is required or used.

## Current functionality
- Send a YouTube or SoundCloud URL to test public oEmbed metadata access from the Telegram runtime. This does not download audio.
- /probe reports runtime globals; it does not verify codecs.
- ID3 helper is present but is not yet connected to a download pipeline.

## Library compatibility
The Telegram runtime permits only the SDK and local JavaScript modules. youtubei.js and @snwfdhmp/soundcloud-downloader are not installed or used. They cannot be imported as npm packages at runtime. A compatible port or independent implementation would need investigation. oEmbed provides metadata only, not a playable audio stream.

Audio download, MP3 conversion and artwork tagging remain unimplemented. SDK HTTP responses are capped at 30 MB. No claim of working audio extraction or codec support is made.

## Deploy
Enable Serverless in BotFather. From this directory use the Telegram tgcloud CLI to log in and push the tgcloud folder. Keep the CLI access token private. See https://core.telegram.org/bots/serverless/ .
