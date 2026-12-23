// Dustmote Attic – föremålen, rummen i Kvistgården, gammelfaster Ottilias brev, gåvorna och «Fler spel».
// All text är par [engelska, svenska].

// ---------- föremålen (spritenamn = id, js/sprites.js) ----------
export const OBJ = {
  key: ['Brass key', 'Mässingsnyckel'], watch: ['Pocket watch', 'Fickur'], seal: ['Owl seal', 'Ugglesigill'],
  quill: ['Quill pen', 'Fjäderpenna'], monocle: ['Monocle', 'Monokel'], teacup: ['Teacup', 'Tekopp'],
  candle: ['Candle', 'Ljus'], glasses: ['Spectacles', 'Glasögon'], compass: ['Compass', 'Kompass'],
  thimble: ['Thimble', 'Fingerborg'], scissors: ['Scissors', 'Sax'], spool: ['Thread spool', 'Trådrulle'],
  coin: ['Gold coin', 'Guldmynt'], ring: ['Ring', 'Ring'], envelope: ['Letter', 'Brev'],
  bell: ['Little bell', 'Bjällra'], cog: ['Cog', 'Kugghjul'], wrench: ['Tongs', 'Tång'],
  bulb: ['Light bulb', 'Glödlampa'], harmonica: ['Harmonica', 'Munspel'], soldier: ['Tin soldier', 'Tennsoldat'],
  marble: ['Marble', 'Glaskula'], die: ['Die', 'Tärning'], knight: ['Chess knight', 'Springare'],
  ladybug: ['Ladybird', 'Nyckelpiga'], butterfly: ['Butterfly', 'Fjäril'], shell: ['Snail shell', 'Snäckskal'],
  acorn: ['Acorn', 'Ekollon'], mushroom: ['Toadstool', 'Flugsvamp'], apple: ['Apple', 'Äpple'],
  pear: ['Pear', 'Päron'], egg: ['Egg', 'Ägg'], sock: ['Striped sock', 'Randig strumpa'],
  mitten: ['Mitten', 'Vante'], hat: ['Top hat', 'Hög hatt'], umbrella: ['Umbrella', 'Paraply'],
  potion: ['Ink bottle', 'Bläckflaska'], hourglass: ['Hourglass', 'Timglas'], brush: ['Paintbrush', 'Pensel'],
  pencil: ['Pencil', 'Blyertspenna'], button: ['Button', 'Knapp'], feather: ['Feather', 'Fjäder'],
  anchor: ['Anchor', 'Ankare'], medal: ['Medal', 'Medalj'], fish: ['Tin fish', 'Plåtfisk'],
  locket: ['Locket', 'Medaljong'], crown: ['Toy crown', 'Leksakskrona'], teapot: ['Teapot', 'Tekanna'],
  lantern: ['Lantern', 'Lykta'], boot: ['Boot', 'Känga'], frame: ['Tiny painting', 'Liten tavla'],
  bird: ['Bluebird', 'Blåfågel'],
  // julsakerna finns bara i Julvinden (s5) och räknas inte i samlarboken
  ornament: ['Bauble', 'Julgranskula'], gingerbread: ['Gingerbread man', 'Pepparkaksgubbe'], candycane: ['Candy cane', 'Polkagris'],
  present: ['Present', 'Julklapp'], tomte: ['Tomte', 'Tomtenisse'], xstar: ['Christmas star', 'Julstjärna'],
  pinecone: ['Pine cone', 'Kotte'], stocking: ['Christmas stocking', 'Julstrumpa'],
};
export const XMAS_IDS = ['ornament', 'gingerbread', 'candycane', 'present', 'tomte', 'xstar', 'pinecone', 'stocking'];
export const OBJ_IDS = Object.keys(OBJ).filter((id) => !XMAS_IDS.includes(id));
// s2: samlingarna i samlarboken. En hel samling ger en stämpel och COLL_PRIS (hämtas i boken)
export const COLL = [
  { id: 'skriv', name: ['The Writing Desk', 'Skrivbordet'], ids: ['quill', 'envelope', 'potion', 'seal', 'pencil'] },
  { id: 'sy', name: ['The Sewing Box', 'Sybordet'], ids: ['thimble', 'scissors', 'spool', 'button', 'sock'] },
  { id: 'skafferi', name: ['The Pantry', 'Skafferiet'], ids: ['teacup', 'teapot', 'apple', 'pear', 'egg'] },
  { id: 'leksak', name: ['The Toy Box', 'Leksakslådan'], ids: ['soldier', 'marble', 'die', 'knight', 'crown'] },
  { id: 'tradgard', name: ['The Garden', 'Trädgården'], ids: ['ladybug', 'butterfly', 'acorn', 'mushroom', 'bird'] },
  { id: 'smycke', name: ['The Jewellery Box', 'Smyckeskrinet'], ids: ['ring', 'locket', 'coin', 'medal', 'key'] },
  { id: 'garderob', name: ['The Wardrobe', 'Garderoben'], ids: ['hat', 'mitten', 'boot', 'umbrella', 'monocle'] },
  { id: 'verkstad', name: ['The Workshop', 'Verkstaden'], ids: ['cog', 'wrench', 'bulb', 'lantern', 'candle'] },
  { id: 'resor', name: ['The Voyages', 'Resorna'], ids: ['watch', 'compass', 'anchor', 'fish', 'shell'] },
  { id: 'kuriosa', name: ['Curiosities', 'Kuriosa'], ids: ['brush', 'frame', 'harmonica', 'bell', 'feather', 'glasses', 'hourglass'] },
];
// Tre stämplar per samling: hel, silver och guld (varje sak hittad COLL_NIVA gånger). COLL_PRIS = belöningen per stämpel
export const COLL_NIVA = [1, 8, 25];
export const COLL_PRIS = [{ hints: 3, keys: 3 }, { hints: 2, keys: 8 }, { hints: 3, keys: 15 }];
// s6: inred huset. Klarade lägen låser upp saker som ställs ut på huset; i rutan Inred byts färg eller göms saken
export const DECOR = [
  { id: 'krans', name: ['Wreath', 'Krans'], need: 1, cols: ['#c0392b', '#e8b55a', '#9ab8cc'] },
  { id: 'blommor', name: ['Flower beds', 'Rabatter'], need: 2, cols: ['#d0453a', '#f0c040', '#7a8ae0'] },
  { id: 'lykta', name: ['Lamp post', 'Lyktstolpe'], need: 4, cols: ['#c48a32', '#4a4a56', '#3d7a62'] },
  { id: 'brevlada', name: ['Mailbox', 'Brevlåda'], need: 6, cols: ['#b8402e', '#3e6aa8', '#3d7a4a'] },
  { id: 'slinga', name: ['String lights', 'Ljusslinga'], need: 9, cols: ['mix', '#ffd27a', '#8ad0ff'] },
  { id: 'rok', name: ['Chimney smoke', 'Rök ur skorstenen'], need: 12, cols: ['#c8c0b8', '#f2ece4', '#9a8e88'] },
  { id: 'flojel', name: ['Weathervane', 'Vindflöjel'], need: 16, cols: ['#c48a32', '#b0603a', '#4a4a56'] },
  { id: 'katt', name: ['Cat on the roof', 'Katt på taket'], need: 20, cols: ['#d9822b', '#2e2630', '#a0a0aa'] },
];

