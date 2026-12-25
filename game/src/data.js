/* Aurelion Wilds — world data: 9 regions, 21 landmarks, 6 wyrm bosses,
   24 relics, 18 quests, 12 wardens, 12 bandit camps, 6 merchant
   caravans, 10 fishing spots, 9 wildlife herds. One job: name the world. */

export const WORLD = { w: 6400, h: 4800 };

export const REGIONS = [
  { id: 'frostmere', name: 'Frostmere Peaks',   x: 0,    y: 0,    w: 2133, h: 1600, ground: '#dfe9f2', ground2: '#b9cfe2', accent: '#7fb2d9', tree: '#2e5d6b', weather: 'snow',  foe: 'frostwolf' },
  { id: 'verdant',   name: 'Verdant Hollow',    x: 2133, y: 0,    w: 2134, h: 1600, ground: '#5d9c52', ground2: '#3f7a3c', accent: '#a8e063', tree: '#1f5c2e', weather: 'rain',  foe: 'thornsprite' },
  { id: 'cinder',    name: 'Cinder Wastes',     x: 4267, y: 0,    w: 2133, h: 1600, ground: '#4a2c2c', ground2: '#2e1a1c', accent: '#ff7a3c', tree: '#1c1214', weather: 'ember', foe: 'cinderimp' },
  { id: 'reedmere',  name: 'Reedmere Coast',    x: 0,    y: 1600, w: 2133, h: 1600, ground: '#7fc4a8', ground2: '#4f9a86', accent: '#ffe9a3', tree: '#256b52', weather: 'rain',  foe: 'marshserpent' },
  { id: 'heartland', name: 'Aurelion Heartland',x: 2133, y: 1600, w: 2134, h: 1600, ground: '#8fbf5a', ground2: '#6da344', accent: '#ffd76a', tree: '#2f6b2a', weather: 'petal', foe: 'briarwolf' },
  { id: 'sunscar',   name: 'Sunscar Dunes',     x: 4267, y: 1600, w: 2133, h: 1600, ground: '#e8c476', ground2: '#d1a24f', accent: '#fff3c4', tree: '#8a6a2f', weather: 'sand',  foe: 'dunescarab' },
  { id: 'murkfen',   name: 'Murkfen Hollow',    x: 0,    y: 3200, w: 2133, h: 1600, ground: '#4d5d4a', ground2: '#33402f', accent: '#b6ff9e', tree: '#22331f', weather: 'rain',  foe: 'fenwraith' },
  { id: 'rosewood',  name: 'Rosewood Vale',     x: 2133, y: 3200, w: 2134, h: 1600, ground: '#7fae56', ground2: '#5d8a42', accent: '#ffb7d5', tree: '#7a3a5c', weather: 'petal', foe: 'briarwolf' },
  { id: 'obsidian',  name: 'Obsidian Shore',    x: 4267, y: 3200, w: 2133, h: 1600, ground: '#3c3f52', ground2: '#262839', accent: '#9be7ff', tree: '#171a2b', weather: 'ember', foe: 'tidewraith' },
];

export const LANDMARKS = [
  { name: 'Beacon of First Light', kind: 'beacon',   x: 3300, y: 2050, region: 'heartland' },
  { name: 'Warden Village',        kind: 'village',  x: 2850, y: 2500, region: 'heartland' },
  { name: 'Old Windmill',          kind: 'windmill', x: 3750, y: 2750, region: 'heartland' },
  { name: 'Frostmere Beacon',      kind: 'beacon',   x: 1050, y: 700,  region: 'frostmere' },
  { name: 'Icefall Shrine',        kind: 'shrine',   x: 1650, y: 1250, region: 'frostmere' },
  { name: 'Verdant Beacon',        kind: 'beacon',   x: 3200, y: 750,  region: 'verdant' },
  { name: 'Eldertree',             kind: 'eldertree',x: 2600, y: 1150, region: 'verdant' },
  { name: 'Cinder Beacon',         kind: 'beacon',   x: 5350, y: 800,  region: 'cinder' },
  { name: 'Forge of Ash',          kind: 'forge',    x: 4700, y: 1250, region: 'cinder' },
  { name: 'Reedmere Beacon',       kind: 'beacon',   x: 1000, y: 2350, region: 'reedmere' },
  { name: 'Sunken Bell Tower',     kind: 'tower',    x: 1600, y: 2850, region: 'reedmere' },
  { name: 'Sunscar Beacon',        kind: 'beacon',   x: 5350, y: 2400, region: 'sunscar' },
  { name: 'Oasis of Nine Palms',   kind: 'oasis',    x: 4700, y: 2900, region: 'sunscar' },
  { name: 'Murkfen Shrine',        kind: 'shrine',   x: 1050, y: 3950, region: 'murkfen' },
  { name: 'Witchlight Cottage',    kind: 'cottage',  x: 1650, y: 4450, region: 'murkfen' },
  { name: 'Rosewood Beacon',       kind: 'beacon',   x: 3200, y: 3950, region: 'rosewood' },
  { name: 'Festival Green',        kind: 'village',  x: 2650, y: 4450, region: 'rosewood' },
  { name: 'Obsidian Gate',         kind: 'gate',     x: 5350, y: 4000, region: 'obsidian' },
  { name: 'Sunken Colossus',       kind: 'colossus', x: 1500, y: 2540, region: 'reedmere' },
  { name: 'Ember Colossus',        kind: 'colossus', x: 5880, y: 1180, region: 'cinder' },
  { name: 'Sky-Spire of Frostmere',kind: 'spire',    x: 640,  y: 460,  region: 'frostmere' },
];

