# HANDOVER – Dustmote Attic (omritningen, 23 dec 2026)

## Läget nu
- **Självuppdatering 1.5.0 «Allt är omritat»** är ute på Pages (sha kontrollerad 23 dec). Den innehåller balansrundans 1.4.0 (tapeter och golv).
- **App Store 1.5** med ny ikon, nya butiksbilder och nyheter på 15 språk: bygge 5, WAITING_FOR_REVIEW sedan 23 dec 15:44 (inskick fe74f856), släpps automatiskt. Bygget är i TestFlight (Carl INSTALLED). 6,5-tumsbilderna är borttagna, Apple skalar 6,9-tumsbilderna.
- **Game Center-bilderna** (17 medaljer) är omritade i `app/store/gc/`, men inte uppladdade än. Se punkt 1 nedan.
- **PPO-testet «Brevet först»** (experiment `b203e527-1206-4b28-84a0-387f962d0012`) är igång sedan 22 dec 01:41 och stoppas inte av en ny version.
  **App Store-bilderna byts med 1.5 (inskickad 23 dec).** Siffrorna före och efter bytet går inte att jämföra rakt av. Testets variant visar den gamla grafiken.
  Nya variantbilder ritas med `node tools/storebilder.mjs alla --ppo`.
- **App Store-händelsen «The Yule Attic»** visas till 6 jan med den gamla bilden och går ut av sig själv.
- **Tornsidan före/efter:** https://kingensdator.taildec823.ts.net/rapport/dustmote-attic-omritning/ (byggs med `python tools/tornsida.py`).

## Så är grafiken byggd (Opus 5.6, 23 dec)
- `js/kit.js` ritkittet, `js/art.js` föremål och figurer, `js/mobler.js` möbler, väggar och golv, `js/hus.js` huset, `js/ram.js` rutor, knappar och logotyp.
- `art(namn, k)`: k måste vara ett heltal, annars blir bilden randig.
- Titta utan webbläsare: `node tools/sida.mjs [filter] [skala]` (env W, H, D, SPRAK) ritar varje skärm till `tools/out/sidor/`.
- Ikon och startbild `tools/ikon.mjs`, medaljer `tools/gc-bilder.mjs`, butiksbilder `tools/storebilder.mjs alla` (cirka 2 min).
- `npm test` kräver Sonniss-filerna i `audio/miljo/` (finns bara i spelets egen mapp, inte i en worktree).

## Väntar – gör detta när tornet väcker dig
1. **När 1.5 är READY_FOR_SALE:** byt de 17 Game Center-bilderna på 15 språk i ett eget inskick (`app/tools/asc-gamecenter.mjs`). Timkvoten delas av alla spel.
2. **Från 6 jan, eller vid ett säkert resultat:** läs PPO-resultatet och gör den vinnande bildordningen till standard i nästa version.
   PPO-ikontestet väntar tills det är provat att xtool-bygget klarar alternativa ikoner.
3. **Grafikkortet: AI-ljudet job-000051 är PAUSAT** (stoppvakten 16 dec). Ingen process och ingen PID att bevaka. Spelet har syntljud.
   Tas upp när kön tillåter, fristående med Start-Process:
   `node D:/GamesProjects/kontrolltorn/app/jobb/jobb.mjs kor job-000051 --vakta ai-ljud/ut-dm --vakta ai-ljud/ut-dm-kedja.log -- bash ai-ljud/dm_jobb.sh`
   (`ai-ljud/` ligger i `D:\GamesProjects\ai-ljud\`). Kör aldrig `gen_dm_*.py` direkt.
   När det är klart:
   - kolla att `ut-dm-kedja.log` slutar med «ALLT KLART»;
   - mät om med `node tools/prov-mix.mjs` och skriv nya `EFF` i js/sound.js;
   - släpp med `node tools/slapp.mjs 1.5.1 "Musik och ljud"` (nästa lediga nummer).
4. **Efter 6 jan:** Julvinden stängs själv (`julOpen` i js/data.js).

## Öppna frågor
- Inga till Carl. De rekommenderade valen står i BESLUT.md (20–23 dec).

## Bevis
- BESLUT.md (20–23 dec), git-taggarna v1.3.0 och v1.5.0 (a2823cc).
- Prov av 1.3 (20 dec): `npm test` ALLT OK, `tools/gc-prov.mjs` 20/20. Skärmbilder i `shots/gc-*.png` och `shots/ppo-koll.png`.
- ASC, ett verktyg i taget (nyckeln delas av alla sessioner, 429 är vanligt):
  - `node app/tools/asc-app.mjs koll | inskick`
  - `node app/tools/asc-ppo.mjs lista`
  - `node app/tools/asc-gamecenter.mjs koll` (tar längre tid än 5 minuter, 3 s mellan anropen: kör den i bakgrunden)
  - `node app/tools/asc-testflight.mjs --bundle io.eightbitcat.dustmoteattic`

## Regler att komma ihåg
- **Sonniss-filerna** `kok_kyl` och `vind_fonster_vissel` får aldrig hamna i git, på Pages eller i zip-paketet.
  - De ligger bara lokalt i `audio/miljo/`.
  - `ios-linux/forbered.sh` lägger dem i app-skalet, och tillägget Miljo läser dem där.
- **Bygg:** `MSYS_NO_PATHCONV=1 node …/jobb.mjs kor <jobb> -- wsl.exe -d Ubuntu -- bash /mnt/d/GamesProjects/dustmote-attic/ios-linux/bygg.sh dustmote <version>`
- **Pusha** alltid med `bash tools/push.sh origin HEAD`, som använder 8bitcat-kontot.
- **Tester:** kör `PORT=9077 npm test` om port 8991 är upptagen. i18n: `node tools/texter.mjs` och `node tools/i18n-koll.mjs`.
- **Game Center-namn** får vara högst 30 tecken. Texterna ändras i `tools/gc-spec.py`.
