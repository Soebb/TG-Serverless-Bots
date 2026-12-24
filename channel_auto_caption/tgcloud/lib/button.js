export function button(value) {
  const pos=value.indexOf(' | ');
  if(pos<1) return null;
  const text=value.slice(0,pos).trim(),url=value.slice(pos+3).trim();
  try { const u=new URL(url); if(!text || !['https:','http:','tg:'].includes(u.protocol)) return null; } catch { return null; }
  return {inline_keyboard:[[{text,url}]]};
}