/* 12 bandit camps: tents, a campfire, a banner and 3 bandits each.
   Clear a camp to loot its chest; the atlas and counters track them. */
export const CAMPS = [
  { name: 'Bramble Camp',    x: 3780, y: 2380 }, { name: 'Thornwatch Camp', x: 3750, y: 1050 },
  { name: 'Whitefang Camp',  x: 1500, y: 480 },  { name: 'Ashpit Camp',     x: 5050, y: 1050 },
  { name: 'Reedknife Camp',  x: 650,  y: 2750 }, { name: 'Duneshade Camp',  x: 5650, y: 2750 },
  { name: 'Fenlight Camp',   x: 650,  y: 3750 }, { name: 'Rosebriar Camp',  x: 3650, y: 4350 },
  { name: 'Nightglass Camp', x: 5850, y: 4450 }, { name: 'Riverbend Camp',  x: 2350, y: 2250 },
  { name: 'Hollowroot Camp', x: 2750, y: 520 },  { name: 'Sunscar Camp',    x: 4900, y: 2050 },
];

/* 6 merchant caravans that actually travel the roads (road = index into
   ROADS in render-world.js, t = 0..1 along it). Talk to one to trade. */
export const CARAVANS = [
  { name: 'Mira the Chandler', road: 0, t: 0.18, dir: 1,  hue: 18 },
  { name: 'Old Fenwick',       road: 1, t: 0.55, dir: -1, hue: 140 },
  { name: 'Sister Alba',       road: 2, t: 0.3,  dir: 1,  hue: 265 },
  { name: 'Pell the Saltman',  road: 6, t: 0.62, dir: -1, hue: 200 },
  { name: 'Widow Sorrel',      road: 4, t: 0.45, dir: 1,  hue: 330 },
  { name: 'Tomas Reed',        road: 8, t: 0.25, dir: 1,  hue: 45 },
];

/* 10 fishing spots: docks and banks where E starts the timing cast. */
export const FISHING_SPOTS = [
  { name: 'Heartland Bank',   x: 2980, y: 2320 }, { name: 'Reedmere Dock',    x: 1180, y: 2420 },
  { name: 'Icefall Hole',     x: 700,  y: 1020 }, { name: 'Oasis Shore',      x: 4550, y: 2820 },
  { name: 'Rosewood Pier',    x: 3550, y: 4180 }, { name: 'Obsidian Deep',    x: 5300, y: 4280 },
  { name: 'Verdant Ford',     x: 2820, y: 760 },  { name: 'Murkfen Pool',     x: 1300, y: 3650 },
  { name: 'Lava Pool',        x: 4950, y: 620 },  { name: 'Coast Rocks',      x: 420,  y: 2050 },
];
export const FISH = [
  { name: 'Dawn Trout', heal: 26, xp: 14 }, { name: 'Silver Perch', heal: 20, xp: 10 },
  { name: 'Golden Koi', heal: 45, xp: 34 },  { name: 'Ember Eel', heal: 32, xp: 22 },
  { name: 'Mooncatfish', heal: 38, xp: 26 }, { name: 'Reed Pike', heal: 24, xp: 12 },
];

/* 9 wildlife herds, one per region: stags, oryx, ash-goats that graze
   and scatter when you charge through them. */
export const HERDS = [
  { kind: 'Stag',     x: 2620, y: 2280 }, { kind: 'Stag',     x: 2950, y: 900 },
  { kind: 'Snow Stag',x: 800,  y: 1350 }, { kind: 'Ash-Goat', x: 4900, y: 450 },
  { kind: 'Marsh Deer',x: 700, y: 2150 }, { kind: 'Oryx',     x: 5000, y: 2550 },
  { kind: 'Fen Deer', x: 800,  y: 4250 }, { kind: 'Rose Stag',x: 3000, y: 4050 },
  { kind: 'Night Stag',x: 5000, y: 3650 },
];

