import { Innertube } from 'youtubei.js';
import scdl from '@snwfdhmp/soundcloud-downloader';

export function identify(input) {
  let u;
  try { u = new URL(input); } catch { throw new Error('لینک معتبر نیست.'); }
  if (u.protocol !== 'https:' || u.username || u.password || u.port) throw new Error('لینک معتبر نیست.');
  const host = u.hostname.toLowerCase();
  if (['youtube.com','www.youtube.com','m.youtube.com','music.youtube.com','youtu.be'].includes(host)) {
    const id = host === 'youtu.be' ? u.pathname.slice(1) : u.pathname === '/watch' ? u.searchParams.get('v') : /^\/(?:shorts|live)\/([^/]+)$/.exec(u.pathname)?.[1];
    if (!id || !/^[\w-]{11}$/.test(id)) throw new Error('لینک یک ویدیو را بفرستید.');
    return {source:'youtube', id};
  }
  if (['soundcloud.com','www.soundcloud.com'].includes(host) && u.pathname.split('/').filter(Boolean).length === 2) return {source:'soundcloud', url:u.href};
  throw new Error('فقط لینک آهنگ یوتیوب یا ساندکلود پشتیبانی می‌شود.');
}
async function collect(stream, limit) {
  const reader = stream.getReader(); const chunks=[]; let size=0;
  try {
    for (;;) {
      const {done,value}=await reader.read(); if(done) break;
      size+=value.byteLength; if(size>limit) throw new Error('فایل بیش از حد بزرگ است.');
      chunks.push(Buffer.from(value));
    }
  } finally { await reader.cancel().catch(()=>{}); }
  return Buffer.concat(chunks);
}
export async function download(item) {
  const limit=20*1024*1024;
  if(item.source==='youtube') {
    const yt=await Innertube.create();
    const info=await yt.getBasicInfo(item.id);
    const d=info.basic_info;
    if(d.duration && d.duration>600) throw new Error('حداکثر مدت ۱۰ دقیقه است.');
    const stream=await info.download({type:'audio',quality:'best',format:'mp4'});
    return {bytes:await collect(stream,limit),title:d.title || item.id,artist:d.author || 'Unknown',artwork:d.thumbnail?.at(-1)?.url};
  }
  const info=await scdl.getInfo(item.url);
  if(!info || info.kind !== 'track') throw new Error('لینک باید مربوط به یک آهنگ باشد.');
  if(info.duration>600000) throw new Error('حداکثر مدت ۱۰ دقیقه است.');
  const stream=await scdl.download(item.url);
  const bytes=await collect(Readable.toWeb(stream),limit);
  return {bytes,title:info.title || 'Track',artist:info.user?.username || 'Unknown',artwork:info.artwork_url};
}
import { Readable } from 'node:stream';
