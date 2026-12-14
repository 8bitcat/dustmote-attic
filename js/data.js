// Kitebell Tower – världarna, drakdelarna, invånarna, gåvorna, uppdragen och «Fler spel».
// All text är par [engelska, svenska].

// Var tionde våning är en ny värld (våning 1–9, 10–19, 20–29, 30–39), sedan börjar varvet om med starkare vind.
export const WORLDS = [
  { id: 'ivy', name: ['Ivy Halls', 'Murgrönssalarna'], sky: ['#f6b98a', '#f2d3a8', '#f4ecd6'], wall: '#6b7fa3', about: ['Sleepy stone halls wrapped in ivy. The sun is just rising.', 'Sömniga stensalar inlindade i murgröna. Solen har precis gått upp.'] },
  { id: 'cloud', name: ['Cloud Garden', 'Molnträdgården'], sky: ['#9fc4e8', '#cfe2f2', '#f4ecd6'], wall: '#8494b3', about: ['Flower pots on the window sills and warm updrafts between the clouds.', 'Blomkrukor i fönstren och varma uppvindar mellan molnen.'] },
  { id: 'clock', name: ['The Clockwork', 'Urverket'], sky: ['#c98a5a', '#e8b878', '#f2d3a8'], wall: '#7a6a5a', about: ['Brass cogs that never stopped turning, even when the wind slept.', 'Kugghjul i mässing som aldrig slutade snurra, inte ens när vinden sov.'] },
  { id: 'storm', name: ['Storm Roof', 'Stormtaket'], sky: ['#3a3f5e', '#5a6284', '#8494b3'], wall: '#4f5d80', about: ['Slate tiles, lightning and the crows\' own nests. Hold on to your kite!', 'Skifferplattor, blixtar och kråkornas egna bon. Håll i draken!'] },
];
export const FLOOR_H = 480;        // en våning i pixlar (8 px = 1 meter, alltså 60 m per våning)
export const PX_PER_M = 8;
export const worldOf = (floor1) => WORLDS[Math.floor(floor1 / 10) % WORLDS.length];
export const worldIdx = (floor1) => Math.floor(floor1 / 10) % WORLDS.length;
export const lapOf = (floor1) => Math.floor(floor1 / 40);

// invånarna som vaknar när klockan ringer (en per värld) och deras hälsningar
export const FOLK = {
  ivy: { name: 'Pim', who: ['the bell mouse', 'klockmusen'], spr: 'pim' },
  cloud: { name: 'Nimbus', who: ['the cloud sheep', 'molnfåret'], spr: 'nimbus' },
  clock: { name: 'Kuggis', who: ['the clock beetle', 'urverksbaggen'], spr: 'kuggis' },
  storm: { name: 'Tova', who: ['the storm owl', 'stormugglan'], spr: 'tova' },
};
export const HELLO = [
  ['Thank you, Wren!', 'Tack, Wren!'], ['The bell! I heard the bell!', 'Klockan! Jag hörde klockan!'], ['Our floor is awake again!', 'Vår våning är vaken igen!'],
  ['The wind is back!', 'Vinden är tillbaka!'], ['Look at the colours!', 'Titta på färgerna!'], ['A hundred years of quiet …', 'Hundra år av tystnad …'],
  ['Mind the crows up there.', 'Akta kråkorna där uppe.'], ['What a kite!', 'Vilken drake!'],
];

// drakdelarna i ateljén: kostnad i fjädrar per nivå
export const PARTS = [
  { id: 'glid', icon: 'kite', name: ['Longer wings', 'Längre vingar'], about: ['The kite glides longer before it tires.', 'Draken glider längre innan den tröttnar.'], cost: [60, 150, 300, 500, 800] },
  { id: 'dubbel', icon: 'wind', name: ['Double jump', 'Dubbelhopp'], about: ['Tap again in the air for a second jump.', 'Tryck igen i luften för ett andra hopp.'], cost: [400] },
  { id: 'magnet', icon: 'feather', name: ['Wind magnet', 'Vindmagnet'], about: ['A little breeze pulls feathers to you.', 'En liten bris drar fjädrarna till dig.'], cost: [200, 450, 900] },
];
// drakens utseende (svansen och duken). lapp = start, sol = sviten dag 7, regnbage = Silkesdraken
export const LOOKS = {
  lapp: { name: ['Patched kite', 'Lappad drake'], short: ['Patched', 'Lappad'], a: '#d9483b', b: '#f4ecd6', tail: ['#d9483b', '#f4ecd6'] },
  sol: { name: ['Sunrise kite', 'Soluppgångsdraken'], short: ['Sunrise', 'Solgång'], a: '#f2b134', b: '#f28c7a', tail: ['#f2b134', '#f28c7a', '#f4ecd6'] },
  regnbage: { name: ['Silk kite', 'Silkesdraken'], short: ['Silk', 'Silke'], a: '#8f6bd6', b: '#f4ecd6', tail: ['#d9483b', '#f2b134', '#6fae4f', '#5b8fd6', '#8f6bd6'] },
};

// dagens gåva: sju kort, ett per dag man kommer. Dag 7 = en drakdel (gratis nivå) och första gången solskinnsdraken
export const GIFTS = [{ f: 30 }, { f: 40 }, { f: 50 }, { f: 60 }, { box: 1 }, { f: 80 }, { part: 1, f: 100 }];

// invånarnas små uppdrag (tre om dagen, fröet är datumet)
export const QUESTS = [
  { id: 'klockor', n: 3, f: 40, t: ['Ring {0} bells', 'Ring i {0} klockor'] },
  { id: 'klockor2', n: 5, f: 70, t: ['Ring {0} bells', 'Ring i {0} klockor'], key: 'klockor' },
  { id: 'fjadrar', n: 60, f: 40, t: ['Collect {0} feathers', 'Samla {0} fjädrar'] },
  { id: 'fjadrar2', n: 120, f: 70, t: ['Collect {0} feathers', 'Samla {0} fjädrar'], key: 'fjadrar' },
  { id: 'glid', n: 20, f: 50, t: ['Glide for {0} seconds', 'Glid i {0} sekunder'] },
  { id: 'vind', n: 4, f: 40, t: ['Ride {0} updrafts', 'Åk med {0} uppvindar'] },
  { id: 'dagens', n: 1, f: 50, t: ["Climb today's tower", 'Klättra i dagens torn'] },
  { id: 'hojd', n: 300, f: 60, t: ["Reach {0} m in today's tower", 'Nå {0} m i dagens torn'] },
];

// smeknamn till kompislistan (ingen textinmatning)
export const NICK_A = ['Windy', 'Brave', 'Lucky', 'Swift', 'Sunny', 'Brassy', 'Tiny', 'Misty', 'Merry', 'Quiet', 'Bouncy', 'Cozy', 'Jolly', 'Wise', 'Breezy', 'Mossy'];
export const NICK_B = ['Wren', 'Kite', 'Bell', 'Feather', 'Gust', 'Ringer', 'Climber', 'Owl', 'Mouse', 'Cog', 'Cloud', 'Sparrow', 'Ribbon', 'Tower', 'Lantern', 'Swallow'];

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