export const BOSSES = [
  { name: 'Vharok, Cinder Wyrm',     title: 'Guardian of the First Beacon', x: 3560, y: 1930, hp: 900,  color: '#e2483d', belly: '#ffb35c', region: 'heartland' },
  { name: 'Sylthara, Frost Wyrm',    title: 'Warden of Frostmere',          x: 1280, y: 620,  hp: 1200, color: '#6fc3e8', belly: '#e8f7ff', region: 'frostmere' },
  { name: 'Thornmaw, Verdant Wyrm',  title: 'Heart of the Hollow',          x: 3430, y: 680,  hp: 1400, color: '#3f9e4d', belly: '#d8f79a', region: 'verdant' },
  { name: 'Ignivar, Ash Wyrm',       title: 'Lord of the Cinder Wastes',    x: 5580, y: 730,  hp: 1700, color: '#ff7a3c', belly: '#ffe08a', region: 'cinder' },
  { name: 'Nerezza, Tide Wyrm',      title: 'Voice of Reedmere',            x: 1230, y: 2280, hp: 1500, color: '#2fb3a6', belly: '#c9fff2', region: 'reedmere' },
  { name: 'Umbraxis, Night Wyrm',    title: 'The Last Dark',                x: 5580, y: 3930, hp: 2400, color: '#7a5cff', belly: '#c9b8ff', region: 'obsidian' },
];

export const RELIC_NAMES = [
  'Emberheart Charm', 'Gale Boots', 'Stoneblood Ring', 'Drake Whistle', 'Moonlit Lens',
  'Thornweave Cloak', 'Sunfire Brand', 'Tidecaller Pearl', 'Frostbite Edge', 'Warden Sigil',
  'Starfall Compass', 'Ashen Crown', 'Verdant Seed', 'Stormwing Feather', 'Obsidian Fang',
  'Golden Hourglass', 'Mistwalker Veil', 'Ironroot Bracer', 'Phoenix Down', 'Serpent Scale',
  'Beacon Spark', 'Nightbloom Petal', 'Runed Horseshoe', 'Crown of Aurelion',
];
export const RELIC_EFFECTS = ['+12% move speed', '+15% sword damage', '+25 max health', '+20% drake speed',
  'reveals relics on map', '-20% dash cooldown', 'fireballs burn longer', '+1 potion'];

export const WARDENS = [
  { name: 'Elder Maera',   x: 2900, y: 2460 }, { name: 'Smith Bram',    x: 2780, y: 2560 },
  { name: 'Scout Lina',    x: 2980, y: 2580 }, { name: 'Frostkeeper Ivo', x: 1120, y: 760 },
  { name: 'Druid Senn',    x: 2660, y: 1200 }, { name: 'Forgewife Asha', x: 4760, y: 1300 },
  { name: 'Ferryman Cole', x: 1060, y: 2410 }, { name: 'Oasis Keeper Zaf', x: 4760, y: 2950 },
  { name: 'Witchlight Nona', x: 1700, y: 4500 }, { name: 'Bard Tilly',  x: 2700, y: 4500 },
  { name: 'Gatewatch Orun', x: 5280, y: 4080 }, { name: 'Herbalist Pip', x: 3820, y: 2820 },
];

