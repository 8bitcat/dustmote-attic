# HANDOVER – Dustmote Attic (avslutande överlämning 21 dec 2026, ~06:30)

## Uppdatering 23 dec (gäller före texten nedan)
- **1.3 är ute** (READY_FOR_SALE, 23 dec 05:48). Båda inskicken är COMPLETE.
- **PPO-testet «Brevet först» är igång** sedan 22 dec 01:41. Kör inte `starta` igen (409 «already running»).
- **Skicka ingen ny App Store-version före 6 jan.** Läs då resultatet och gör den vinnande bildordningen till standard (punkt 3 nedan).
- Punkt 1 och 2 under «Väntar» är klara. AI-ljudet (job-000051) är fortfarande pausat.

## Läget nu
- **Inget arbete pågår.** Inga bakgrundsskal, vakter, loopar eller köplatser i sessionen. Byggjobbet job-000344 är klart.
- **App Store:** 1.2 (bygge 3) ute. **1.3 (bygge 4) inskickad 21 dec 06:06** i reviewSubmission
  `7d1ebe0f-7aa4-4d39-aa85-623b23009a8b`, WAITING_FOR_REVIEW, AFTER_APPROVAL (går ut själv när den är godkänd).
  Med i inskicket: Game Center med 3 topplistor och 17 prestationer. Köpen är oförändrade och ingår inte.
- **PPO-testet «Brevet först»** (experiment `b203e527-1206-4b28-84a0-387f962d0012`) inskickat i eget inskick
  `911884e7-6a2f-42e4-a0cb-f4d2ee5209a0`, WAITING_FOR_REVIEW. 50 % trafik, 15 språk, iPhone 6,9" och 6,5" (iPad visar originalet).
- **TestFlight:** bygge 4 IN_BETA_TESTING, Carl INSTALLED.
- **Självuppdatering:** 1.3.0 «Game Center» ute på Pages (version.json 1.3.0, zip 200).
- **App Store-händelsen «The Yule Attic»** är godkänd och visas till 6 jan. Den går ut av sig själv.

## Klart (20–21 dec, tornets «Bygg om och skicka in»: bonus 12 + 13)
| Del | Innehåll |
|---|---|
| Game Center (bonus 12) | Plugin `app/plugins/dustmote-gamecenter` (GameKit), entitlement `com.apple.developer.game-center`, GAME_CENTER på App ID:t. Topplistor: stjärnor, bästa kombo, dagens rum (lägst tid, varje dygn 00:00 UTC). 17 prestationer, 825 p, med medaljer på 15 språk. Knappar: Inställningar → Game Center, Dagens rum → Världen |
| PPO (bonus 13) | Varianten visar faster Ottilias brev med «Ett hus fullt av hemligheter» först, sedan originalbilderna 1, 2, 3, 5 och 6 |
| Dela | @capacitor/share i bygget, så att Dela öppnar iOS delningsruta |
| 1.3 | What's New och granskningsnot på 15 språk, bygge 4 hemma, inskickskoll 0 fel |

## Väntar – gör detta när tornet väcker dig
1. **Apple: 1.3 (7d1ebe0f).** Godkänd → släpps själv. Kolla `node app/tools/asc-app.mjs koll` (1.3 READY_FOR_SALE) och
   `node app/tools/asc-gamecenter.mjs koll`.
   **Starta sedan PPO-testet:** `node app/tools/asc-ppo.mjs lista`. Står det APPROVED (eller ACCEPTED): kör `node app/tools/asc-ppo.mjs starta`.
   Skicka därefter **ingen ny App Store-version på 14 dagar**, för en ny version avslutar testet. Självuppdateringar går bra.
   Avslag → läs skälet med `asc-app.mjs inskick`, rätta och kör `asc-app.mjs skicka`. Inskicket skickas då om själv.
   Gäller avslaget Game Center: rätta i `tools/gc-spec.py`, kör `python tools/gc-spec.py`, sedan `asc-gamecenter.mjs allt --bara <id>`.
