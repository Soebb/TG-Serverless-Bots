import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { demuxAac, decodeM4aFallback } from '../src/m4a-fallback.js';

test('MP4 AAC sample tables and raw decoder', async () => {
  const bytes = new Uint8Array(await readFile(process.env.M4A_TEST_FILE));
  const { asc, frames } = demuxAac(bytes);
  assert.ok(asc.length >= 2 && frames.length > 0);
  const pcm = await decodeM4aFallback(bytes);
  assert.equal(pcm.sampleRate, 44100);
  assert.equal(pcm.channelData.length, 2);
  assert.ok(pcm.channelData[0].length > 1000);
  assert.ok(pcm.channelData[0].some(x => Math.abs(x) > 0.001));
  globalThis.fetch = () => { throw Error('Unexpected fetch'); };
  const { convertToMp3 } = await import('../../tgcloud/lib/audiojs-lite/converter.js');
  const result = await convertToMp3(bytes);
  assert.ok(result.bytes.length > 100);
});
