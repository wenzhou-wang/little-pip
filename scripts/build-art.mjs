// Copies the pictures named in src/core/words.ts out of Microsoft's Fluent Emoji (MIT).
// The set is big, so it is not a dependency. To add pictures:
//   npm i --no-save @iconify-json/fluent-emoji && npm run art
import { readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { ART } from '../src/core/words.ts';

const source = process.argv[2] ?? 'node_modules/@iconify-json/fluent-emoji/icons.json';
const { icons, aliases = {} } = JSON.parse(readFileSync(source, 'utf8'));
const missing = [];

for (const file of readdirSync('src/art')) if (file.endsWith('.svg')) rmSync(`src/art/${file}`);
for (const [id, name] of Object.entries(ART)) {
  const icon = icons[name] ?? icons[aliases[name]?.parent];
  if (!icon) {
    missing.push(`${id} (${name})`);
    continue;
  }
  // Two decimals are plenty for path data drawn on a 32-unit grid.
  const body = icon.body.replace(/ d="([^"]+)"/g, (_, d) => ` d="${d.replace(/\.(\d{2})\d+/g, '.$1')}"`);
  writeFileSync(`src/art/${id}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">${body}</svg>`);
}
if (missing.length) {
  console.error('No picture found for:', missing.join(', '));
  process.exit(1);
}
console.log(`${Object.keys(ART).length} pictures`);
