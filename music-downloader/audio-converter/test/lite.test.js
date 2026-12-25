import test from 'node:test';
import assert from 'node:assert/strict';
// Test the generated bundle with network access disabled when requested.
if (process.env.TEST_LITE_BUNDLE) globalThis.fetch = () => { throw new Error('Unexpected fetch'); };
const { convertToMp3, audioJsCapabilities } = await import(
  process.env.TEST_LITE_BUNDLE ? '../..//tgcloud/lib/audiojs-lite/converter.js' : '../src/lite.js'
);

function makeWav(seconds = 0.12, sampleRate = 44100) {
  const frames = Math.floor(seconds * sampleRate);
  const dataBytes = frames * 2;
  const out = new Uint8Array(44 + dataBytes);
  const view = new DataView(out.buffer);
  const text = (offset, value) => [...value].forEach((c, i) => out[offset + i] = c.charCodeAt(0));
  text(0, 'RIFF'); view.setUint32(4, 36 + dataBytes, true); text(8, 'WAVE');
  text(12, 'fmt '); view.setUint32(16, 16, true); view.setUint16(20, 1, true);
  view.setUint16(22, 1, true); view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true); view.setUint16(32, 2, true);
  view.setUint16(34, 16, true); text(36, 'data'); view.setUint32(40, dataBytes, true);
  for (let i = 0; i < frames; i++) {
    const sample = Math.sin(2 * Math.PI * 440 * i / sampleRate) * 0.2;
    view.setInt16(44 + i * 2, sample * 32767, true);
  }
  return out;
}

test('capabilities identify an independent no-FFmpeg converter', () => {
  assert.equal(audioJsCapabilities.ffmpegRequired, false);
  assert.equal(audioJsCapabilities.output, 'mp3');
});

test('converts PCM WAV to a valid MP3 byte stream', async () => {
  const result = await convertToMp3(makeWav(), { bitrate: 128 });
  assert.equal(result.mimeType, 'audio/mpeg');
  assert.equal(result.extension, 'mp3');
  assert.ok(result.bytes.length > 100);
  assert.equal(result.channels, 2);
});

test('rejects inputs beyond configured size', async () => {
  await assert.rejects(
    convertToMp3(new Uint8Array(128), { maxInputBytes: 64 }),
    /maxInputBytes/
  );
});

test('rejects unsupported output settings', async () => {
  await assert.rejects(
    convertToMp3(makeWav(), { bitrate: 111 }),
    /Unsupported MP3 bitrate/
  );
});