// ---------- lägena: dag, natt (bara lyktan lyser), skuggor (listan visar skuggor) och ord (listan visar bara namn) ----------
export const MODES = [
  { id: 'dag', name: ['Day', 'Dag'], about: ['Pictures in the list.', 'Bilder i listan.'], icon: 'star' },
  { id: 'natt', name: ['Night', 'Natt'], about: ['Only your lantern lights the room.', 'Bara din lykta lyser upp rummet.'], icon: 'lamp' },
  { id: 'skugga', name: ['Shadows', 'Skuggor'], about: ['Only shadows in the list. Tap one for its name.', 'Bara skuggor i listan. Tryck på en för namnet.'], icon: 'hint' },
  { id: 'ord', name: ['Words', 'Ord'], about: ['The list shows only names, in a new order.', 'Listan visar bara namn, i ny ordning.'], icon: 'book' },
  { id: 'gata', name: ['Riddles', 'Gåtor'], about: ['Riddles instead of pictures. Tap a ? for the next.', 'Gåtor i stället för bilder. Tryck på ett ? för nästa.'], icon: 'letter' },
];
// s4: gåtläget, en gåta per sak (julsakerna finns bara i Julvinden, som inte har gåtläget)
export const RIDDLE = {
  key: ["I open doors but never walk through them.", "Jag öppnar dörrar men går aldrig igenom dem."],
  watch: ["Hands but no arms, I live in a pocket.", "Visare men inga armar, jag bor i en ficka."],
  seal: ["Pressed in warm wax, I sign with an owl.", "Tryckt i varmt vax skriver jag med en uggla."],
  quill: ["I write, but a bird wore me first.", "Jag skriver, men en fågel bar mig först."],
  monocle: ["A window for just one eye.", "Ett fönster för bara ett öga."],
  teacup: ["I have one ear and hold hot drinks.", "Jag har ett öra och håller varm dryck."],
  candle: ["The longer I burn, the shorter I get.", "Ju längre jag brinner, desto kortare blir jag."],
  glasses: ["Two windows that sit on a nose.", "Två fönster som sitter på en näsa."],
  compass: ["My needle always points the same way.", "Min nål pekar alltid åt samma håll."],
  thimble: ["A tiny hat for a sewing finger.", "En liten hatt för ett syfinger."],
  scissors: ["Two blades that open and bite.", "Två blad som öppnar sig och biter."],
  spool: ["I hold a long thread, round and round.", "Jag håller en lång tråd, varv på varv."],
  coin: ["Heads or tails, round and golden.", "Krona eller klave, rund och gyllene."],
  ring: ["A circle of gold for one finger.", "En cirkel av guld för ett finger."],
  envelope: ["I keep a letter safe until it arrives.", "Jag skyddar ett brev tills det kommer fram."],
  bell: ["Shake me and I sing ding-a-ling.", "Skaka mig så sjunger jag pling."],
  cog: ["My teeth turn other wheels.", "Mina tänder vrider andra hjul."],
  wrench: ["Two arms that grab hot coal.", "Två armar som griper het kol."],
  bulb: ["Glass and wire that glows in the dark.", "Glas och tråd som lyser i mörkret."],
  harmonica: ["Blow in my holes and I play a tune.", "Blås i mina hål så spelar jag en låt."],
  soldier: ["I stand at attention, made of tin.", "Jag står i givakt, gjord av tenn."],
  marble: ["Made of glass, I roll in a game.", "Jag är av glas och rullar i leken."],
  die: ["Six faces, tossed to decide.", "Sex sidor, och jag kastas för att avgöra."],
  knight: ["On the board I jump like a horse.", "På brädet hoppar jag som en häst."],
  ladybug: ["Red with black dots, I fly.", "Röd med svarta prickar, jag flyger."],
  butterfly: ["I was a caterpillar once.", "Jag var en larv en gång."],
  shell: ["A snail's old house.", "En snigels gamla hus."],
  acorn: ["A small seed in a hat, from an oak.", "Ett litet frö med hatt, från en ek."],
  mushroom: ["Red cap, white dots – don't eat me!", "Röd hatt, vita prickar – ät mig inte!"],
  apple: ["Red and crunchy, I fell from a tree.", "Röd och krispig, jag föll från ett träd."],
  pear: ["Green and juicy, shaped like a drop.", "Grön och saftig, formad som en droppe."],
  egg: ["You must break me before you use me.", "Du måste knäcka mig innan du använder mig."],
  sock: ["Striped and warm, I often lose my twin.", "Randig och varm, jag tappar ofta min tvilling."],
  mitten: ["A warm house for fingers and a thumb.", "Ett varmt hus för fingrar och en tumme."],
  hat: ["Tall and black, I sit on a head.", "Hög och svart, jag sitter på ett huvud."],
  umbrella: ["I open up when it rains.", "Jag öppnar mig när det regnar."],
  potion: ["Dip a pen in me to write.", "Doppa en penna i mig för att skriva."],
  hourglass: ["Sand runs through my waist to count time.", "Sand rinner genom min midja och räknar tid."],
  brush: ["Dip my hair in paint.", "Doppa mitt hår i färg."],
  pencil: ["I write in grey and need sharpening.", "Jag skriver grått och måste vässas."],
  button: ["I have holes but keep a coat shut.", "Jag har hål men håller en rock stängd."],
  feather: ["Light as air, I fell from a bird.", "Lätt som luft, jag föll från en fågel."],
  anchor: ["I keep a ship from drifting away.", "Jag hindrar ett skepp från att driva bort."],
  medal: ["I hang on a ribbon, given for courage.", "Jag hänger i ett band och ges för mod."],
  fish: ["I swim, but I'm made of tin.", "Jag simmar, men jag är gjord av plåt."],
  locket: ["I open on a chain to show a face.", "Jag öppnas på en kedja och visar ett ansikte."],
  crown: ["A king wears me – this one is a toy.", "En kung bär mig – den här är en leksak."],
  teapot: ["I have a spout and pour hot tea.", "Jag har en pip och häller upp te."],
  lantern: ["I carry a light through the dark.", "Jag bär ett ljus genom mörkret."],
  boot: ["I walk through mud with laces tied.", "Jag går i lera med knutna snören."],
  frame: ["Little art that hangs on a nail.", "Liten konst som hänger på en spik."],
  bird: ["Blue wings, I sing in the morning.", "Blå vingar, jag sjunger på morgonen."],
};
export const modeIdx = (id) => MODES.findIndex((m) => m.id === id);

