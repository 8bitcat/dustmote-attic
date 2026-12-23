# HANDOVER – Dustmote Attic (avslutande överlämning 23 dec 2026)

## Läget nu
- **Inget arbete pågår.** Inga bakgrundsskal, vakter, loopar eller köplatser i sessionen.
- **App Store:** 1.3 (bygge 4) är ute sedan 23 dec 05:48 (READY_FOR_SALE). Alla inskick är COMPLETE, inget ligger hos Apple.
- **Game Center:** på i 1.3. 3 topplistor och 17 prestationer är LIVE, med medaljbild på alla 15 språk (hela kollen körd 23 dec, 0 fel).
- **PPO-testet «Brevet först»** (experiment `b203e527-1206-4b28-84a0-387f962d0012`) är godkänt och igång sedan 22 dec 01:41 svensk tid.
  50 % trafik, 15 språk, iPhone 6,9" och 6,5". Kör inte `starta` igen (409 «already running»). API:t visar läget APPROVED även när testet körs.
- **Självuppdatering:** 1.3.0 «Game Center» på Pages (zip 200).
- **App Store-händelsen «The Yule Attic»** visas till 6 jan och går ut av sig själv.

## Balansrundan 23 dec (grenen `balans`)
- Klar men inte släppt. Går ut som självuppdatering 1.4.0, ingen ny App Store-version. Se BESLUT.md 23 dec.
- `npm test` kräver Sonniss-filerna i `audio/miljo/` (finns bara i spelets egen mapp, inte i en worktree).

## Väntar – gör detta när tornet väcker dig
1. **Skicka ingen ny App Store-version före 6 jan 2027.** En ny version avslutar PPO-testet. Ändringar går ut som självuppdatering.
2. **Från 6 jan, eller vid ett säkert resultat:** läs PPO-resultatet och gör den vinnande bildordningen till standard i nästa version.
   PPO-ikontestet väntar tills det är provat att xtool-bygget klarar alternativa ikoner.
3. **Grafikkortet: AI-ljudet job-000051 är PAUSAT** (stoppvakten 16 dec). Ingen process och ingen PID att bevaka. Spelet har syntljud.
   Tas upp när kön tillåter, fristående med Start-Process:
   `node D:/GamesProjects/kontrolltorn/app/jobb/jobb.mjs kor job-000051 --vakta ai-ljud/ut-dm --vakta ai-ljud/ut-dm-kedja.log -- bash ai-ljud/dm_jobb.sh`
   (`ai-ljud/` ligger i `D:\GamesProjects\ai-ljud\`). Kör aldrig `gen_dm_*.py` direkt.
   När det är klart:
   - kolla att `ut-dm-kedja.log` slutar med «ALLT KLART»;
   - mät om med `node tools/prov-mix.mjs` och skriv nya `EFF` i js/sound.js;
   - släpp med `node tools/slapp.mjs 1.3.1 "Musik och ljud"` (nästa lediga nummer).
4. **Efter 6 jan:** Julvinden stängs själv (`julOpen` i js/data.js).

## Öppna frågor
- Inga till Carl. De rekommenderade valen står i BESLUT.md (20–23 dec).

## Bevis
- BESLUT.md (20–23 dec), git-taggen v1.3.0, commit c0fa6a9.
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
