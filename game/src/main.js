// Emberfall Atlas — entry: input, game loop, HUD/quest log, interactions, screenshot staging.
import { NPCS, biomeAt, SHARDS } from './world.js';
import { QUESTS, questReady, questHint } from './quests.js';
import { newPlayer, updatePlayer, updateWolves, lanternStrike } from './player.js';
import { drawWorld, drawMinimap, drawAtlas, drawWin } from './render.js';
const cv=document.getElementById('cv'), ctx=cv.getContext('2d');
const $=id=>document.getElementById(id);
const s=newPlayer(); let qi=0, started=false, paused=false, mapOpen=false, dayT=.32, t=0, toastUntil=0;
const keys=new Set();
function toast(msg){ $('toast').textContent=msg; $('toast').style.display='block'; toastUntil=t+2.6; }
function currentQuest(){ return QUESTS[qi]||null; }
function interact(){
  const q=currentQuest();
  for(const n of NPCS) if(Math.hypot(s.x-n.x,s.y-n.y)<110) toast(`${n.name}: “${n.line}”`);
  if(q && questReady(q,s)){
    qi++; s.hp=Math.min(s.maxHp,s.hp+18);
    if(qi>=QUESTS.length){ s.won=true; toast('Sky Beacon relit — the Crossing is complete!'); }
    else toast(`Quest complete: ${q.title} · ${q.reward}`);
  } else if(q) toast(questHint(q,s));
}
addEventListener('keydown',e=>{ const k=e.key.toLowerCase(); keys.add(k);
  if([' ','arrowup','arrowdown'].includes(k)) e.preventDefault();
  if(!started) return;
  if(k==='v'){ s.mounted=!s.mounted; toast(s.mounted?'Wind-skiff mounted — ride fast, V to dismount':'Dismounted on foot'); }
  if(k==='e') interact();
  if(k===' ') lanternStrike(s,toast);
  if(k==='m') mapOpen=!mapOpen;
  if(k==='p') paused=!paused;
  if(k==='r'&&s.won) s.won=false;
});
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
cv.addEventListener('click',()=>{ if(started) lanternStrike(s,toast); });
$('start').onclick=()=>{ started=true; $('title').style.display='none'; toast('Follow the gold route to the Elder Pine'); };
// Screenshot staging: ?shot=cover|map|quest|night places the hero mid-journey for real renders.
const shot=new URLSearchParams(location.search).get('shot');
if(shot){ started=true; $('title').style.display='none';
  if(shot==='cover'){ s.x=1750; s.y=1180; s.mounted=true; qi=3; s.shards=9; dayT=.30;
    ['haven','elderpine','falls','stones'].forEach(id=>s.visited.add(id)); }
  if(shot==='map'){ s.x=1900; s.y=1000; qi=4; s.shards=15; mapOpen=true; dayT=.34;
    ['haven','elderpine','falls','stones','mill','lake'].forEach(id=>s.visited.add(id)); }
  if(shot==='quest'){ s.x=2960; s.y=1520; qi=5; s.shards=21; dayT=.42;
    ['haven','elderpine','falls','stones','mill','crown','shrine','dunes'].forEach(id=>s.visited.add(id)); }
  if(shot==='night'){ s.x=2840; s.y=2060; qi=6; s.shards=33; dayT=.72; s.won=true;
    ['haven','elderpine','falls','stones','mill','lake','crown','shrine','dunes','oasis','harbor'].forEach(id=>s.visited.add(id)); }
  SHARDS.slice(0,s.shards).forEach(sh=>sh.taken=true);
}
function hud(){
  const q=currentQuest(), clock=dayT<.25?'Dawn':dayT<.5?'Day':dayT<.62?'Dusk':'Night';
  $('stats').textContent=`${biomeAt(s.x,s.y).name} · ${clock} · ${s.mounted?'Wind-skiff':'On foot'}`;
  $('hp').style.width=`${Math.max(0,s.hp)}%`; $('st').style.width=`${s.stamina}%`;
  $('inv').textContent=`★ Star-shards ${s.shards}/40 · Landmarks ${s.visited.size}/12 · Health ${Math.ceil(s.hp)}`;
  $('qbody').innerHTML=q?`<p><b>${q.title}</b></p><p>${questHint(q,s)}</p><p><small>Giver: ${q.giver} · Reward: ${q.reward}</small></p>
    <p><small>Done: ${QUESTS.slice(0,qi).map(x=>x.title.split('·')[1].trim()).join(' ✓ ')||'—'}</small></p>`
    :'<p><b>Atlas complete!</b></p><p>Roam freely and gather every shard.</p>';
  if(t>toastUntil) $('toast').style.display='none';
}
let last=performance.now();
function frame(now){
  const dt=Math.min(.05,(now-last)/1000); last=now;
  if(started&&!paused&&!mapOpen){ t+=dt; dayT=(dayT+dt/240)%1;
    updatePlayer(s,keys,dt,toast); updateWolves(s,dt,toast); }
  else t+=dt*.3;
  const cam={ x:Math.max(0,Math.min(3400-1280,s.x-640)), y:Math.max(0,Math.min(2500-720,s.y-360)) };
  drawWorld(ctx,cam,s,currentQuest(),t,dayT);
  drawMinimap(ctx,s,currentQuest());
  if(mapOpen) drawAtlas(ctx,s,currentQuest());
  if(s.won&&started&&!mapOpen) drawWin(ctx,s);
  hud();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