// ---------- rummen i Kvistgården ----------
// wall: [tapet, tapetmönster, panel], floor: [ljus, mörk], pat: tapetmönster, fav: föremål som gärna göms här,
// pieces: möblerna (js/room.js ritar dem), door: nycklar som krävs för dörren
export const ROOMS = [
  { id: 'farstu', name: ['The Hall', 'Farstun'], wall: ['#6f8a6e', '#5f7a5e', '#4d3829'], floor: ['#8a6a4f', '#6b4f3a'], pat: 'stripe',
    fav: ['umbrella', 'hat', 'boot', 'key', 'mitten', 'envelope', 'lantern', 'coin', 'bell', 'glasses', 'sock', 'watch'],
    pieces: [['window', 20, 22, 44, 56], ['portrait', 90, 18], ['coatrack', 150, 40], ['shelf', 82, 92, 56], ['bench', 12, 160, 76], ['stand', 186, 150], ['chest', 120, 178, 56, 26], ['rug', 30, 204, 150, 22]] },
  { id: 'bibliotek', name: ['The Library', 'Biblioteket'], wall: ['#7a3e3a', '#6a3431', '#4d3829'], floor: ['#7a5c44', '#5c4332'], pat: 'damask',
    fav: ['quill', 'seal', 'glasses', 'monocle', 'envelope', 'candle', 'potion', 'compass', 'feather', 'pencil', 'hourglass', 'watch'],
    pieces: [['bookcase', 8, 14, 84, 150, 4], ['bookcase', 124, 14, 84, 150, 4], ['lamp', 104, 70], ['table', 70, 178, 80], ['globe', 26, 182], ['rug', 20, 208, 176, 20]] },
  { id: 'kok', name: ['The Kitchen', 'Köket'], wall: ['#d8c9a0', '#c8b890', '#5f7a5e'], floor: ['#9a7a5a', '#7a5c44'], pat: 'tile',
    fav: ['teacup', 'teapot', 'egg', 'apple', 'pear', 'mushroom', 'candle', 'spool', 'button', 'fish', 'acorn', 'bell'],
    pieces: [['window', 84, 20, 48, 50], ['stove', 10, 110], ['shelf', 140, 40, 68], ['shelf', 140, 80, 68], ['cupboard', 150, 120, 58, 56], ['table', 66, 172, 80], ['shelf', 20, 50, 52], ['rug', 40, 210, 140, 18]] },
  { id: 'verkstad', name: ['The Workshop', 'Verkstaden'], wall: ['#5c5a52', '#4f4d46', '#3d2b25'], floor: ['#6b5a48', '#524435'], pat: 'plank',
    fav: ['cog', 'wrench', 'bulb', 'compass', 'scissors', 'coin', 'medal', 'anchor', 'pencil', 'hourglass', 'fish', 'key'],
    pieces: [['pegboard', 14, 22, 112, 60], ['window', 150, 22, 44, 46], ['workbench', 8, 120, 130], ['shelf', 148, 92, 60], ['shelf', 148, 128, 60], ['crate', 154, 170, 48, 30], ['crate', 20, 194, 40, 22]] },
  { id: 'vaxthus', name: ['The Glasshouse', 'Växthuset'], wall: ['#9ccbc0', '#86b8ac', '#55722f'], floor: ['#7a6a52', '#5e5040'], pat: 'glass',
    fav: ['butterfly', 'ladybug', 'shell', 'acorn', 'mushroom', 'pear', 'apple', 'bird', 'feather', 'egg', 'brush', 'umbrella'],
    pieces: [['plants', 0, 0], ['shelf', 10, 70, 90], ['shelf', 116, 60, 90], ['shelf', 10, 120, 90], ['shelf', 116, 110, 90], ['table', 70, 168, 76], ['pots', 10, 196], ['cage', 170, 150]] },
  { id: 'musik', name: ['The Music Room', 'Musikrummet'], wall: ['#4a5a7a', '#3e4d6a', '#4d3829'], floor: ['#8a6a4f', '#6b4f3a'], pat: 'damask',
    fav: ['harmonica', 'bell', 'glasses', 'candle', 'quill', 'teacup', 'ring', 'locket', 'medal', 'feather', 'envelope', 'monocle'],
    pieces: [['window', 152, 20, 46, 58], ['frame', 20, 24, 40, 30], ['piano', 12, 104], ['gramophone', 150, 120], ['shelf', 72, 60, 64], ['stool', 40, 182], ['rug', 100, 204, 110, 22]] },
  { id: 'sovrum', name: ['The Bedroom', 'Sovrummet'], wall: ['#b88a9a', '#a87a8a', '#4d3829'], floor: ['#8a6a4f', '#6b4f3a'], pat: 'flower',
    fav: ['locket', 'ring', 'sock', 'mitten', 'glasses', 'candle', 'button', 'thimble', 'envelope', 'frame', 'crown', 'watch'],
    pieces: [['window', 86, 18, 44, 54], ['bed', 8, 120], ['wardrobe', 150, 40, 56, 140], ['dresser', 90, 130, 52, 46], ['shelf', 14, 60, 60], ['rug', 30, 206, 120, 20]] },
  { id: 'observatorium', name: ['The Observatory', 'Observatoriet'], wall: ['#2e3a5a', '#26304c', '#3d2b25'], floor: ['#5c4a3a', '#46382c'], pat: 'stars',
    fav: ['compass', 'monocle', 'hourglass', 'quill', 'medal', 'coin', 'pencil', 'watch', 'bulb', 'anchor', 'envelope', 'cog'],
    pieces: [['roundwin', 120, 14], ['telescope', 130, 100], ['charts', 14, 22, 70, 46], ['desk', 10, 128, 90, 50], ['shelf', 14, 90, 80], ['globe', 186, 178], ['rug', 40, 208, 130, 20]] },
  { id: 'syrum', name: ['The Sewing Room', 'Syrummet'], wall: ['#c8a06a', '#b8905a', '#4d3829'], floor: ['#8a6a4f', '#6b4f3a'], pat: 'stripe',
    fav: ['thimble', 'scissors', 'spool', 'button', 'sock', 'mitten', 'glasses', 'ring', 'brush', 'pencil', 'hat', 'feather'],
    pieces: [['window', 20, 20, 44, 52], ['fabric', 80, 18, 120, 70], ['sewing', 12, 120], ['mannequin', 170, 106], ['shelf', 90, 100, 70], ['basket', 110, 186], ['rug', 20, 210, 120, 18]] },
  { id: 'leksak', name: ['The Toy Room', 'Leksaksrummet'], wall: ['#e0c070', '#d0b060', '#5f7a5e'], floor: ['#9a7a5a', '#7a5c44'], pat: 'dots',
    fav: ['soldier', 'marble', 'die', 'knight', 'crown', 'fish', 'bell', 'ladybug', 'butterfly', 'medal', 'button', 'bird'],
    pieces: [['window', 150, 20, 46, 52], ['toyshelf', 10, 20, 110, 140, 4], ['horse', 140, 140], ['blocks', 70, 196], ['chest', 160, 186, 46, 24], ['rug', 10, 206, 196, 22]] },
  { id: 'klockloft', name: ['The Clock Loft', 'Klockloftet'], wall: ['#6a5040', '#5a4436', '#3d2b25'], floor: ['#5c4a3a', '#46382c'], pat: 'plank',
    fav: ['watch', 'cog', 'hourglass', 'bell', 'key', 'compass', 'coin', 'wrench', 'bulb', 'medal', 'lantern', 'anchor'],
    pieces: [['bigclock', 108, 8], ['gears', 0, 0], ['shelf', 10, 110, 70], ['shelf', 140, 110, 70], ['grandclock', 16, 130], ['workbench', 96, 150, 110], ['crate', 30, 200, 40, 20]] },
  { id: 'vind', name: ['The Attic', 'Vinden'], wall: ['#7a6450', '#6a5444', '#3d2b25'], floor: ['#6b5440', '#524030'], pat: 'plank',
    fav: ['locket', 'envelope', 'crown', 'frame', 'lantern', 'teapot', 'soldier', 'key', 'umbrella', 'hat', 'medal', 'bird'],
    pieces: [['roof', 0, 0], ['roundwin', 86, 30], ['boxes', 8, 100], ['trunk', 120, 160, 70, 40], ['cage', 30, 60], ['shelf', 140, 98, 66], ['mirror', 176, 120], ['rug', 30, 210, 150, 18]] },
];
// ---------- Julvinden (s5): säsongsrummet 18 dec–6 jan, nås från en knapp i huset. Inte ett av husets tolv rum ----------
export const JUL = 12;
export const SEASON = { id: 'jul', name: ['The Yule Attic', 'Julvinden'], wall: ['#3d5a3a', '#355033', '#5e2a26'], floor: ['#8a6a4f', '#6b4f3a'], pat: 'damask',
  fav: ['ornament', 'gingerbread', 'candycane', 'present', 'tomte', 'xstar', 'pinecone', 'stocking', 'candle', 'bell', 'mitten', 'teacup'],
  pieces: [['garland', 0, 6], ['snowwin', 88, 24, 42, 48], ['hearth', 10, 100, 66], ['xtree', 150, 26], ['shelf', 84, 106, 52], ['table', 70, 178, 72], ['giftpile', 152, 190], ['rug', 22, 210, 172, 18]] };
