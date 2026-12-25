// Build-only bindings: embedded WASM data URIs never require a network request.
// esbuild injects these bindings into the bundled dependency modules only.
const nativeWasm = globalThis.WebAssembly;
function decodeDataUri(uri) {
  const match = /^data:application\/(?:octet-stream|wasm);base64,([A-Za-z0-9+/=]+)$/.exec(String(uri));
  if (!match) throw new Error('AudioJS: only embedded WASM data URIs are supported');
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const data = match[1];
  const out = new Uint8Array(Math.floor(data.replace(/=+$/, '').length * 6 / 8));
  let bits = 0, acc = 0, pos = 0;
  for (const ch of data) {
    if (ch === '=') break;
    acc = (acc << 6) | alphabet.indexOf(ch);
    bits += 6;
    if (bits >= 8) { bits -= 8; out[pos++] = (acc >> bits) & 255; }
  }
  return out;
}
export async function fetch(uri) {
  const bytes = decodeDataUri(uri);
  return { arrayBuffer: async () => bytes.buffer };
}
export const WebAssembly = {
  Module: nativeWasm.Module,
  Instance: nativeWasm.Instance,
  compile: nativeWasm.compile.bind(nativeWasm),
  validate: nativeWasm.validate.bind(nativeWasm),
  compileStreaming: nativeWasm.compileStreaming?.bind(nativeWasm),
  Memory: nativeWasm.Memory,
  Table: nativeWasm.Table,
  Global: nativeWasm.Global,
  RuntimeError: nativeWasm.RuntimeError,
  LinkError: nativeWasm.LinkError,
  CompileError: nativeWasm.CompileError,
  instantiate: nativeWasm.instantiate.bind(nativeWasm),
  async instantiateStreaming(response, imports) {
    const res = await response;
    return nativeWasm.instantiate(await res.arrayBuffer(), imports);
  }
};
