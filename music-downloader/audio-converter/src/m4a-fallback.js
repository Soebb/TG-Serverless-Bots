// Minimal non-fragmented MP4 AAC demuxer. Offsets are absolute file offsets.
// Used only when AudioJS's automatic M4A detection fails.
import { decoder } from '@audio/decode-aac';

export function demuxAac(bytes) {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const u32 = p => v.getUint32(p);
  const type = p => String.fromCharCode(...bytes.subarray(p, p + 4));
  function boxes(start, end) {
    const out = [];
    for (let p = start; p + 8 <= end;) {
      let size = u32(p), head = 8;
      if (size === 1) {
        if (p + 16 > end) throw Error('Truncated extended MP4 box');
        size = u32(p + 8) * 4294967296 + u32(p + 12); head = 16;
      } else if (size === 0) size = end - p;
      if (!Number.isSafeInteger(size) || size < head || p + size > end) throw Error('Invalid MP4 box size');
      out.push({ type: type(p + 4), start: p + head, end: p + size });
      p += size;
    }
    return out;
  }
  const child = (b, name) => b && boxes(b.start, b.end).find(x => x.type === name);
  const moov = boxes(0, bytes.length).find(x => x.type === 'moov');
  if (!moov) throw Error('MP4 moov missing');
  for (const trak of boxes(moov.start, moov.end).filter(x => x.type === 'trak')) {
    const mdia = child(trak, 'mdia'), hdlr = child(mdia, 'hdlr');
    if (!hdlr || hdlr.start + 12 > hdlr.end || type(hdlr.start + 8) !== 'soun') continue;
    const stbl = child(child(mdia, 'minf'), 'stbl');
    const stsd = child(stbl, 'stsd'), stsz = child(stbl, 'stsz');
    const stsc = child(stbl, 'stsc'), stco = child(stbl, 'stco') || child(stbl, 'co64');
    if (!stsd) continue;
    const entries = boxes(stsd.start + 8, stsd.end);
    const entry = entries.find(x => x.type === 'mp4a');
    if (!entry || entry.start + 28 > entry.end) continue;
    const ver = v.getUint16(entry.start + 8);
    const skip = ver === 0 ? 28 : ver === 1 ? 44 : ver === 2 ? u32(entry.start + 28) - 8 : 0;
    if (!skip || entry.start + skip > entry.end) continue;
    const children = boxes(entry.start + skip, entry.end);
    let esds = children.find(x => x.type === 'esds');
    const wave = children.find(x => x.type === 'wave');
    if (!esds && wave) esds = child(wave, 'esds');
    if (!esds) continue;
    // ES_Descriptor (03), DecoderConfigDescriptor (04), DecoderSpecificInfo (05).
    function descriptor(p, end) {
      if (p >= end) throw Error('Truncated AAC descriptor');
      const tag = bytes[p++]; let n = 0, b, count = 0;
      do { if (p >= end || ++count > 4) throw Error('Invalid AAC descriptor'); b = bytes[p++]; n = n * 128 + (b & 127); } while (b & 128);
      if (p + n > end) throw Error('Truncated AAC descriptor body');
      return { tag, start: p, end: p + n };
    }
    let es = descriptor(esds.start + 4, esds.end);
    if (es.tag !== 3 || es.start + 3 > es.end) continue;
    let p = es.start + 3, flags = bytes[es.start + 2];
    if (flags & 128) p += 2;
    if (flags & 64) { if (p >= es.end) throw Error('Invalid ES URL'); p += 1 + bytes[p]; }
    if (flags & 32) p += 2;
    let config;
    while (p < es.end) { const d = descriptor(p, es.end); if (d.tag === 4) { config = d; break; } p = d.end; }
    if (!config || config.start + 13 > config.end) continue;
    const objectType = bytes[config.start];
    if (![0x40, 0x66, 0x67, 0x68].includes(objectType)) continue;
    p = config.start + 13; let asc;
    while (p < config.end) { const d = descriptor(p, config.end); if (d.tag === 5) { asc = bytes.subarray(d.start, d.end); break; } p = d.end; }
    if (!asc?.length) continue;
    const moofs = boxes(0, bytes.length).filter(x => x.type === 'moof');
    if (moofs.length && (!stsz || stsz.start + 12 > stsz.end || !u32(stsz.start + 8))) {
      const tkhd = child(trak, 'tkhd');
      if (!tkhd) throw Error('MP4 track header missing');
      const trackId = u32(tkhd.start + (bytes[tkhd.start] === 1 ? 20 : 12));
      const mvex = child(moov, 'mvex');
      const trex = mvex && boxes(mvex.start, mvex.end).find(b => b.type === 'trex' && u32(b.start + 4) === trackId);
      const defaultSize = trex ? u32(trex.start + 16) : 0;
      const frames = [];
      for (const moof of moofs) {
        let previousEnd = moof.start - 8;
        for (const traf of boxes(moof.start, moof.end).filter(b => b.type === 'traf')) {
          const tfhd = child(traf, 'tfhd');
          if (!tfhd || tfhd.start + 8 > tfhd.end) throw Error('Invalid fragment header');
          const flags = u32(tfhd.start) & 0xffffff, id = u32(tfhd.start + 4);
          let p = tfhd.start + 8, base = flags & 0x020000 ? moof.start - 8 : previousEnd;
          if (flags & 1) { base = u32(p) * 4294967296 + u32(p + 4); p += 8; }
          if (flags & 2) p += 4;
          if (flags & 8) p += 4;
          let sizeDefault = id === trackId ? defaultSize : 0;
          if (flags & 16) { sizeDefault = u32(p); p += 4; }
          if (flags & 32) p += 4;
          if (p > tfhd.end) throw Error('Invalid fragment header bounds');
          let end = base;
          for (const trun of boxes(traf.start, traf.end).filter(b => b.type === 'trun')) {
            if (trun.start + 8 > trun.end) throw Error('Invalid fragment run');
            const f = u32(trun.start) & 0xffffff, n = u32(trun.start + 4);
            let q = trun.start + 8;
            if (f & 1) { end = base + v.getInt32(q); q += 4; }
            if (f & 4) q += 4;
            if (n > bytes.length) throw Error('Invalid fragment sample count');
            for (let i = 0; i < n; i++) {
              if (f & 0x100) q += 4;
              let size = sizeDefault;
              if (f & 0x200) { if (q + 4 > trun.end) throw Error('Truncated fragment sample'); size = u32(q); q += 4; }
              if (f & 0x400) q += 4;
              if (f & 0x800) q += 4;
              if (q > trun.end || !size || !Number.isSafeInteger(end) || end < 0 || end + size > bytes.length) throw Error('Invalid fragment sample bounds');
              if (id === trackId) frames.push(bytes.subarray(end, end + size));
              end += size;
            }
          }
          previousEnd = end;
        }
      }
      if (!frames.length) throw Error('No AAC samples in MP4 fragments');
      return { asc, frames };
    }
    if (!stsz || !stsc || !stco) throw Error('MP4 sample tables missing');
    if (stsz.start + 12 > stsz.end || stsc.start + 8 > stsc.end || stco.start + 8 > stco.end) throw Error('Invalid MP4 sample tables');
    const fixed = u32(stsz.start + 4), count = u32(stsz.start + 8);
    const chunks = u32(stco.start + 4), runs = u32(stsc.start + 4);
    const stride = stco.type === 'co64' ? 8 : 4;
    if (!count || !chunks || !runs || count > bytes.length || chunks > bytes.length || runs > bytes.length ||
        (!fixed && stsz.start + 12 + count * 4 > stsz.end) ||
        stco.start + 8 + chunks * stride > stco.end || stsc.start + 8 + runs * 12 > stsc.end) throw Error('Invalid MP4 sample table bounds');
    const frames = []; let index = 0, run = 0;
    for (let c = 1; c <= chunks && index < count; c++) {
      while (run + 1 < runs && u32(stsc.start + 8 + (run + 1) * 12) <= c) run++;
      const rp = stsc.start + 8 + run * 12;
      if (u32(rp) > c || u32(rp + 8) !== 1) throw Error('Unsupported MP4 sample description');
      const per = u32(rp + 4), cp = stco.start + 8 + (c - 1) * stride;
      let off = stride === 8 ? u32(cp) * 4294967296 + u32(cp + 4) : u32(cp);
      if (!per) throw Error('Invalid MP4 samples per chunk');
      for (let k = 0; k < per && index < count; k++, index++) {
        const size = fixed || u32(stsz.start + 12 + index * 4);
        if (!size || !Number.isSafeInteger(off) || off + size > bytes.length) throw Error('Invalid AAC sample bounds');
        frames.push(bytes.subarray(off, off + size)); off += size;
      }
    }
    if (index !== count) throw Error('Incomplete AAC sample table');
    return { asc, frames };
  }
  throw Error('No supported AAC track in MP4');
}

export async function decodeM4aFallback(bytes) {
  const { asc, frames } = demuxAac(bytes);
  const dec = await decoder({ asc });
  try {
    const parts = []; let total = 0, rate = 0, channels = 0;
    // Bound each decode call to avoid holding all temporary decoder buffers.
    for (let i = 0; i < frames.length; i += 64) {
      const r = dec.decode(frames.slice(i, i + 64));
      if (!r.channelData?.length) continue;
      if (rate && (rate !== r.sampleRate || channels !== r.channelData.length)) throw Error('AAC format changed');
      rate = r.sampleRate; channels = r.channelData.length;
      const n = r.channelData[0].length;
      parts.push(r.channelData); total += n;
    }
    if (!total || !rate) throw Error('AAC decoder returned no samples');
    const channelData = Array.from({ length: channels }, () => new Float32Array(total));
    let offset = 0;
    for (const part of parts) {
      for (let c = 0; c < channels; c++) channelData[c].set(part[c], offset);
      offset += part[0].length;
    }
    return { channelData, sampleRate: rate };
  } finally { dec.free(); }
}
