# HANDOVER – Dustmote Attic (21 dec 2026, ~06:10)

## Läget nu
- **App Store:** 1.2 ute. **1.3 (bygge 4) inskickad 21 dec 06:06** i reviewSubmission `7d1ebe0f`, WAITING_FOR_REVIEW, AFTER_APPROVAL,
  med Game Center (3 topplistor, 17 prestationer). TestFlight: bygge 4 IN_BETA_TESTING, Carl INSTALLED.
- **PPO-testet «Brevet först»** (b203e527) inskickat i eget inskick `911884e7`, WAITING_FOR_REVIEW, 50 %, 15 språk, iPhone.
- **Självuppdatering:** 1.3.0 «Game Center» ute på Pages.
- Inga bakgrundsjobb, loopar eller köplatser från den här sessionen.

## Gör när Apple svarat
1. 1.3 godkänd och READY_FOR_SALE (`node app/tools/asc-app.mjs koll`) → `node app/tools/asc-gamecenter.mjs koll` (allt LIVE),
   sedan **`node app/tools/asc-ppo.mjs starta`** (om testet är godkänt). Skicka ingen ny App Store-version på 14 dagar efter starten.
2. Efter 14 dagar eller ett säkert resultat: gör vinnaren till standard (ny version eller skärmbilderna i nästa version).
3. Avslag → läs skälet (`asc-app.mjs inskick`), rätta, `asc-app.mjs skicka`.
4. AI-ljudet job-000051 är fortfarande pausat (se äldre punkter nedan).

## Game Center
- Spelet: js/gamecenter.js (PRESTATIONER + gcSynka), plugin app/plugins/dustmote-gamecenter. ASC: app/gamecenter.json (skrivs av
  tools/gc-spec.py), app/tools/asc-gamecenter.mjs `koll | allt [--bara id] | inskick --version X`. Medaljer: tools/gc-bilder.mjs.
- Namn får vara högst 30 tecken (Apple). 175 poäng är kvar till nya prestationer; nya prestationer skickas med nästa appversion.

---
## Tidigare (18 dec)

## Läget nu
- **Inget arbete pågår.** Inga bakgrundsskal, vakter eller loopar i sessionen. Byggjobbet job-000227 är COMPLETED.
- **App Store:** 1.1 (bygge 2) ute sedan 15 dec. **1.2 (bygge 3) inskickad 18 dec 03:07** i reviewSubmission
  `754c522b-fc34-473f-808c-083ab2fa212d`, WAITING_FOR_REVIEW, AFTER_APPROVAL (går ut själv när den är godkänd).
- **App Store-händelsen «The Yule Attic»** (id 6848888100, 18 dec–6 jan, djuplänk `dustmote://julvinden`) inskickad i
  reviewSubmission `1ed24933-118f-4a86-b279-51c20020b8a6`, WAITING_FOR_REVIEW.
