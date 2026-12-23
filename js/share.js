// Delningsbilden för dagens rum: rummets tid och stjärnor, utan att visa var sakerna ligger.
// I appen delas bilden med iOS delningsruta (Filesystem + Share) om de finns, annars med webbvyns navigator.share.
import { PAL, spr, glow, sprSize, logo, panel, inset } from './gfx.js';
import { compose } from './room.js';
import { dailyRoom } from './state.js';
import { text } from './font.js';
import { L } from './i18n.js';
import { streakNow } from './state.js';
import { APP_STORE_ID } from './config.js';

const fmtS = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
// Allt som delas till en kompis pekar på appens riktiga App Store-länk (aldrig en webbsida).
export const APP_LANK = `https://apps.apple.com/app/id${APP_STORE_ID}`;
const dela = (text) => window.flerspel8?.dela({ id: APP_STORE_ID, text, titel: 'Dustmote Attic' }) ?? Promise.resolve('avbruten');
export function shareText(r, utanLank = false) {
  const st = '★'.repeat(r.stars || 0) + '☆'.repeat(3 - (r.stars || 0));
  return L(["Dustmote Attic – daily room #{0}\n{1}  all 8 found in {2}\nCan you find them faster?", 'Dustmote Attic – dagens rum #{0}\n{1}  alla 8 hittade på {2}\nHittar du dem fortare?'], r.n, st, fmtS(r.secs | 0)) + (utanLank ? '' : `\n${APP_LANK}`);
}
export function shareCanvas(r) {
  const W = 216, H = 216, k = document.createElement('canvas'); k.width = W; k.height = H;
  const c = k.getContext('2d'); c.imageSmoothingEnabled = false;
  // dagens rum utan de åtta sakerna (det ska inte synas var de ligger), med en skylt framför
  c.drawImage(compose(dailyRoom().room, 'dela', 0, 0).base, 0, -8);
  panel(c, 48, 4, 120, 40, 'wood'); const lg = logo(); c.drawImage(lg, 108 - (lg.width >> 1), 9);
  text(c, 'ATTIC', 108, 29, { align: 'c', color: PAL.pa0, outline: PAL.ink0 });
  panel(c, 30, 54, 156, 112, 'wood'); inset(c, 36, 60, 144, 99);
  text(c, L(['Daily room #{0}', 'Dagens rum #{0}'], r.n), 108, 66, { align: 'c', color: PAL.re2 });
  glow(c, 108, 92, 34, PAL.lamp, 1); const z = sprSize('i_star', 2);
  for (let i = 0; i < 3; i++) spr(c, i < r.stars ? 'i_star' : 'i_star0', Math.round(108 - z.w / 2 + (i - 1) * 30), 78 + (i === 1 ? 0 : 3), { scale: 2 });
  text(c, fmtS(r.secs | 0), 108, 112, { align: 'c', scale: 3, color: PAL.ink1 });
  spr(c, 'ottilia', 10, 126); spr(c, 'heir', 176, 140, { scale: 2 });
  const sn = streakNow();
  if (sn > 1) text(c, L(['{0} days in a row', '{0} dagar i rad'], sn), W / 2, 144, { align: 'c', color: PAL.ink3 });
  text(c, L(['Can you find them faster?', 'Hittar du dem fortare?']), W / 2, 194, { align: 'c', color: PAL.br0, outline: PAL.ink0 });
  const big = document.createElement('canvas'); big.width = W * 5; big.height = H * 5;
  const b = big.getContext('2d'); b.imageSmoothingEnabled = false; b.drawImage(k, 0, 0, W * 5, H * 5);
  return big;
}
export async function shareResult(r) {
  const cv = shareCanvas(r), msg = shareText(r);
  try { window.stats8?.h('dela'); } catch { /* ok */ }
  const P = window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins : null;
  try {
    if (P?.Filesystem && P?.Share) {
      const data = cv.toDataURL('image/png').split(',')[1];
      const f = await P.Filesystem.writeFile({ path: 'dustmote-rum.png', data, directory: 'CACHE' });
      await P.Share.share({ text: msg, files: [f.uri] });
      return true;
    }
    const blob = await new Promise((res) => cv.toBlob(res, 'image/png'));
    const file = new File([blob], 'dustmote-rum.png', { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] })) { await navigator.share({ text: msg, files: [file] }); return true; }
  } catch (e) { if (/cancel|abort/i.test(String(e?.message || e?.name))) return false; }
  // utan bild: texten och App Store-länken via flerspel8 (delningsruta, annars kopierad)
  return (await dela(shareText(r, true))) !== 'avbruten';
}
// Inbjudan: koden står i texten, länken går till App Store. Kompisen skriver in koden under Kompisar.
export async function shareInvite(code) {
  const msg = L(['Search with me in Dustmote Attic! My finder code: {0}', 'Leta med mig i Dustmote Attic! Min letarkod: {0}'], code);
  return (await dela(msg)) !== 'avbruten';
}
