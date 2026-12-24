// Emberfall Vale — the authored world: one valley, 12 named landmarks,
// 8 quests, 40 ember shards, 6 districts. All coordinates are world units;
// the valley is 3200 x 2400 and every landmark is reachable on foot, with
// the sky-skiff as the fast way across water and ridge.

export const WORLD = { w: 3200, h: 2400 };

// Districts paint the ground and name the region banner as you cross in.
export const DISTRICTS = [
  { name: 'Cinderford Town',   x: 1180, y: 980,  r: 430, ground: '#8a9a5b', tint: 'rgba(255,214,140,.10)' },
  { name: 'Pinewatch Forest',  x: 520,  y: 520,  r: 620, ground: '#4d7a4a', tint: 'rgba(20,60,30,.12)' },
  { name: 'Mirror Lake',       x: 2350, y: 620,  r: 560, ground: '#7fae7a', tint: 'rgba(120,190,255,.10)' },
  { name: 'Ember Peaks',       x: 2650, y: 1750, r: 640, ground: '#8d8578', tint: 'rgba(255,120,60,.10)' },
  { name: 'Sunpetal Fields',   x: 700,  y: 1850, r: 600, ground: '#a8b45e', tint: 'rgba(255,230,120,.12)' },
  { name: 'The Hollow Marsh',  x: 1750, y: 1950, r: 520, ground: '#5d7a63', tint: 'rgba(60,120,110,.14)' },
];

// kind drives the drawn silhouette: beacon, tower, arch, falls, shrine,
// mill, bridge, standing stones, lighthouse, ruin, observatory, gate.
export const LANDMARKS = [
  { id: 'beacon-west',  name: 'West Beacon',        kind: 'beacon',      x: 430,  y: 420 },
  { id: 'beacon-lake',  name: 'Lakeside Beacon',    kind: 'beacon',      x: 2520, y: 430 },
  { id: 'beacon-peak',  name: 'Ember Peak Beacon',  kind: 'beacon',      x: 2780, y: 1620 },
  { id: 'clocktower',   name: 'Cinderford Clocktower', kind: 'tower',    x: 1600, y: 1150 },
  { id: 'mill',         name: 'Old Barley Mill',    kind: 'mill',        x: 900,  y: 1620 },
  { id: 'falls',        name: 'Veilwater Falls',    kind: 'falls',       x: 2050, y: 300 },
  { id: 'shrine',       name: 'Shrine of First Light', kind: 'shrine',   x: 620,  y: 2050 },
  { id: 'stones',       name: 'The Nine Stones',    kind: 'stones',      x: 1250, y: 620 },
  { id: 'lighthouse',   name: 'Mirror Lake Lighthouse', kind: 'lighthouse', x: 2150, y: 900 },
  { id: 'observatory',  name: 'Starfall Observatory', kind: 'observatory', x: 2400, y: 2050 },
  { id: 'arch',         name: 'Travellers Arch',    kind: 'arch',        x: 1600, y: 1680 },
  { id: 'ruin',         name: 'Sunken Chapel Ruin', kind: 'ruin',        x: 1820, y: 2100 },
];

// Roads are waypoint chains the route line and the minimap both follow.
export const ROADS = [
  [[1600,1150],[1250,900],[900,700],[520,520],[430,420]],
  [[1600,1150],[1900,950],[2150,900],[2350,640],[2520,430]],
  [[1600,1150],[1600,1420],[1600,1680],[1750,1950],[2050,2020],[2400,2050]],
  [[1600,1150],[1280,1380],[900,1620],[700,1850],[620,2050]],
  [[1600,1680],[2100,1700],[2450,1660],[2780,1620]],
  [[1250,620],[1600,520],[2050,380],[2050,300]],
];

// Lakes block walking (not the skiff); the river is drawn, not blocking.
export const LAKES = [
  { x: 2380, y: 640, rx: 330, ry: 215 },
  { x: 1780, y: 2020, rx: 240, ry: 150 },
];
export const RIVER = [[2050,300],[1980,560],[2050,820],[1900,1080],[1760,1340],[1700,1620],[1780,1900],[1780,2020]];

