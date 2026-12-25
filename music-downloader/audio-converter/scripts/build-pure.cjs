const browserify = require('browserify');
const fs = require('fs');
const path = require('path');
const out = path.resolve('../tgcloud/lib/audiojs-pure');
fs.mkdirSync(out, {recursive:true});
browserify('./src/pure-entry.cjs', {standalone:'PureAudio'}).bundle((err, buf) => {
  if (err) throw err;
  const source = 'const module = {exports:{}}; const exports = module.exports;\n' + buf.toString() + '\nexport const convertToMp3 = module.exports.convertToMp3;\nexport const audioJsCapabilities = module.exports.audioJsCapabilities;\n';
  fs.writeFileSync(path.join(out,'converter.js'),source);
  fs.writeFileSync(path.join(out,'BUILD-INFO.txt'),'Experimental pure JS AAC-LC to MP3; no WASM.\n');
});