2. **Apple: PPO-testet (911884e7).** Avslag → rätta bilderna (`node tools/storebilder.mjs alla iphone69 --ppo` och iphone65),
   kör `asc-ppo.mjs skapa`, sedan `skicka`.
3. **Efter 14 dagar eller ett säkert resultat:** gör den vinnande bildordningen till standard i nästa version.
   PPO-ikontestet väntar tills det är provat att xtool-bygget klarar alternativa ikoner.
4. **Grafikkortet: AI-ljudet job-000051 är PAUSAT** (stoppvakten 16 dec). Ingen process och ingen PID att bevaka.
   Tas upp när kön tillåter, fristående med Start-Process:
   `node D:/GamesProjects/kontrolltorn/app/jobb/jobb.mjs kor job-000051 --vakta ai-ljud/ut-dm --vakta ai-ljud/ut-dm-kedja.log -- bash ai-ljud/dm_jobb.sh`
   (`ai-ljud/` ligger i `D:\GamesProjects\ai-ljud\`). Kör aldrig `gen_dm_*.py` direkt.
   När det är klart:
   - kolla att `ut-dm-kedja.log` slutar med «ALLT KLART»;
   - mät om med `node tools/prov-mix.mjs` och skriv nya `EFF` i js/sound.js;
   - släpp med `node tools/slapp.mjs 1.3.1 "Musik och ljud"` (nästa lediga nummer).
5. **Efter 6 jan:** Julvinden stängs själv (`julOpen` i js/data.js).

## Öppna frågor
- Inga till Carl. De rekommenderade valen står i BESLUT.md under «20 dec»:
  - testets hypotes är berättelsen mot fynden;
  - vindsluckans prestation är dold;
  - 175 Game Center-poäng sparas till senare;
  - namnet behålls och köpen och priserna är oförändrade.

## Bevis
- BESLUT.md (20–21 dec) och git-taggen v1.3.0. Commits: c7bc543, 679623d, 0e27ea8, 0e1436e, cddcaed, 2450d27.
- Prov: `npm test` ALLT OK, med nya `tools/gc-prov.mjs` (låtsasplugin, 20/20). Skärmbilder i `shots/gc-*.png`, `shots/gc-bilder.png` och `shots/ppo-koll.png`.
- Bygget: `bygg-1.3.log` (lokalt, ignoreras av git). Signaturen har game-center och inskickskoll gav 0 fel. Byggkön: `jobb.mjs visa job-000344`.
- ASC:
  - `node app/tools/asc-app.mjs koll | inskick`
  - `node app/tools/asc-gamecenter.mjs koll`
  - `node app/tools/asc-ppo.mjs lista`
  - `node app/tools/asc-testflight.mjs --bundle io.eightbitcat.dustmoteattic`

## Regler att komma ihåg
- **Sonniss-filerna** `kok_kyl` och `vind_fonster_vissel` får aldrig hamna i git, på Pages eller i zip-paketet.
  - De ligger bara lokalt i `audio/miljo/`.
  - `ios-linux/forbered.sh` lägger dem i app-skalet, och tillägget Miljo läser dem där.
- **Bygg:** `MSYS_NO_PATHCONV=1 node …/jobb.mjs kor <jobb> -- wsl.exe -d Ubuntu -- bash /mnt/d/GamesProjects/dustmote-attic/ios-linux/bygg.sh dustmote <version>`
- **Pusha** alltid med `bash tools/push.sh origin HEAD`, som använder 8bitcat-kontot.
- **Tester:**
  - Kör `PORT=9077 npm test` om port 8991 är upptagen av en annan process.
  - i18n: `node tools/texter.mjs` och `node tools/i18n-koll.mjs`.
- **Game Center-namn** får vara högst 30 tecken. ASC-verktygen delar API-nyckel med alla sessioner: kör ett i taget.