// Houses of Cinderford Town: roofs, doors, chimneys, lantern posts.
export const HOUSES = [
  [1420,1020,120,92,'#b5654a'],[1580,980,104,84,'#c98a4b'],[1740,1030,128,96,'#a85f52'],
  [1400,1240,110,88,'#c98a4b'],[1760,1260,116,90,'#b5654a'],[1560,1330,100,80,'#9c6b8a'],
  [1290,1120,96,78,'#a85f52'],[1890,1140,104,84,'#c98a4b'],
];

// NPCs give quests and flavour; talk with E when close.
export const NPCS = [
  { id: 'mira',  name: 'Mira the Lamplighter', x: 1630, y: 1210, color: '#e8b34b',
    lines: ['The three beacons went dark at dusk, traveller.',
            'Light them all and the vale can sleep again. Take my sky-skiff — press F.'] },
  { id: 'tobin', name: 'Tobin the Miller', x: 945, y: 1585, color: '#7fb069',
    lines: ['Wolves den in Pinewatch since the beacons died.',
            'Drive off three of them and the flour road is safe.'] },
  { id: 'sella', name: 'Sella of the Lake', x: 2195, y: 940, color: '#5aa9e6',
    lines: ['Ember shards fell all over the vale that night.',
            'Gather ten and I will mend your cloak with starlight thread.'] },
  { id: 'orin',  name: 'Orin the Stargazer', x: 2445, y: 2010, color: '#9b7ede',
    lines: ['I chart the falling embers from the observatory dome.',
            'Visit every landmark once — the map remembers who walked it.'] },
];

// Quests: main chain lights the beacons; side quests count wolves, shards,
// landmarks and a delivery. `target` is a landmark id or a counter goal.
export const QUESTS = [
  { id: 'q-beacon-west', main: true,  title: 'Light the West Beacon',      target: 'beacon-west' },
  { id: 'q-beacon-lake', main: true,  title: 'Light the Lakeside Beacon',  target: 'beacon-lake' },
  { id: 'q-beacon-peak', main: true,  title: 'Light the Ember Peak Beacon', target: 'beacon-peak' },
  { id: 'q-wolves',  title: 'Drive off 3 ash wolves',        counter: 'wolves',  goal: 3 },
  { id: 'q-shards',  title: 'Gather 10 ember shards',        counter: 'shards',  goal: 10 },
  { id: 'q-tour',    title: 'Discover 6 landmarks',          counter: 'found',   goal: 6 },
  { id: 'q-deliver', title: 'Carry flour to the Shrine of First Light', target: 'shrine' },
  { id: 'q-falls',   title: 'Stand beneath Veilwater Falls', target: 'falls' },
];

// 40 ember shards scattered on routes worth choosing: lakeshore, ridge,
// marsh boardwalk, forest clearings, rooftops of the tour.
export const SHARD_SPOTS = [
  [1600,1080],[1500,900],[1250,700],[1000,600],[700,500],[500,380],[430,500],
  [1800,1000],[2000,920],[2280,760],[2460,560],[2620,420],[2050,420],[1900,520],
  [1400,1400],[1150,1520],[950,1700],[760,1920],[640,1980],[880,2050],[1100,1900],
  [1600,1550],[1850,1720],[2200,1700],[2520,1650],[2700,1560],[2850,1750],[2600,1900],
  [2400,1980],[2150,2080],[1900,1960],[1650,2050],[1450,1800],[1300,1050],[1750,760],
  [1050,880],[800,1150],[2300,1250],[2650,1050],[2900,700],
];

// Ash wolves den in the forest and the marsh; they chase, you swing.
export const WOLF_DENS = [
  [620,640],[820,430],[380,760],[1500,2050],[1980,1850],[2350,1500],
];

export function landmarkById(id) { return LANDMARKS.find(l => l.id === id); }
export function districtAt(x, y) {
  let best = null, bd = 1e9;
  for (const d of DISTRICTS) {
    const dist = Math.hypot(x - d.x, y - d.y) - d.r;
    if (dist < bd) { bd = dist; best = d; }
  }
  return best;
}
