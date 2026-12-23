// Alla rum på ett ark, ritade i Node: node tools/rumark.mjs [rum,rum…|alla] [skala] [rutor] → tools/out/rum.png
import { Canvas, png } from './nodcanvas.mjs';
const { compose, itemShadow } = await import('../js/room.js'), { sprite } = await import('../js/gfx.js'), { RW, RH } = await import('../js/data.js');
const val = !process.argv[2] || process.argv[2] === 'alla' ? [...Array(13).keys()] : process.argv[2].split(',').map(Number), S = +(process.argv[3] || 1), rutor = process.argv.includes('rutor');
const col = Math.min(val.length, 5), ut = new Canvas(col * (RW + 4), Math.ceil(val.length / col) * (RH + 4)), c = ut.getContext('2d');
val.forEach((i, n) => { const t = Date.now(), R = compose(i, 'omrit-' + i), x = n % col * (RW + 4), y = Math.floor(n / col) * (RH + 4); c.drawImage(R.base, x, y);
  for (const it of R.items) { itemShadow(c, x + it.x, y + it.y, it.w, it.h); c.drawImage(sprite(it.id, 0, null, it.flip), x + it.x, y + it.y); if (rutor) { c.fillStyle = '#00ff00'; c.fillRect(x + it.x, y + it.y + it.h, it.w, 1); } }
  console.log(i, R.items.length, 'saker', R.decoys.length, 'lock', R.slots, 'platser', Date.now() - t, 'ms'); });
png(ut, 'tools/out/rum.png', S);