export const roomAt = (i) => (i === JUL ? SEASON : ROOMS[i]);
export function julOpen(d = new Date()) {
  try { const q = new URLSearchParams(location.search).get('jul'); if (q === '0') return false; if (q !== null) return true; } catch { /* ok */ }   // ?jul=0 för App Store-bilderna
  const m = d.getMonth() + 1, day = d.getDate();
  return (m === 12 && day >= 18) || (m === 1 && day <= 6);
}
// nycklar som krävs för att låsa upp rum i. Balansrundan 23 dec: de två första dörrarna kostar som förut, sedan växer priset.
// Den som började före 1.4 behåller de gamla priserna (gammalt = true, se state.js doorCost)
const DORRAR = [0, 3, 4, 8, 16, 24, 32, 40, 48, 54, 60, 66];
export const DOOR = (i, gammalt = false) => (i <= 0 ? 0 : gammalt ? 2 + i : DORRAR[i]);
// ---------- tapeterna: nycklarnas andra användning. Fem tapeter och fem golv till varje rum. Bara färg och mönster byts, så sakerna göms på samma
// platser. Dagens rum har alltid det gamla, så att det är lika för alla ----------
export const TAPETER = {
  ros: { name: ['Rose Garden', 'Rosengård'], wall: ['#c48a8a', '#ad7070', '#5e3a38'], pat: 'flower' },
  skog: { name: ['Forest Green', 'Skogsgrön'], wall: ['#4f6a4a', '#415a3d', '#3d2b25'], pat: 'damask' },
  hav: { name: ['Sea Stripes', 'Havsrand'], wall: ['#6f9aa8', '#5c8796', '#3f4a52'], pat: 'stripe' },
  sol: { name: ['Sunny Dots', 'Solprick'], wall: ['#e0c070', '#c8a550', '#7a5c44'], pat: 'dots' },
  plommon: { name: ['Plum Damask', 'Plommondamast'], wall: ['#6a4c6c', '#593e5b', '#3d2b25'], pat: 'damask' },
  mint: { name: ['Mint Tiles', 'Mintkakel'], wall: ['#a8ccb4', '#92b9a0', '#4f7a6a'], pat: 'tile' },
  natt: { name: ['Starry Night', 'Stjärnnatt'], wall: ['#2e3a5a', '#26304c', '#3d2b25'], pat: 'stars' },
  terra: { name: ['Terracotta', 'Terrakotta'], wall: ['#b8704e', '#a5603f', '#4d3829'], pat: 'stripe' },
  gradde: { name: ['Cream Blossom', 'Gräddblom'], wall: ['#e0d0b0', '#c4a27e', '#6b4f3a'], pat: 'flower' },
  // golven (samma lista, floor i stället för wall)
  ek: { name: ['Honey Oak', 'Honungsek'], floor: ['#b08a58', '#8a6840'] },
  valnot: { name: ['Walnut', 'Valnöt'], floor: ['#5e4434', '#453025'] },
  korsbar: { name: ['Cherrywood', 'Körsbärsträ'], floor: ['#8e5240', '#6c3b2e'] },
  ask: { name: ['Grey Ash', 'Grå ask'], floor: ['#8c867c', '#6c675f'] },
  bla: { name: ['Painted Blue', 'Målat blått'], floor: ['#56707e', '#415762'] },
};
// per rum: fem tapeter (k 0–4) och fem golv (k från GOLV0)
export const GOLV0 = 5;
export const RUMSTAPET = [
  ['ros', 'hav', 'sol', 'plommon', 'mint', 'ek', 'valnot', 'korsbar', 'ask', 'bla'],
  ['hav', 'sol', 'mint', 'natt', 'gradde', 'valnot', 'korsbar', 'ask', 'bla', 'ek'],
  ['plommon', 'mint', 'natt', 'terra', 'ros', 'korsbar', 'ask', 'bla', 'ek', 'valnot'],
  ['natt', 'terra', 'gradde', 'ros', 'skog', 'ask', 'bla', 'ek', 'valnot', 'korsbar'],
  ['gradde', 'ros', 'skog', 'sol', 'plommon', 'bla', 'ek', 'valnot', 'korsbar', 'ask'],
  ['skog', 'hav', 'sol', 'plommon', 'mint', 'ek', 'valnot', 'korsbar', 'ask', 'bla'],
  ['sol', 'plommon', 'mint', 'natt', 'terra', 'valnot', 'korsbar', 'ask', 'bla', 'ek'],
  ['mint', 'terra', 'gradde', 'ros', 'skog', 'korsbar', 'ask', 'bla', 'ek', 'valnot'],
  ['gradde', 'ros', 'skog', 'hav', 'plommon', 'ask', 'bla', 'ek', 'valnot', 'korsbar'],
  ['ros', 'skog', 'hav', 'plommon', 'mint', 'bla', 'ek', 'valnot', 'korsbar', 'ask'],
  ['hav', 'sol', 'plommon', 'mint', 'natt', 'ek', 'valnot', 'korsbar', 'ask', 'bla'],
  ['plommon', 'mint', 'natt', 'terra', 'gradde', 'valnot', 'korsbar', 'ask', 'bla', 'ek'],
];
export const TAPET_PRIS = (i, k) => 5 + (i >> 1) + (k % GOLV0);
export const TIME = (i, mode) => (i === JUL ? 165 : 0) || Math.round((i === 0 && mode === 'dag' ? 180 : ({ dag: 150, natt: 150, skugga: 140, ord: 140, gata: 165 })[mode] || 150) - Math.min(i, 11) * 3);
export const RW = 216, RH = 232, FLOOR_Y = 172;                   // rummets storlek i pixlar och var golvet börjar

