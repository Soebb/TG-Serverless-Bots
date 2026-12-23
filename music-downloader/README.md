# Music Downloader Bot

Telegram webhook bot for individual public YouTube and SoundCloud tracks that you have permission to download. Node.js 22, Vercel Functions. Each bot is an independent Vercel project; set Root Directory to `music-downloader`.

## Deploy
1. Create a Telegram bot with BotFather.
2. Import this repository into Vercel, select the `music-downloader` root and Node.js 22.
3. Set environment variables: `BOT_TOKEN`, `WEBHOOK_SECRET` (random string of 1–256 characters using A-Z, a-z, 0-9, _ or -), `ALLOWED_USER_IDS` (comma-separated numeric Telegram user IDs). Never commit tokens.
4. Deploy. Set the webhook using Telegram Bot API `setWebhook` with `url` equal to your deployment's HTTPS URL plus `/api/webhook`, and `secret_token` equal to WEBHOOK_SECRET. Use POST JSON to https://api.telegram.org/bot<BOT_TOKEN>/setWebhook. Do not share the token.
5. Send /start, then a single track link.

## Notes
The bot downloads audio using youtubei.js and soundcloud-downloader, converts to MP3 using the bundled ffmpeg-static executable, and writes ID3 tags and optional artwork. It does not require Python or a system FFmpeg installation, but **does include a native FFmpeg binary**; it is not pure JavaScript. Check Vercel function bundle limits and availability of Linux binaries on deployment. The conversion has a 25-second timeout, 10-minute duration cap and 20 MiB input cap. The function is configured for 60 seconds; actual limits depend on your plan. Only explicitly allowed users can use the bot. No playlist, private, login-required, or DRM support. YouTube/SoundCloud may block cloud IPs or change their APIs. No live end-to-end test has been performed. For authorized downloads only.
