// Pure JavaScript AAC-LC decoder + MP3 encoder. Experimental.
const AV = require('av');
// AAC.js legacy modules expect the Aurora namespace globally.
global.AV = AV;
require('aac');
const lame = require('lamejs/browserify.cjs');
const { demuxAac } = require('./pure-demux.cjs');

function decodeFrames(asc, frames) {
  const events = {};
  const demux = { on(name, fn) { (events[name] || (events[name] = [])).push(fn); } };
  const emit = (name, value) => (events[name] || []).forEach(fn => fn(value));
  const Decoder = AV.Decoder.find('mp4a');
  if (!Decoder) throw Error('AAC decoder not registered');
  const format = { formatID: 'mp4a', floatingPoint: true };
  const decoder = new Decoder(demux, format);
  let error;
  decoder.on('error', e => { error = e; });
  emit('cookie', new AV.Buffer(asc));
  if (error) throw error;
  const rate = decoder.config.sampleRate;
  const channels = decoder.config.chanConfig;
  if (![1,2].includes(channels) || !rate) throw Error('Only mono/stereo AAC-LC supported');
  const samples = [];
  for (const frame of frames) {
    emit('data', new AV.Buffer(frame));
    const pcm = decoder.readChunk();
    if (error) throw error;
    if (!pcm || pcm.length % channels) throw Error('Invalid AAC frame');
    samples.push(pcm);
    // readChunk consumes a single frame; release consumed input buffers.
  }
  return { samples, rate, channels };
}

function convertToMp3(input, options = {}) {
  const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
  if (!bytes.length || bytes.length > (options.maxInputBytes || 30000000)) throw Error('Invalid input size');
  const { asc, frames } = demuxAac(bytes);
  const objectType = asc[0] >> 3;
  if (objectType !== 2) throw Error('Only AAC-LC supported');
  const { samples, rate, channels } = decodeFrames(asc, frames);
  const bitrate = options.bitrate || 192;
  const durationSeconds = samples.reduce((n, p) => n + p.length / channels, 0) / rate;
  if (durationSeconds > (options.maxDurationSeconds || 1200)) throw Error('Duration limit exceeded');
  const enc = new lame.Mp3Encoder(channels, rate, bitrate);
  const parts = [];
  const pcm16 = x => Math.max(-32768, Math.min(32767, Math.round(x * 32768)));
  for (const pcm of samples) {
    const n = pcm.length / channels, l = new Int16Array(n), r = channels === 2 ? new Int16Array(n) : null;
    for (let i=0; i<n; i++) { l[i] = pcm16(pcm[i*channels]); if (r) r[i] = pcm16(pcm[i*channels+1]); }
    const p = r ? enc.encodeBuffer(l,r) : enc.encodeBuffer(l);
    if (p.length) parts.push(new Uint8Array(p));
  }
  parts.push(new Uint8Array(enc.flush()));
  const size = parts.reduce((n,p) => n+p.length,0);
  if (!size || size > (options.maxOutputBytes || 30000000)) throw Error('Invalid output size');
  const out = new Uint8Array(size); let offset=0;
  for (const p of parts) { out.set(p,offset); offset+=p.length; }
  return { bytes:out, mimeType:'audio/mpeg', extension:'mp3', sampleRate:rate, channels, durationSeconds, bitrate };
}
module.exports = { convertToMp3, audioJsCapabilities: { wasmRequired:false, ffmpegRequired:false, experimental:true, sourceFormats:['m4a/aac-lc'], output:'mp3' } };
