// Kollar App Store-texterna app/appstore-<locale>.md (samma läsning som app/tools/asc-app.mjs):
// kodblocken finns och håller Apples gränser. Nyckelorden räknas i byte (Apple räknar så), utan mellanslag efter komma.
// node tools/storetext-koll.mjs [de-DE fr-FR …]   → exit 1 vid fel
import fs from 'fs';
const filer = process.argv.slice(2).length ? process.argv.slice(2).map((l) => `appstore-${l}.md`) : fs.readdirSync('app').filter((f) => /^appstore-.+\.md$/.test(f));
const block = (MD, rubrik) => { const m = MD.match(new RegExp(`\\*\\*${rubrik}\\*\\*[^\\n]*\\n\`\`\`\\n([\\s\\S]*?)\\n\`\`\``)); return m ? m[1].trim() : null; };
let fel = 0;
for (const f of filer) {
  const MD = fs.readFileSync('app/' + f, 'utf8').replace(/\r\n/g, '\n'), err = [];
  const T = { Name: 30, Subtitle: 30, 'Promotional Text': 170, Description: 4000, Keywords: 100, "What's New": 4000 };
  const ut = [];
  for (const [k, max] of Object.entries(T)) {
    const v = block(MD, k);
    if (!v) { err.push(`saknar **${k}**`); continue; }
    const n = k === 'Keywords' ? Buffer.byteLength(v, 'utf8') : [...v].length;
    if (n > max) err.push(`${k} är ${n} ${k === 'Keywords' ? 'byte' : 'tecken'} (högst ${max})`);
    if (k === 'Keywords' && /,\s/.test(v)) err.push('Keywords har mellanslag efter komma');
    if (k === 'Name' && v !== 'Dustmote Attic') err.push('Name ska vara Dustmote Attic');
    ut.push(`${k.split(' ')[0]} ${n}`);
  }
  console.log(`${f}: ${err.length ? err.length + ' fel' : 'ok'} · ${ut.join(' · ')}`);
  for (const e of err) console.log('  FEL ' + e);
  fel += err.length;
}
process.exit(fel ? 1 : 0);
