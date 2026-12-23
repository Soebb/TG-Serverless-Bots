export async function telegram(method, body) {
  const token = process.env.BOT_TOKEN;
  if (!token) throw new Error('Missing BOT_TOKEN');
  const response = await fetch('https://api.telegram.org/bot' + token + '/' + method, {
    method: 'POST', ...(body instanceof FormData ? {body} : {headers:{'content-type':'application/json'},body:JSON.stringify(body)})
  });
  const result = await response.json();
  if (!result.ok) throw new Error('Telegram request failed: ' + result.error_code);
  return result.result;
}
