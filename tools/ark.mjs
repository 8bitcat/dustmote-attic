// Provark med varje sak i rumsstorlek (k=1) och liststorlek (k=2): node tools/ark.mjs → tools/out/ark.png
import { Canvas, png } from './nodcanvas.mjs';
import fs from 'node:fs';
const { art, NAMN, antal } = await import('../js/art.js');
fs.mkdirSync('tools/out', { recursive: true });
const n = NAMN.filter((x) => !['heir', 'ottilia', 'puff', 'i_key', 'i_letter', 'i_bell', 'i_lamp', 'i_rate'].includes(x)), col = 12, cw = 48, ch = 32, ut = new Canvas(col * cw, Math.ceil(n.length / col) * ch + 84), c = ut.getContext('2d');
c.fillStyle = '#e6cfa7'; c.fillRect(0, 0, 9999, 9999);
n.forEach((id, i) => { const x = i % col * cw, y = Math.floor(i / col) * ch; if ((i + Math.floor(i / col)) % 2) { c.fillStyle = '#8a6448'; c.fillRect(x, y, cw, ch); } c.drawImage(art(id), x + 1, y + 9); c.drawImage(art(id, 2), x + 17, y + 1); });
const y = ut.height - 83; c.drawImage(art('ottilia'), 4, y);
[0, 1, 2].forEach((f) => { c.drawImage(art('heir', 1, f), 50 + f * 20, y + 10); c.drawImage(art('heir', 2, f), 130 + f * 40, y); c.drawImage(art('puff', 1, f), 330 + f * 14, y + 10); }); c.drawImage(art('ottilia', 2), 250, y);
png(ut, 'tools/out/ark.png', 3); console.log(n.length, 'saker');
