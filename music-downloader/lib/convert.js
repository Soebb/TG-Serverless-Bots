import { spawn } from 'node:child_process';
import ffmpeg from 'ffmpeg-static';
import { mkdtemp, writeFile, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { editMp3 } from './id3.js';

export async function convert(bytes, metadata) {
  const dir=await mkdtemp(join(tmpdir(),'music-'));
  try {
    const input=join(dir,'input'), output=join(dir,'output.mp3');
    await writeFile(input,bytes);
    // Re-encode non-MP3 inputs; copy MP3 audio frames without quality loss.
    const isMp3=bytes.subarray(0,3).toString()==='ID3' || (bytes[0]===255 && (bytes[1]&224)===224);
    await new Promise((resolve,reject)=>{
      const p=spawn(ffmpeg,['-nostdin','-v','error','-i',input,'-map','0:a:0','-vn','-map_metadata','-1','-t','600','-c:a',isMp3?'copy':'libmp3lame',...(isMp3?[]:['-b:a','192k']),'-y',output],{stdio:'ignore'});
      const timer=setTimeout(()=>p.kill('SIGKILL'),25000);
      p.on('error',e=>{clearTimeout(timer);reject(e)});
      p.on('close',code=>{clearTimeout(timer);code===0?resolve():reject(new Error('تبدیل فایل ناموفق بود.'))});
    });
    let artwork,mime;
    if(metadata.artwork) {
      try {
        const u=new URL(metadata.artwork);
        const allowed=['i.ytimg.com','img.youtube.com','i1.sndcdn.com','i2.sndcdn.com','i3.sndcdn.com','i4.sndcdn.com'];
        if(u.protocol==='https:' && allowed.includes(u.hostname)) {
          const r=await fetch(u,{redirect:'error',signal:AbortSignal.timeout(5000)});
          mime=r.headers.get('content-type')?.split(';')[0];
          if(r.ok && ['image/jpeg','image/png'].includes(mime) && Number(r.headers.get('content-length')||0)<=2000000) {
            const reader=r.body.getReader(); let chunks=[],n=0;
            try {for(;;){const x=await reader.read();if(x.done)break;n+=x.value.length;if(n>2000000)throw Error('cover too large');chunks.push(Buffer.from(x.value));} artwork=Buffer.concat(chunks);} finally {await reader.cancel().catch(()=>{});}
          }
        }
      } catch { /* cover is optional */ }
    }
    return editMp3(await readFile(output),{title:metadata.title,artist:metadata.artist,artwork,mime});
  } finally { await rm(dir,{recursive:true,force:true}); }
}
