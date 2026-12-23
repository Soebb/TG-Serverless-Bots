import { waitUntil } from '@vercel/functions';
import { identify, download } from '../lib/download.js';
import { convert } from '../lib/convert.js';
import { telegram } from '../lib/telegram.js';

async function handle(message) {
  const chat_id=message.chat.id;
  const text=(message.text || '').trim();
  if(text==='/start' || text==='/help') {
    await telegram('sendMessage',{chat_id,text:'لینک یک آهنگ از YouTube یا SoundCloud را بفرستید تا به MP3 تبدیل شود.'}); return;
  }
  let item;
  try { item=identify(text); } catch(e) { await telegram('sendMessage',{chat_id,text:e.message});return; }
  let status;
  try {
    status=await telegram('sendMessage',{chat_id,text:'در حال دریافت و تبدیل آهنگ…'});
    const track=await download(item);
    const bytes=await convert(track.bytes,track);
    const form=new FormData(); form.set('chat_id',String(chat_id));
    form.set('audio',new Blob([bytes],{type:'audio/mpeg'}),'music.mp3');
    form.set('title',String(track.title).slice(0,64)); form.set('performer',String(track.artist).slice(0,64));
    await telegram('sendAudio',form);
    if(status) await telegram('deleteMessage',{chat_id,message_id:status.message_id}).catch(()=>{});
  } catch {
    await telegram('sendMessage',{chat_id,text:'دریافت یا تبدیل آهنگ ناموفق بود. ممکن است لینک محدود، فایل بزرگ یا سرویس موقتاً در دسترس نباشد.'});
  }
}
export default async function handler(req,res) {
  if(req.method!=='POST') return res.status(405).end();
  const secret=process.env.WEBHOOK_SECRET;
  if(!secret || req.headers['x-telegram-bot-api-secret-token']!==secret) return res.status(403).end();
  if(!process.env.BOT_TOKEN) return res.status(503).end();
  const message=req.body?.message;
  if(message?.text && message?.chat?.id) {
    // Restrict access to explicitly configured users.
    const allowed=(process.env.ALLOWED_USER_IDS||'').split(',').map(s=>s.trim()).filter(Boolean);
    if(allowed.includes(String(message.from?.id))) waitUntil(handle(message).catch(()=>{}));
  }
  return res.status(200).json({ok:true});
}