// ---------- gammelfaster Ottilias brev: ett per rum, öppnas första gången rummet klaras i dagsläget ----------
// s3: Ottilias gåta. Varje brev gömmer saken hon nämner i det; alla tolv öppnar vindsluckan och det trettonde brevet
export const CLUES = ['umbrella', 'candle', 'teapot', 'cog', 'butterfly', 'harmonica', 'locket', 'quill', 'thimble', 'soldier', 'watch', 'key'];
export const LUCKA = {
  name: ['The Hatch', 'Vindsluckan'],
  text: ['You read them all – I knew you would. Did you notice? In every letter I hid one of my things: umbrella, candle, teapot, cog, butterfly, harmonica, locket, quill, thimble, soldier, watch and key. Together they are me. The hatch was never locked, my dear. It only waited for someone who reads to the end. Love, Aunt Ottilia.',
    'Du läste alla – jag visste att du skulle göra det. Märkte du? I varje brev gömde jag en av mina saker: paraplyet, ljuset, tekannan, kugghjulet, fjärilen, munspelet, medaljongen, pennan, fingerborgen, soldaten, fickuret och nyckeln. Tillsammans är de jag. Luckan var aldrig låst, min kära. Den väntade bara på någon som läser till slutet. Din faster Ottilia.'],
};
export const LUCKA_PRIS = { hints: 5, keys: 5 };
export const LETTERS = [
  ['My dear, if you are reading this, the old house is yours. Everyone said I kept too much. I say I kept the right things – you only have to look closely. Start in the hall. Your umbrella is where mine always was.',
    'Min kära, läser du det här är det gamla huset ditt. Alla sa att jag sparade för mycket. Jag säger att jag sparade rätt saker – man måste bara titta noga. Börja i farstun. Ditt paraply står där mitt alltid stod.'],
  ['I learned to read in this library, under the table with a candle I was not allowed to have. Every book here has a note in the margin. Some are mine. Some are your great-grandfather\'s. One is about you.',
    'Jag lärde mig läsa i det här biblioteket, under bordet med ett ljus jag inte fick ha. Varje bok här har en anteckning i marginalen. Några är mina. Några är din farfarsfars. En handlar om dig.'],
  ['The kitchen was where every invention began. Steam, sugar and a little patience. My first machine poured tea by itself – it poured it mostly on the floor. Keep the teapot. It survived everything.',
    'Köket var där varje uppfinning började. Ånga, socker och lite tålamod. Min första maskin hällde upp te själv – mest på golvet. Behåll tekannan. Den överlevde allt.'],
  ['My workshop! Mind the cogs, they bite. Here I built the clock that runs backwards and the lamp that turns on when you whistle. Neither was useful. Both made people smile, and that is a kind of use.',
    'Min verkstad! Akta kugghjulen, de biter. Här byggde jag klockan som går baklänges och lampan som tänds när man visslar. Ingen av dem var nyttig. Båda fick folk att le, och det är också en sorts nytta.'],
  ['The glasshouse is warm even in January. I grew pears here that tasted of summer, and once a butterfly lived here all winter. I named her Agnes. If you see a butterfly, say hello from me.',
    'Växthuset är varmt även i januari. Jag odlade päron här som smakade sommar, och en gång bodde en fjäril här hela vintern. Jag döpte henne till Agnes. Ser du en fjäril, hälsa från mig.'],
  ['I never learned to play the piano properly. I played it anyway, loudly, every Sunday. Your mother danced in this room when she was small. The harmonica is hers. She will want it back, I think.',
    'Jag lärde mig aldrig spela piano ordentligt. Jag spelade ändå, högt, varje söndag. Din mamma dansade i det här rummet när hon var liten. Munspelet är hennes. Hon vill nog ha tillbaka det.'],
  ['This was my room for sixty years. The bed creaks on the left side, so sleep on the right. In the top drawer is a locket with two faces in it. One of them is me, before I had wrinkles. Guess the other.',
    'Det här var mitt rum i sextio år. Sängen knarrar på vänster sida, så sov på höger. I översta lådan ligger en medaljong med två ansikten. Det ena är jag, innan jag fick rynkor. Gissa det andra.'],
  ['On clear nights I watched the stars from up here and wrote down everything I could not explain. The list got very long. I am leaving it to you. Add to it. That is how we keep the sky interesting.',
    'Klara nätter tittade jag på stjärnorna härifrån och skrev upp allt jag inte kunde förklara. Listan blev väldigt lång. Jag lämnar den till dig. Fyll på den. Så håller vi himlen intressant.'],
  ['I sewed every curtain in this house, and most of the costumes for the village play. The thimble was my mother\'s. Lose anything you like in this house, but please, never lose the thimble.',
    'Jag sydde varje gardin i det här huset och de flesta kläderna till byns teater. Fingerborgen var min mammas. Tappa bort vad du vill i det här huset, men snälla, tappa aldrig bort fingerborgen.'],
  ['Every toy in this room was broken once and mended by me. The tin soldier has a new leg. The horse has a new tail, made of my old hair. Toys deserve a second chance. So do people.',
    'Varje leksak i det här rummet har varit trasig och lagats av mig. Tennsoldaten har ett nytt ben. Hästen har en ny svans, gjord av mitt gamla hår. Leksaker förtjänar en andra chans. Det gör människor också.'],
  ['The big clock has not stopped once in forty years. I wind it every Sunday. Now you will have to. It is heavy work, but you will find it gives you time to think. Time is the one thing I could never invent.',
    'Den stora klockan har inte stannat en enda gång på fyrtio år. Jag drar upp den varje söndag. Nu får du göra det. Det är tungt, men du kommer att märka att det ger tid att tänka. Tid var det enda jag aldrig kunde uppfinna.'],
  ['You found the attic. Of course you did – you always noticed the small things, even as a child. That is why the house is yours. Everything here is a memory waiting for someone to find it. Thank you for finding mine. Love, Aunt Ottilia.',
    'Du hittade vinden. Klart du gjorde – du såg alltid de små sakerna, redan som barn. Därför är huset ditt. Allt här är ett minne som väntar på att någon ska hitta det. Tack för att du hittade mina. Kram, faster Ottilia.'],
];