export const QUESTS = [
  { name: 'The Last Warden',        giver: 'Elder Maera',     kind: 'talk',   x: 2900, y: 2460, text: 'Speak with Elder Maera in Warden Village.' },
  { name: 'Shards of Dawn',         giver: 'Elder Maera',     kind: 'shards', need: 8,  x: 3200, y: 2300, text: 'Gather 8 dawn shards around the Heartland.' },
  { name: 'Wolves at the Fence',    giver: 'Smith Bram',      kind: 'slay',   need: 4,  x: 3450, y: 2550, text: 'Drive off 4 briarwolves east of the village.' },
  { name: 'First Light',            giver: 'Scout Lina',      kind: 'boss',   boss: 0,   x: 3560, y: 1930, text: 'Slay Vharok and relight the Beacon of First Light.' },
  { name: 'Wings of Aurelion',      giver: 'Scout Lina',      kind: 'drake',  x: 3750, y: 2750, text: 'Reach the Old Windmill and bond your sky-drake (V).' },
  { name: 'Relics of the Road',     giver: 'Herbalist Pip',   kind: 'relics', need: 3,  x: 3900, y: 2900, text: 'Recover 3 lost relics anywhere in the Wilds.' },
  { name: 'The Frozen Bell',        giver: 'Frostkeeper Ivo', kind: 'reach',  x: 1650, y: 1250, text: 'Cross Frostmere to the Icefall Shrine.' },
  { name: 'Sylthara Wakes',         giver: 'Frostkeeper Ivo', kind: 'boss',   boss: 1,   x: 1280, y: 620,  text: 'Defeat Sylthara, the Frost Wyrm.' },
  { name: 'Heart of the Hollow',    giver: 'Druid Senn',      kind: 'reach',  x: 2600, y: 1150, text: 'Seek the Eldertree in Verdant Hollow.' },
  { name: 'Thornmaw',               giver: 'Druid Senn',      kind: 'boss',   boss: 2,   x: 3430, y: 680,  text: 'Cut down Thornmaw, the Verdant Wyrm.' },
  { name: 'Forge of Ash',           giver: 'Forgewife Asha',  kind: 'shards', need: 25, x: 4700, y: 1250, text: 'Bring 25 dawn shards to the Forge of Ash.' },
  { name: 'Ignivar, Ash Wyrm',      giver: 'Forgewife Asha',  kind: 'boss',   boss: 3,   x: 5580, y: 730,  text: 'Face Ignivar in the Cinder Wastes.' },
  { name: 'The Sunken Bell',        giver: 'Ferryman Cole',   kind: 'reach',  x: 1600, y: 2850, text: 'Find the Sunken Bell Tower in Reedmere.' },
  { name: 'Nerezza Sings',          giver: 'Ferryman Cole',   kind: 'boss',   boss: 4,   x: 1230, y: 2280, text: 'Silence Nerezza, the Tide Wyrm.' },
  { name: 'Nine Palms',             giver: 'Oasis Keeper Zaf',kind: 'relics', need: 10, x: 4700, y: 2900, text: 'Hold 10 relics before crossing the Sunscar.' },
  { name: 'Festival of Roses',      giver: 'Bard Tilly',      kind: 'talk',   x: 2700, y: 4500, text: 'Rest at the Festival Green in Rosewood Vale.' },
  { name: 'The Obsidian Gate',      giver: 'Gatewatch Orun',  kind: 'reach',  x: 5350, y: 4000, text: 'Open the way at the Obsidian Gate.' },
  { name: 'Umbraxis, the Last Dark',giver: 'Elder Maera',     kind: 'boss',   boss: 5,   x: 5580, y: 3930, text: 'End the night: slay Umbraxis and relight every beacon.' },
];

export const FOE_KINDS = {
  briarwolf:    { hp: 60,  dmg: 9,  speed: 150, color: '#5a4632', accent: '#a8e063', scale: 1.0, label: 'Briarwolf' },
  frostwolf:    { hp: 85,  dmg: 12, speed: 165, color: '#cfe6f5', accent: '#6fc3e8', scale: 1.05, label: 'Frostwolf' },
  thornsprite:  { hp: 55,  dmg: 11, speed: 120, color: '#3f9e4d', accent: '#ffe9a3', scale: 0.9, label: 'Thornsprite' },
  cinderimp:    { hp: 70,  dmg: 15, speed: 140, color: '#8a3324', accent: '#ffb35c', scale: 0.95, label: 'Cinder Imp' },
  marshserpent: { hp: 95,  dmg: 14, speed: 125, color: '#2f8a6b', accent: '#c9fff2', scale: 1.15, label: 'Marsh Serpent' },
  dunescarab:   { hp: 110, dmg: 13, speed: 110, color: '#a87c2f', accent: '#fff3c4', scale: 1.1, label: 'Dune Scarab' },
  fenwraith:    { hp: 90,  dmg: 16, speed: 135, color: '#4a5d8a', accent: '#b6ff9e', scale: 1.0, label: 'Fen Wraith' },
  tidewraith:   { hp: 120, dmg: 18, speed: 145, color: '#2c3550', accent: '#9be7ff', scale: 1.1, label: 'Tide Wraith' },
  bandit:       { hp: 95,  dmg: 13, speed: 158, color: '#6b4a2f', accent: '#e2483d', scale: 1.02, label: 'Bandit' },
};

export const REGION_TAGLINES = {
  frostmere: 'snow hush, frozen bells, and Sylthara sleeping in the white',
  verdant: 'an old forest that watches back',
  cinder: 'ash falls upward here; Ignivar likes it that way',
  reedmere: 'bells under the water, Nerezza singing beneath',
  heartland: 'gold fields, one village, and the First Beacon',
  sunscar: 'nine palms of shade in a sea of sun',
  murkfen: 'witchlight over black water',
  rosewood: 'festival petals on a warm wind',
  obsidian: 'the Last Dark keeps its gate here',
};

export function regionAt(x, y) {
  return REGIONS.find(r => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) || REGIONS[4];
}
export function hash2(x, y) {
  let h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return h - Math.floor(h);
}
export function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
