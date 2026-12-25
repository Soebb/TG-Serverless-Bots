import test from 'node:test';
import assert from 'node:assert/strict';
import { convertToMp3, audioJsCapabilities } from '../../tgcloud/lib/audiojs/converter.js';

test('standalone pure JS converter exports', () => {
  assert.equal(typeof convertToMp3, 'function');
  assert.equal(audioJsCapabilities.wasmRequired, false);
  assert.equal(audioJsCapabilities.ffmpegRequired, false);
  assert.equal(audioJsCapabilities.experimental, true);
});