- **TestFlight:** bygge 3 IN_BETA_TESTING, Carl INSTALLED.
- **Självuppdatering:** 1.2.0 «Vinteruppdateringen» ute på Pages (version.json, zip 200, 0 Sonniss-filer i zip).
- **Apprapporten** (https://kingensdator.taildec823.ts.net/rapport/dustmote-attic/): alla 23 förslag byggda, framsteg 23/23.

## Klart (18 dec)
| Version | Innehåll |
|---|---|
| 1.1.4 | UX-delen u1–u5, m1–m3, p1: guiden där spelaren gör (grundregel 1c), brev/notisfråga efter resultatet, skylt för nästa dörr, Paus, lyktan ovanför fingret, mätningen |
| 1.1.5 «Animationer» | a1–a6 |
| 1.1.6 «Julvinden» | s5: rum 13, 18 dec–6 jan (`?jul=1` tvingar på, `?jul=0` av) |
| 1.1.7 «Kombo» | s1: kombo (+2 s från ×2, nycklar för ×3/×5) och djuplänken |
| 1.1.8 «Samlingar» | s2: tio samlingar i samlarboken med belöning |
| 1.1.9 «Ottilias gåta» | s3: ledtråd i varje brev, brev 13 «Vindsluckan» |
| 1.1.10 «Gåtläget» | s4: femte läget, 52 gåtor |
| 1.1.11 «Inred huset» | s6: åtta saker till huset (hammaren på startskärmen) |
| 1.2.0 / App Store 1.2 | p2: ny första skärmbild (växthuset, 15 språk), nyckelord, «Nytt i vinter», What's New; tillägget Miljo med Sonniss-slingorna i app-skalet |
| Händelsen | p3: In-App Event, verktyget `app/tools/asc-event.mjs` (`lage`, `skapa`, `bilder`, `skicka`, `inskick [--stada]`) |

Tidigare: 1.1.1 (delning, Fler spel), 1.1.2 (ljudfixen status 0), 1.1.3 «Miljöljud».

## Väntar
1. **Apple: 1.2 (754c522b).** Godkänd → släpps själv (AFTER_APPROVAL). Gör då: kolla `node app/tools/asc-app.mjs koll`
   (1.2 READY_FOR_SALE), på TestFlight/App Store att köket och natten hörs (Sonniss-slingorna via Miljo), även efter en
   självuppdatering (starta två gånger). Rapportera till App Store-läget.
   Avslag → läs skälet (`asc-app.mjs inskick`), rätta, `asc-app.mjs skicka` (skickar om det avslagna inskicket själv).
2. **Apple: händelsen (1ed24933).** Godkänd → inget att göra, den visas 18 dec–6 jan. Avslag → `asc-event.mjs lage`, rätta texter/bilder, `skicka`.
3. **Grafikkortet: AI-ljudet job-000051 är PAUSAT** (stoppvakten 16 dec, ingen process). Ingen PID att bevaka.
   Tas upp när kön tillåter: `node D:/GamesProjects/kontrolltorn/app/jobb/jobb.mjs kor job-000051 --vakta ai-ljud/ut-dm --vakta ai-ljud/ut-dm-kedja.log -- bash ai-ljud/dm_jobb.sh`
   (fristående med Start-Process, `ai-ljud/` ligger i `D:\GamesProjects\ai-ljud\`). Kör aldrig `gen_dm_*.py` direkt.
   När det är klart: kolla att `ut-dm-kedja.log` slutar med «ALLT KLART» och `ut-dm-valj.log` saknar fel, `node tools/shot.mjs sv`,
   mät om miljöslingorna med `node tools/prov-mix.mjs` och skriv nya effektmedianen i `EFF` i js/sound.js, släpp med
   `node tools/slapp.mjs 1.2.1 "Musik och ljud"` (nästa lediga nummer, kolla version.json), kolla Pages.
4. **Byggkön:** inget av vårt. ScamBlocker (job-000169) och Pixel Heroes (job-000215) var pausade av andra före vårt jobb – rör dem inte.

## Nästa steg (förslag, inget påbörjat)
- PPO-test av skärmbilderna (kräver inget bygge) när sidan har trafik. PPO-ikontestet väntar tills hembygget visat att alternativa ikoner i asset-katalogen fungerar.
- Efter 6 jan: Julvinden stängs själv (`julOpen` i js/data.js). Händelsen går ut själv.

## Öppna frågor
- Inga till Carl. Rekommenderade val som gjordes står i BESLUT.md (18 dec-raderna).

## Bevis
- BESLUT.md (en rad per del, 18 dec), git-taggar v1.1.5–v1.2.0, `https://8bitcat.github.io/dustmote-attic/version.json`.
- ASC: `node app/tools/asc-app.mjs koll | inskick`, `node app/tools/asc-testflight.mjs --bundle io.eightbitcat.dustmoteattic`.
- Bygget: byggkön `jobb.mjs visa job-000227`; inskickskoll 0 fel (iPad-varningen = iPad-bilderna finns, 6 per språk).

## Regler att komma ihåg
- **Sonniss-filerna** `kok_kyl` och `vind_fonster_vissel` får aldrig in i git, Pages eller zip. De ligger lokalt i `audio/miljo/`
  (från `D:\GamesProjects\ljudbibliotek\slingor\…`), kopieras av `ios-linux/forbered.sh` till app-skalets `res/miljo/` och läses via
  tillägget Miljo (`ios-linux/mall/MiljoPlugin.swift`, `Capacitor.Plugins.Miljo.sokvag()` i js/sound.js). bygg.sh, app/build.mjs och
  app/paket.mjs stoppar om de hamnar fel.
- Bygg: `MSYS_NO_PATHCONV=1 node …/jobb.mjs kor <jobb> -- wsl.exe -d Ubuntu -- bash /mnt/d/GamesProjects/dustmote-attic/ios-linux/bygg.sh dustmote <version>`
  (utan MSYS_NO_PATHCONV gör Git Bash om /mnt/d till en Windows-sökväg).
- Push alltid med `bash tools/push.sh origin HEAD` (8bitcat-kontot); vanlig `git push` ger 403.
- Tester: `npm test` (~6 min, «ALLT OK»), i18n `node tools/texter.mjs` + `node tools/i18n-koll.mjs`, skärmbilder `node tools/storebilder.mjs <språk>`.
