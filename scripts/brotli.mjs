// Runs after `npm run build`: adds a Brotli copy (.br) of every text file, which the API server sends to browsers.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { brotliCompressSync, constants } from 'node:zlib';

const folder = 'dist/sporty/browser';
let before = 0;
let after = 0;
for (const name of readdirSync(folder, { recursive: true })) {
  // config.js is edited after publishing, so a copy of it would become outdated.
  if (!/\.(js|css|html)$/.test(name) || name === 'config.js') continue;
  const data = readFileSync(join(folder, name));
  const small = brotliCompressSync(data, { params: { [constants.BROTLI_PARAM_QUALITY]: 11 } });
  writeFileSync(join(folder, name + '.br'), small);
  before += data.length;
  after += small.length;
}
console.log(`Brotli: ${Math.round(before / 1024)} kB -> ${Math.round(after / 1024)} kB`);