// ---------- dagens gåva: sju kort, ett per dag man kommer. k = nycklar, h = ledtrådar ----------
export const GIFTS = [{ k: 1 }, { h: 1 }, { k: 2 }, { h: 2 }, { box: 1 }, { k: 3 }, { k: 5, h: 3 }];

// smeknamn till kompislistan (ingen textinmatning)
export const NICK_A = ['Dusty', 'Curious', 'Lucky', 'Quiet', 'Sunny', 'Brassy', 'Tiny', 'Misty', 'Merry', 'Sharp', 'Cozy', 'Jolly', 'Wise', 'Nimble', 'Mossy', 'Keen'];
export const NICK_B = ['Seeker', 'Finder', 'Owl', 'Lantern', 'Key', 'Spool', 'Quill', 'Mouse', 'Cog', 'Teacup', 'Sparrow', 'Thimble', 'Attic', 'Candle', 'Locket', 'Compass'];

// «Fler spel från 8bitcat» (ikonerna i img/more/<id>.jpg). Appen själv visas aldrig.
export const MORE = [
  { id: '6818844405', sv: 'Pixelcity: Familj & husdjur', en: 'Pixelcity: Life Sim' },
  { id: '6844266864', sv: 'Add & Conquer', en: 'Add & Conquer' },
  { id: '6845627013', sv: 'Kurvkungen', en: 'Kurvkungen' },
  { id: '6845551031', sv: 'Survive the Sea', en: 'Survive the Sea' },
  { id: '6843474604', sv: 'Moon Dust Inc', en: 'Moon Dust Inc' },
  { id: '6843512242', sv: 'Last Fire: Survive the Night', en: 'Last Fire: Survive the Night' },
  { id: '6839119728', sv: 'Mobilfabriken: Tycoon', en: 'Smartphone Empire: Tycoon' },
  { id: '6840295031', sv: 'Imperium: Lagar & Nationer', en: 'Imperium: Laws & Nations' },
  { id: '6843678986', sv: '2011 Jupiter Incident Lite', en: '2011 Jupiter Incident Lite' },
  { id: '6841989640', sv: 'Momiji: Lär dig japanska', en: 'Momiji: Learn Japanese' },
  { id: '6840662887', sv: 'Strength Stretching', en: 'Strength Stretching' },
  { id: '6821125548', sv: 'Pixelskolan: Matte & läxor', bara: 'sv' },
  { id: '6842198520', sv: 'Elprisprognos: Elpris idag', bara: 'sv' },
];
