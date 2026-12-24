# TG Serverless Bots

Each Telegram bot lives in its own directory with independent dependencies and deployment instructions.

## Bots

- [Music downloader](music-downloader/README.md): YouTube and SoundCloud audio to MP3.
- [Media search](media_search/tgcloud/README.md): channel media indexing and inline search. Configure `media_search/tgcloud/lib/config.js` and run the database migration before deployment.
- [Music editor](music_editor/tgcloud/handlers/message.js): interactive MP3 title, artist, filename and cover editing.

- [Channel auto caption](channel_auto_caption/tgcloud/README.md): automatic captions and URL buttons for channel photos, videos, audio and documents.

Each `tgcloud` directory is a separate bot; deploy it with its own bot token. The editor uses KV for temporary sessions; media search uses the Serverless database and tasks.
