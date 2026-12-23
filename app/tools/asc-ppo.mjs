try { await import('file:///C:/GamesProjects/_lock/asc-vakt.mjs'); } catch { /* gemensam spärr för Apples timkvot, se APPSTORE-AUTOMATION.md */ }
// Product Page Optimization (bonus 13) för Dustmote Attic via App Store Connect API. Kopierad från
// mobilfabriken-konsol/app/tools/asc-ppo.mjs (20 dec) och anpassad.
// Testet «Brevet först»: faster Ottilias brev med rubriken «Ett hus fullt av hemligheter» som första bild
// (tools/storebilder.mjs --ppo), sedan originalets bilder 1, 2, 3, 5 och 6 (bild 4 är brevet utan rubrik och utgår).
// Originalet visar växthuset med «Hitta 8 gömda saker» först. Hälften av besökarna ser varianten, på alla 15 språk,
// iPhone 6,9" och 6,5" (iPad visar originalet). Apple granskar varianten i ett EGET inskick (test och appversion får inte
// ligga i samma reviewSubmission: 409 «Only one of appStoreVersion or appStoreVersionExperimentV2»).
// Ett test som körs avslutas när en ny version släpps: starta det först när den senaste versionen är ute.
//   node app/tools/asc-ppo.mjs lista    testerna och deras läge
//   node app/tools/asc-ppo.mjs skapa    testet, varianten, språken och bilderna (går att köra om)
//   node app/tools/asc-ppo.mjs skicka   varianten till granskning (eget inskick)
//   node app/tools/asc-ppo.mjs starta   starta ett godkänt test
// Nyckelfilen läses bara här för att signera anropen – den skrivs aldrig ut.
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const ISS = '08e19ca3-bbeb-4a09-8096-06f1e3eb6e4b', KID = '94H7H2CY53', APP = '6846996345';
const KEYFILE = 'C:/Users/palss/Downloads/AuthKey_94H7H2CY53.p8';
const BILDER = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'store', 'skarmbilder');
const NAMN = 'Brevet först';
// App Store-språk → spelets mapp i app/store/skarmbilder
const LOKALER = { 'en-US': 'en', sv: 'sv', 'de-DE': 'de', 'fr-FR': 'fr', 'es-ES': 'es', it: 'it', 'pt-BR': 'pt', 'nl-NL': 'nl', da: 'da', no: 'nb', fi: 'fi', pl: 'pl', tr: 'tr', id: 'id', ms: 'ms' };
const TYPER = { APP_IPHONE_67: 'iphone69', APP_IPHONE_65: 'iphone65' };
const ORDNING = (p) => [`${p}-ppo.png`, `${p}-1.png`, `${p}-2.png`, `${p}-3.png`, `${p}-5.png`, `${p}-6.png`];

