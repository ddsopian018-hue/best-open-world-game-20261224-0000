// Player state and simulation: foot/skiff movement, lantern strike, wolves, pickups.
import { WORLD, SHARDS, WOLVES, LANDMARKS } from './world.js';
export function newPlayer(){ return { x:420, y:1250, vx:0, vy:0, face:1, hp:100, maxHp:100, stamina:100,
  shards:0, mounted:false, swing:0, hurt:0, visited:new Set(['haven']), won:false }; }
export function updatePlayer(s, keys, dt, toast){
  const sprint = keys.has('shift') && s.stamina>1 && !s.mounted;
  const speed = s.mounted ? 430 : sprint ? 300 : 185;
  let dx=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0);
  let dy=(keys.has('s')||keys.has('arrowdown')?1:0)-(keys.has('w')||keys.has('arrowup')?1:0);
  const m=Math.hypot(dx,dy)||1; dx/=m; dy/=m;
  s.x=Math.max(30,Math.min(WORLD.w-30,s.x+dx*speed*dt));
  s.y=Math.max(30,Math.min(WORLD.h-30,s.y+dy*speed*dt));
  if(dx) s.face=Math.sign(dx);
  s.stamina=Math.max(0,Math.min(100,s.stamina+(sprint?-26:14)*dt));
  s.swing=Math.max(0,s.swing-dt*3); s.hurt=Math.max(0,s.hurt-dt*2);
  s.moving = !!(dx||dy);
  for(const sh of SHARDS) if(!sh.taken && Math.hypot(s.x-sh.x,s.y-sh.y)<42){
    sh.taken=true; s.shards++; toast(`Star-shard gathered (${s.shards}/40)`); }
  for(const l of LANDMARKS) if(!s.visited.has(l.id) && Math.hypot(s.x-l.x,s.y-l.y)<150){
    s.visited.add(l.id); toast(`Discovered: ${l.name} (${s.visited.size}/12)`); }
}
export function lanternStrike(s, toast){
  s.swing=1; let hit=0;
  for(const w of WOLVES) if(w.alive && Math.hypot(s.x-w.x,s.y-w.y)<105){
    w.hp--; hit++; w.x+=(w.x-s.x)*.35; w.y+=(w.y-s.y)*.35;
    if(w.hp<=0){ w.alive=false; s.hp=Math.min(s.maxHp,s.hp+8); toast('Wolf driven off — +8 health'); } }
  if(!hit) toast('Lantern swings through the air');
}
export function updateWolves(s, dt, toast){
  for(const w of WOLVES){ if(!w.alive) continue; w.t+=dt;
    const d=Math.hypot(s.x-w.x,s.y-w.y);
    if(d<340 && d>52){ w.x+=(s.x-w.x)/d*118*dt; w.y+=(s.y-w.y)/d*118*dt; }
    else { w.x+=Math.cos(w.t*.7+w.id)*22*dt; w.y+=Math.sin(w.t*.9+w.id)*22*dt; }
    if(d<54 && s.hurt<=0){ s.hp-=9; s.hurt=1; toast('A wolf snaps at you! Strike with Space'); }
  }
  if(s.hp<=0){ s.hp=s.maxHp; s.x=420; s.y=1250; s.mounted=false; toast('You wake at Lantern Haven, atlas intact'); }
}
