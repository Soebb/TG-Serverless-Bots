# Channel Auto Caption

Deploy this tgcloud directory as a separate bot with its own token. Add the bot as a channel administrator with permission to edit messages. Only channel administrators can change settings through private messages.

## Commands
- `/set_cap @MyChannel Hello {filename}`
- `/set_btn @MyChannel Visit | https://example.com`
- `/rmv_cap @MyChannel`
- `/rmv_btn @MyChannel`

Numeric channel IDs (-100...) also work, including private channels. Remove an existing setting before setting it again. Settings persist in SDK KV. Route private messages to handlers/message and channel posts to handlers/channel_post.

Supports photos, videos, audio and documents. Captions use Markdown. Button-only changes preserve the existing caption.

Placeholders: `{filename}`, `{ext}`, `{mime_type}`, `{width}`, `{height}`, `{duration}`, `{artist}`, `{title}`. Photos use the largest available size for width and height; filename, extension, MIME type and audio metadata are unavailable for photos sent as photos. Send as a document for file metadata. Missing metadata is replaced with an empty string. Only new posts are processed.