const key = fs.readFileSync(KEYFILE, 'utf8');
const b64 = (o) => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url');
function jwt() {
  const now = Math.floor(Date.now() / 1000);
  const h = b64({ alg: 'ES256', kid: KID, typ: 'JWT' }), p = b64({ iss: ISS, iat: now - 60, exp: now + 1140, aud: 'appstoreconnect-v1' });
  return `${h}.${p}.${crypto.sign('sha256', Buffer.from(`${h}.${p}`), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url')}`;
}
const API = 'https://api.appstoreconnect.apple.com';
let senast = 0;
async function call(method, p, body, forsok = 0) {
  // nyckeln delas av alla sessioner: högst ett anrop per 1,5 s och tornets paus (_lock/asc-paus.json)
  for (;;) { let till = 0; try { till = JSON.parse(fs.readFileSync('D:/GamesProjects/_lock/asc-paus.json', 'utf8')).till || 0; } catch { /* ingen */ } if (Date.now() >= till) break; await new Promise((ok) => setTimeout(ok, Math.min(till - Date.now() + 1000, 60000))); }
  const v = senast + 1500 - Date.now(); if (v > 0) await new Promise((ok) => setTimeout(ok, v)); senast = Date.now();
  const r = await fetch(p.startsWith('http') ? p : API + p, { method, headers: { Authorization: `Bearer ${jwt()}`, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const txt = await r.text();
  if (r.status === 429 && forsok < 10) { console.log(`  (Apple: för många anrop – väntar 60 s)`); await new Promise((ok) => setTimeout(ok, 60_000)); return call(method, p, body, forsok + 1); }
  let j = null; try { j = JSON.parse(txt); } catch { /* tomt svar */ }
  if (!r.ok) { const e = new Error(`${method} ${p} → ${r.status}: ${txt.slice(0, 700)}`); e.status = r.status; throw e; }
  return j;
}
async function alla(p) { const out = []; let next = p; while (next) { const j = await call('GET', next); out.push(...(j.data || [])); next = j.links?.next || null; } return out; }
const rel = (type, id) => ({ data: { type, id } });

async function laddaUppBild(setId, fil) {
  const buf = fs.readFileSync(fil), fileName = path.basename(fil);
  const r = await call('POST', '/v1/appScreenshots', { data: { type: 'appScreenshots', attributes: { fileName, fileSize: buf.length }, relationships: { appScreenshotSet: rel('appScreenshotSets', setId) } } });
  for (const op of r.data.attributes.uploadOperations) {
    const h = {}; for (const x of op.requestHeaders) h[x.name] = x.value;
    const u = await fetch(op.url, { method: op.method, headers: h, body: buf.subarray(op.offset, op.offset + op.length) });
    if (!u.ok) throw new Error(`uppladdningen av ${fileName}: ${u.status} ${await u.text()}`);
  }
  await call('PATCH', `/v1/appScreenshots/${r.data.id}`, { data: { type: 'appScreenshots', id: r.data.id, attributes: { uploaded: true, sourceFileChecksum: crypto.createHash('md5').update(buf).digest('hex') } } });
  return r.data.id;
}
const tester = () => alla(`/v1/apps/${APP}/appStoreVersionExperimentsV2?limit=50`);
// originalets bilder heter <enhet>-<n>.png (asc-app.mjs bilder); Apple kan lägga till ett suffix i kopiorna
const nr = (s, p) => { const m = (s.attributes.fileName || '').match(new RegExp(`${p}-(ppo|\\d+)`)); return m ? `${p}-${m[1]}.png` : null; };

async function setet(lokId, typ) {
  const sets = await alla(`/v1/appStoreVersionExperimentTreatmentLocalizations/${lokId}/appScreenshotSets`);
  return sets.find((s) => s.attributes.screenshotDisplayType === typ)
    || (await call('POST', '/v1/appScreenshotSets', { data: { type: 'appScreenshotSets', attributes: { screenshotDisplayType: typ }, relationships: { appStoreVersionExperimentTreatmentLocalization: rel('appStoreVersionExperimentTreatmentLocalizations', lokId) } } })).data;
}

const cmd = process.argv.slice(2).find((a) => !a.startsWith('--')) || 'lista';
if (cmd === 'lista') for (const e of await tester()) console.log(`${e.attributes.name}: ${e.attributes.state} · ${e.attributes.trafficProportion} % · start ${e.attributes.startDate || '–'} (${e.id})`);
if (cmd === 'skapa') {
  let e = (await tester()).find((x) => x.attributes.name === NAMN);
  if (!e) { e = (await call('POST', '/v2/appStoreVersionExperiments', { data: { type: 'appStoreVersionExperiments', attributes: { name: NAMN, platform: 'IOS', trafficProportion: 50 }, relationships: { app: rel('apps', APP) } } })).data; console.log(`+ test ${NAMN} (${e.id})`); }
  const beh = await alla(`/v2/appStoreVersionExperiments/${e.id}/appStoreVersionExperimentTreatments`);
  let t = beh[0];
  if (!t) { t = (await call('POST', '/v1/appStoreVersionExperimentTreatments', { data: { type: 'appStoreVersionExperimentTreatments', attributes: { name: NAMN }, relationships: { appStoreVersionExperimentV2: rel('appStoreVersionExperiments', e.id) } } })).data; console.log(`+ variant (${t.id})`); }
  const lok = await alla(`/v1/appStoreVersionExperimentTreatments/${t.id}/appStoreVersionExperimentTreatmentLocalizations`);
  for (const [locale, mapp] of Object.entries(LOKALER)) {
    let l = lok.find((x) => x.attributes.locale === locale);
    if (!l) { l = (await call('POST', '/v1/appStoreVersionExperimentTreatmentLocalizations', { data: { type: 'appStoreVersionExperimentTreatmentLocalizations', attributes: { locale }, relationships: { appStoreVersionExperimentTreatment: rel('appStoreVersionExperimentTreatments', t.id) } } })).data; console.log(`  + ${locale}`); }
    for (const [typ, p] of Object.entries(TYPER)) {
      const set = await setet(l.id, typ), mal = ORDNING(p);
      let har = await alla(`/v1/appScreenshotSets/${set.id}/appScreenshots`);
      if (har.length === mal.length && har.every((s, i) => nr(s, p) === mal[i])) { console.log(`  ${locale} ${p}: redan rätt`); continue; }
      // bort: allt som inte hör till målet (bild 4 och okända), och dubbletter
      const sedda = new Set();
      for (const s of har) { const n = nr(s, p); if (!n || !mal.includes(n) || sedda.has(n)) { await call('DELETE', `/v1/appScreenshots/${s.id}`); console.log(`  ${locale} ${p}: ${s.attributes.fileName} borttagen`); } else sedda.add(n); }
      for (let i = 0; i < 20 && (await alla(`/v1/appScreenshotSets/${set.id}/appScreenshots`)).length > sedda.size; i++) await new Promise((ok) => setTimeout(ok, 3000));
      // in: det som saknas (oftast bara ppo-bilden, eftersom Apple kopierar originalets bilder in i varianten)
      for (const f of mal.filter((f) => !sedda.has(f))) { await laddaUppBild(set.id, path.join(BILDER, mapp, f)); console.log(`  ${locale} ${p}: ${f} uppladdad`); }
      har = await alla(`/v1/appScreenshotSets/${set.id}/appScreenshots`);
      const ord = mal.map((f) => har.find((s) => nr(s, p) === f)).filter(Boolean);
      await call('PATCH', `/v1/appScreenshotSets/${set.id}/relationships/appScreenshots`, { data: ord.map((s) => ({ type: 'appScreenshots', id: s.id })) });
      console.log(`  ${locale} ${p}: ordning ${ord.map((s) => nr(s, p)).join(', ')}`);
    }
  }
  console.log('klart – skicka varianten till granskning med: node app/tools/asc-ppo.mjs skicka');
}
if (cmd === 'starta') {
  const e = (await tester()).find((x) => x.attributes.name === NAMN);
  if (!e) throw new Error('inget test ' + NAMN);
  await call('PATCH', `/v2/appStoreVersionExperiments/${e.id}`, { data: { type: 'appStoreVersionExperiments', id: e.id, attributes: { started: true } } });
  console.log(`✓ ${NAMN} startat`);
}
if (cmd === 'skicka') {
  const e = (await tester()).find((x) => x.attributes.name === NAMN);
  if (!e) throw new Error('inget test ' + NAMN);
  if (e.attributes.state !== 'PREPARE_FOR_SUBMISSION') { console.log(`${NAMN}: ${e.attributes.state} – inget att skicka`); process.exit(0); }
  const rs = (await call('POST', '/v1/reviewSubmissions', { data: { type: 'reviewSubmissions', attributes: { platform: 'IOS' }, relationships: { app: rel('apps', APP) } } })).data;
  try {
    await call('POST', '/v1/reviewSubmissionItems', { data: { type: 'reviewSubmissionItems', relationships: { reviewSubmission: rel('reviewSubmissions', rs.id), appStoreVersionExperimentV2: rel('appStoreVersionExperiments', e.id) } } });
    await call('PATCH', `/v1/reviewSubmissions/${rs.id}`, { data: { type: 'reviewSubmissions', id: rs.id, attributes: { submitted: true } } });
    console.log(`✓ ${NAMN} inskickat till granskning (${rs.id})`);
  } catch (err) {
    try { await call('PATCH', `/v1/reviewSubmissions/${rs.id}`, { data: { type: 'reviewSubmissions', id: rs.id, attributes: { canceled: true } } }); } catch { /* tomt utkast får ligga */ }
    throw err;
  }
}
