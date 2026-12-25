import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { convertToMp3, audioJsCapabilities } from '../../tgcloud/lib/audiojs-pure/converter.js';
test('pure JS AAC-LC conversion', async () => {
  assert.equal(audioJsCapabilities.wasmRequired, false);
  const bytes = new Uint8Array(await readFile(process.env.M4A_TEST_FILE));
  const result = await convertToMp3(bytes);
  assert.equal(result.mimeType,'audio/mpeg');
  assert.ok(result.bytes.length > 100);
  assert.equal(result.sampleRate,44100);
});
