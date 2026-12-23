# Third-party license notes

This directory depends on the official AudioJS packages, pinned in package.json:

- `@audio/decode@4.4.0` (umbrella package MIT; codec subpackages retain their own licenses, including GPL-2.0 and LGPL-2.1-or-later components).
- `@audio/encode@1.13.0` (umbrella package MIT; MP3 encoder includes LAME under LGPL-2.0-or-later).

The complete upstream license texts are distributed with the installed npm packages. Do not treat the umbrella MIT license as overriding codec-level licenses. Check the upstream license files for the exact codec selected by AudioJS's format detection.

Upstream:
- https://github.com/audiojs/decode
- https://github.com/audiojs/encode
