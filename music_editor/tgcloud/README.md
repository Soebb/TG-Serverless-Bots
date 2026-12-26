# Music Editor

A Telegram bot for editing MP3 metadata in Telegram's serverless environment.

## Features

- Rename the output MP3 file.
- Edit the title and artist tags.
- Replace the cover artwork with a JPEG or PNG photo, or keep the existing artwork.
- Preserve the audio stream without re-encoding.
- Support ID3v2.3 and ID3v2.4 tags without special header flags.

## Usage

1. Send `/start` in a private chat with the bot.
2. Send an MP3 audio file.
3. Enter the new filename (without the extension).
4. Enter the title and artist.
5. Send a cover photo, or use `/skip` to keep the existing artwork.
6. Receive the edited MP3 file.

Use `/cancel` to cancel the current editing session.

## Limits

- Input audio: 20 MB maximum.
- Cover photo: 5 MB maximum; JPEG or PNG.
- Output: 50 MB maximum.
- Editing sessions expire after one hour.
- Unsupported ID3 versions or special tag flags are rejected.

## Files

- `handlers/message.js`: conversation flow and file handling.
- `lib/id3.js`: ID3 tag editing.

The bot uses the serverless SDK and KV storage. No separate audio conversion service is required.
