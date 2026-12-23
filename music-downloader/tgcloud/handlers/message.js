import { api } from 'sdk';

export default async function (message) {
  if (!message?.chat?.id || !message.text) return;
  const chat_id = message.chat.id;
  const command = message.text.trim().split(/\s+/)[0].split('@')[0];
  if (command === '/probe') {
    const features = ['WebAssembly', 'Worker', 'TextEncoder', 'TextDecoder', 'Uint8Array', 'URL', 'ReadableStream', 'Buffer', 'process'];
    const lines = features.map(name => name + ': ' + typeof globalThis[name]);
    await api.sendMessage({ chat_id, text: 'Runtime capability probe (not a codec test):\n' + lines.join('\n') });
  } else {
    await api.sendMessage({ chat_id, text: 'Music Downloader — Telegram Serverless prototype. Download and conversion are not yet available. Use /probe to inspect runtime capabilities.' });
  }
}
