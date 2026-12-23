# Music Downloader — Telegram Serverless

Experimental SoundCloud MP3 path: send a public individual track URL. The bot tries to resolve a progressive MP3 stream, add ID3 title/artist and cover when available, and send it as audio. It does not convert other formats. This is unverified and may fail if SoundCloud changes its public web client, blocks requests, or the track has no progressive MP3 stream. Public client ID discovery is unofficial; no credentials are stored.

YouTube currently only supports oEmbed metadata. youtubei.js and @snwfdhmp/soundcloud-downloader are not installed; Telegram's runtime does not support npm imports. The SoundCloud implementation is a small independent experimental adapter, not a port of that library. YouTube extraction and non-MP3 conversion remain unimplemented. No FFmpeg, yt-dlp, Python or external hosting is used. /probe reports runtime globals; it does not test codecs. SDK HTTP responses are capped at 30 MB. Telegram upload limits also apply.

Deploy from this directory using the Telegram tgcloud CLI after enabling Serverless in BotFather. Keep the CLI access token private. See https://core.telegram.org/bots/serverless/ .
