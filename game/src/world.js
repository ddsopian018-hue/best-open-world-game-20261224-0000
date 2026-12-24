// Emberfall Atlas — world data: biomes, landmarks, quest-givers, collectibles, seeded decor.
export const WORLD = { w: 3400, h: 2500 };
export function mulberry32(seed){ return function(){ seed|=0; seed=seed+0x6D2B79F5|0; let t=Math.imul(seed^seed>>>15,1|seed); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
export const BIOMES = [
  { name:'Pinewood Reach', x:0, y:0, w:1150, h:2500, ground:'#3d6b3f', ground2:'#335c36', accent:'#24482a' },
  { name:'Ember Plains', x:1150, y:650, w:1150, h:1250, ground:'#8a9a4e', ground2:'#7d8f45', accent:'#b5a24f' },
  { name:'Snowcrown', x:1150, y:0, w:2250, h:650, ground:'#dfe8ee', ground2:'#cfdde8', accent:'#ffffff' },
  { name:'Sunscar Desert', x:2300, y:650, w:1100, h:1250, ground:'#dcb56e', ground2:'#d2a95c', accent:'#b98a44' },
  { name:'Reed Coast', x:1150, y:1900, w:2250, h:600, ground:'#6fa08a', ground2:'#5f907a', accent:'#3f7d8c' },
];
export function biomeAt(x,y){ for(const b of BIOMES) if(x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h) return b; return BIOMES[1]; }
// 12 named landmarks the route crosses; kind drives the drawn silhouette.
export const LANDMARKS = [
  { id:'haven', name:'Lantern Haven', x:420, y:1250, kind:'village' },
  { id:'elderpine', name:'Elder Pine', x:300, y:520, kind:'pine' },
  { id:'falls', name:'Mistfall Falls', x:880, y:820, kind:'falls' },
  { id:'stones', name:'Standing Stones', x:1450, y:1050, kind:'stones' },
  { id:'mill', name:'Windmill Hill', x:1900, y:900, kind:'mill' },
  { id:'lake', name:'Mirror Lake', x:1700, y:1500, kind:'lake' },
  { id:'crown', name:'Snowcrown Peak', x:2050, y:300, kind:'peak' },
  { id:'shrine', name:'Frost Shrine', x:2750, y:330, kind:'shrine' },
  { id:'dunes', name:'Singing Dunes', x:2750, y:1150, kind:'dunes' },
  { id:'oasis', name:'Palm Oasis', x:3050, y:1600, kind:'oasis' },
  { id:'harbor', name:'Reed Harbor', x:1500, y:2180, kind:'harbor' },
  { id:'beacon', name:'Sky Beacon', x:2950, y:2220, kind:'beacon' },
];
export const NPCS = [
  { name:'Mira the Cartographer', x:470, y:1200, color:'#e8b4d8', line:'The atlas is blank where no feet have gone. Go, and ink it.' },
  { name:'Old Bram', x:360, y:1320, color:'#b8c4ce', line:'Wolves fear a lantern swung with intent. Space, child.' },
  { name:'Sister Wren', x:900, y:880, color:'#a8d8a8', line:'Mistfall sings when shards are near.' },
  { name:'Kaito the Miller', x:1940, y:960, color:'#f0d090', line:'Ride the skiff with V — the plains unroll like cloth.' },
  { name:'Yuki of the Shrine', x:2710, y:390, color:'#cfe4ff', line:'Snow keeps every promise the desert breaks.' },
  { name:'Zahara', x:3010, y:1660, color:'#f4a261', line:'Drink deep. The coast road is long and kind.' },
  { name:'Captain Lo', x:1560, y:2130, color:'#8ecae6', line:'Light the Beacon and every harbor answers.' },
];
const rng = mulberry32(20261224);
export const DECOR = [];
for(let i=0;i<900;i++){ const x=rng()*WORLD.w, y=rng()*WORLD.h, b=biomeAt(x,y);
  DECOR.push({x,y,b:b.name,s:.6+rng()*.9,r:rng()}); }
export const SHARDS = [];
for(let i=0;i<40;i++){ const a=rng()*Math.PI*2, d=180+rng()*1500;
  SHARDS.push({ id:i, x:Math.max(60,Math.min(WORLD.w-60,1700+Math.cos(a)*d)), y:Math.max(60,Math.min(WORLD.h-60,1250+Math.sin(a)*d*.72)), taken:false }); }
export const WOLVES = Array.from({length:14},(_,i)=>({ x:500+rng()*2600, y:300+rng()*1900, hp:3, t:rng()*6, alive:true, id:i }));
export const RIVER = [{x:880,y:700},{x:1050,y:1050},{x:1350,y:1350},{x:1600,y:1650},{x:1500,y:2050},{x:1650,y:2500}];
