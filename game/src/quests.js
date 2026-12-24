// Quest chain: 7 tasks carrying the player across every biome to the Sky Beacon finale.
import { LANDMARKS } from './world.js';
const at = id => LANDMARKS.find(l=>l.id===id);
export const QUESTS = [
  { title:'1 · Ink the Elder Pine', giver:'Mira the Cartographer', target:at('elderpine'), need:'visit',
    text:'Reach the Elder Pine in Pinewood Reach and press E to chart it.', reward:'+20 stamina' },
  { title:'2 · Shards of Mistfall', giver:'Sister Wren', target:at('falls'), need:'shards', count:5,
    text:'Gather 5 star-shards, then meet Sister Wren at Mistfall Falls (E).', reward:'Lantern brightens' },
  { title:'3 · The Standing Stones', giver:'Old Bram', target:at('stones'), need:'visit',
    text:'Cross to the Standing Stones on the Ember Plains. Beware wolves.', reward:'+25 health' },
  { title:'4 · Windmill Skiff Trial', giver:'Kaito the Miller', target:at('mill'), need:'skiff',
    text:'Mount your wind-skiff (V) and ride to Windmill Hill.', reward:'Skiff sail gilded' },
  { title:'5 · Frost Shrine Offering', giver:'Yuki of the Shrine', target:at('shrine'), need:'shards', count:14,
    text:'Hold 14 star-shards and present them at the Frost Shrine (E).', reward:'Warm cloak' },
  { title:'6 · Palm Oasis Crossing', giver:'Zahara', target:at('oasis'), need:'visit',
    text:'Traverse the Sunscar Desert to the Palm Oasis.', reward:'+25 health' },
  { title:'7 · Relight the Sky Beacon', giver:'Captain Lo', target:at('beacon'), need:'visit',
    text:'Follow the Reed Coast to the Sky Beacon and press E to relight it.', reward:'The Crossing complete' },
];
export function questReady(q, s){
  if(!q) return false;
  const d = Math.hypot(s.x-q.target.x, s.y-q.target.y);
  if(q.need==='shards') return s.shards>=q.count && d<130;
  if(q.need==='skiff') return s.mounted && d<150;
  return d<130;
}
export function questHint(q, s){
  if(!q) return 'Atlas complete — roam freely, gather every shard.';
  const d = Math.round(Math.hypot(s.x-q.target.x, s.y-q.target.y));
  const extra = q.need==='shards' ? ` Shards ${Math.min(s.shards,q.count)}/${q.count}.` : '';
  return `${q.text}${extra} ${d}m to ${q.target.name}.`;
}
