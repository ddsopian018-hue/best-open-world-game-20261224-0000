// Rendering: biome terrain, river, landmark silhouettes, characters, minimap, full atlas, day cycle.
import { WORLD, BIOMES, DECOR, LANDMARKS, NPCS, SHARDS, WOLVES, RIVER, biomeAt } from './world.js';
export function drawWorld(ctx, cam, s, quest, t, dayT){
  ctx.save(); ctx.translate(-cam.x,-cam.y);
  for(const b of BIOMES){ ctx.fillStyle=b.ground; ctx.fillRect(b.x,b.y,b.w,b.h);
    ctx.fillStyle=b.ground2; for(let i=0;i<26;i++) ctx.fillRect(b.x+((i*397)%b.w), b.y+((i*613)%b.h), 180, 90); }
  // coast water + river + lake
  ctx.fillStyle='#2e6f8e'; ctx.fillRect(1150,2380,2250,120);
  ctx.strokeStyle='#3f8fb0'; ctx.lineWidth=46; ctx.lineCap='round'; ctx.beginPath();
  RIVER.forEach((p,i)=> i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y)); ctx.stroke();
  ctx.fillStyle='#4a9db8'; ctx.beginPath(); ctx.ellipse(1700,1500,270,150,0,0,7); ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,.55)'; ctx.lineWidth=3; ctx.beginPath(); ctx.ellipse(1700,1500,240,126,0,0,7); ctx.stroke();
  // gold route to current quest target
  if(quest){ ctx.strokeStyle='rgba(255,205,80,.85)'; ctx.lineWidth=5; ctx.setLineDash([16,14]); ctx.lineDashOffset=-t*40;
    ctx.beginPath(); ctx.moveTo(s.x,s.y);
    ctx.quadraticCurveTo((s.x+quest.target.x)/2, Math.min(s.y,quest.target.y)-160, quest.target.x, quest.target.y); ctx.stroke(); ctx.setLineDash([]);
    const pulse=26+Math.sin(t*4)*7; ctx.strokeStyle='#ffd250'; ctx.lineWidth=4;
    ctx.beginPath(); ctx.arc(quest.target.x,quest.target.y,pulse,0,7); ctx.stroke();
    ctx.fillStyle='#ffd250'; ctx.beginPath(); const ty=quest.target.y-92+Math.sin(t*3)*8;
    ctx.moveTo(quest.target.x,ty+26); ctx.lineTo(quest.target.x-15,ty); ctx.lineTo(quest.target.x+15,ty); ctx.fill(); }
  for(const d of DECOR){ if(d.x<cam.x-60||d.x>cam.x+1340||d.y<cam.y-60||d.y>cam.y+780) continue; drawDecor(ctx,d); }
  for(const l of LANDMARKS) drawLandmark(ctx,l,t,s);
  for(const sh of SHARDS) if(!sh.taken){ const bob=Math.sin(t*3+sh.id)*5;
    ctx.fillStyle='#ffe98a'; star(ctx,sh.x,sh.y+bob,13); ctx.fillStyle='rgba(255,220,110,.28)';
    ctx.beginPath(); ctx.arc(sh.x,sh.y+bob,24,0,7); ctx.fill(); }
  for(const n of NPCS) drawPerson(ctx,n.x,n.y,n.color,n.name,t,false);
  for(const w of WOLVES) if(w.alive) drawWolf(ctx,w,t);
  drawPlayer(ctx,s,t);
  ctx.restore();
  drawDayCycle(ctx,dayT,s,t);
}
function star(ctx,x,y,r){ ctx.beginPath(); for(let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5, rr=i%2?r*.45:r;
  const px=x+Math.cos(a)*rr, py=y+Math.sin(a)*rr; i?ctx.lineTo(px,py):ctx.moveTo(px,py);} ctx.closePath(); ctx.fill(); }
function drawDecor(ctx,d){
  if(d.b==='Pinewood Reach'){ ctx.fillStyle='#5a4028'; ctx.fillRect(d.x-3,d.y,6,16*d.s);
    ctx.fillStyle=d.r>.5?'#1f4d2a':'#2c6136'; for(let i=0;i<3;i++){ ctx.beginPath();
      ctx.moveTo(d.x,d.y-58*d.s+i*18*d.s); ctx.lineTo(d.x-24*d.s+i*4,d.y-8*d.s+i*16*d.s); ctx.lineTo(d.x+24*d.s-i*4,d.y-8*d.s+i*16*d.s); ctx.fill(); } }
  else if(d.b==='Snowcrown'){ ctx.fillStyle='rgba(255,255,255,.9)'; ctx.beginPath(); ctx.ellipse(d.x,d.y,26*d.s,11*d.s,0,0,7); ctx.fill();
    ctx.fillStyle='#7fa3b8'; ctx.beginPath(); ctx.moveTo(d.x,d.y-34*d.s); ctx.lineTo(d.x-18*d.s,d.y); ctx.lineTo(d.x+18*d.s,d.y); ctx.fill(); }
  else if(d.b==='Sunscar Desert'){ if(d.r>.55){ ctx.strokeStyle='#3e7d4e'; ctx.lineWidth=7; ctx.beginPath();
      ctx.moveTo(d.x,d.y); ctx.lineTo(d.x,d.y-40*d.s); ctx.moveTo(d.x,d.y-24*d.s); ctx.lineTo(d.x-16*d.s,d.y-36*d.s);
      ctx.moveTo(d.x,d.y-30*d.s); ctx.lineTo(d.x+16*d.s,d.y-44*d.s); ctx.stroke(); }
    else { ctx.strokeStyle='rgba(150,105,50,.6)'; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(d.x,d.y,30*d.s,3.4,5.9); ctx.stroke(); } }
  else if(d.b==='Reed Coast'){ ctx.strokeStyle='#2f6b4f'; ctx.lineWidth=3;
    for(let i=-2;i<3;i++){ ctx.beginPath(); ctx.moveTo(d.x+i*6,d.y); ctx.quadraticCurveTo(d.x+i*8,d.y-26*d.s,d.x+i*12,d.y-40*d.s); ctx.stroke(); } }
  else { ctx.fillStyle=d.r>.7?'#d9b45c':'#6f8f3e'; ctx.beginPath(); ctx.ellipse(d.x,d.y,20*d.s,9*d.s,0,0,7); ctx.fill(); }
}
function label(ctx,x,y,text){ ctx.font='700 17px Georgia'; ctx.textAlign='center';
  ctx.fillStyle='rgba(10,14,20,.68)'; const w=ctx.measureText(text).width+18;
  ctx.fillRect(x-w/2,y-22,w,26); ctx.fillStyle='#ffe9b0'; ctx.fillText(text,x,y-3); }
function drawLandmark(ctx,l,t,s){
  const {x,y}=l; ctx.save(); ctx.translate(x,y);
  if(l.kind==='village'||l.kind==='harbor'){ for(const [ox,oy,c] of [[-70,10,'#a8643c'],[0,-16,'#c07a45'],[72,14,'#96603a']]){
    ctx.fillStyle=c; ctx.fillRect(ox-34,oy-28,68,52); ctx.fillStyle='#6e3f2a';
    ctx.beginPath(); ctx.moveTo(ox-42,oy-28); ctx.lineTo(ox,oy-62); ctx.lineTo(ox+42,oy-28); ctx.fill();
    ctx.fillStyle='#ffd98a'; ctx.fillRect(ox-8,oy-12,16,20);} }
  else if(l.kind==='pine'){ ctx.fillStyle='#4a3220'; ctx.fillRect(-10,-40,20,90);
    ctx.fillStyle='#17401f'; for(let i=0;i<4;i++){ ctx.beginPath(); ctx.moveTo(0,-230+i*46);
      ctx.lineTo(-86+i*13,-30+i*34); ctx.lineTo(86-i*13,-30+i*34); ctx.fill(); }
    ctx.fillStyle='#ffe98a'; star(ctx,0,-238,16); }
  else if(l.kind==='falls'){ ctx.fillStyle='#6b7a85'; ctx.beginPath(); ctx.moveTo(-90,60); ctx.lineTo(-40,-130); ctx.lineTo(50,-130); ctx.lineTo(95,60); ctx.fill();
    ctx.fillStyle='rgba(190,230,245,.92)'; ctx.fillRect(-24,-126,48,180);
    ctx.fillStyle='rgba(255,255,255,.75)'; for(let i=0;i<6;i++) ctx.fillRect(-20+i*8,-120+((t*140+i*37)%165),4,26); }
  else if(l.kind==='stones'){ ctx.fillStyle='#7d8791'; for(let i=0;i<7;i++){ const a=i/7*Math.PI*2;
      ctx.save(); ctx.translate(Math.cos(a)*78,Math.sin(a)*44); ctx.rotate(Math.sin(i)*.14); ctx.fillRect(-15,-72,30,78); ctx.restore(); } }
  else if(l.kind==='mill'){ ctx.fillStyle='#e8dcc0'; ctx.beginPath(); ctx.moveTo(-36,50); ctx.lineTo(-20,-90); ctx.lineTo(20,-90); ctx.lineTo(36,50); ctx.fill();
    ctx.strokeStyle='#7a5a34'; ctx.lineWidth=8; for(let i=0;i<4;i++){ const a=t*.7+i*Math.PI/2;
      ctx.beginPath(); ctx.moveTo(0,-78); ctx.lineTo(Math.cos(a)*86,-78+Math.sin(a)*86); ctx.stroke(); } }
  else if(l.kind==='lake'){ /* water drawn in terrain */ }
  else if(l.kind==='peak'){ ctx.fillStyle='#8fa9ba'; ctx.beginPath(); ctx.moveTo(-170,80); ctx.lineTo(0,-210); ctx.lineTo(170,80); ctx.fill();
    ctx.fillStyle='#fff'; ctx.beginPath(); ctx.moveTo(-58,-122); ctx.lineTo(0,-210); ctx.lineTo(58,-122); ctx.lineTo(24,-98); ctx.lineTo(0,-124); ctx.lineTo(-26,-98); ctx.fill(); }
  else if(l.kind==='shrine'){ ctx.fillStyle='#b03a3a'; ctx.fillRect(-62,-78,14,110); ctx.fillRect(48,-78,14,110); ctx.fillRect(-84,-104,168,18);
    ctx.fillStyle='#e8eef4'; ctx.fillRect(-88,-116,176,13); ctx.fillStyle='#ffd98a'; ctx.beginPath(); ctx.arc(0,-30,17,0,7); ctx.fill(); }
  else if(l.kind==='dunes'){ ctx.fillStyle='#e8c67e'; for(const [ox,oy,r] of [[-90,30,120],[30,10,150],[120,42,100]]){
      ctx.beginPath(); ctx.ellipse(ox,oy,r,r*.34,0,Math.PI,0); ctx.fill(); } }
  else if(l.kind==='oasis'){ ctx.fillStyle='#3f9db8'; ctx.beginPath(); ctx.ellipse(0,26,120,42,0,0,7); ctx.fill();
    for(const ox of [-105,-60,70,115]){ ctx.strokeStyle='#7a5a34'; ctx.lineWidth=8; ctx.beginPath();
      ctx.moveTo(ox,26); ctx.quadraticCurveTo(ox+10,-42,ox+26,-74); ctx.stroke();
      ctx.strokeStyle='#2f7d46'; ctx.lineWidth=6; for(let i=0;i<6;i++){ const a=i/6*Math.PI*2;
        ctx.beginPath(); ctx.moveTo(ox+26,-74); ctx.lineTo(ox+26+Math.cos(a)*46,-74+Math.sin(a)*22+12); ctx.stroke(); } } }
  else if(l.kind==='beacon'){ ctx.fillStyle='#e8e2d4'; ctx.beginPath(); ctx.moveTo(-34,70); ctx.lineTo(-20,-150); ctx.lineTo(20,-150); ctx.lineTo(34,70); ctx.fill();
    ctx.fillStyle='#b03a3a'; ctx.fillRect(-27,-92,54,26); ctx.fillRect(-31,-20,62,26);
    const lit=s.won; ctx.fillStyle=lit?'#ffe98a':'#8a94a0'; ctx.beginPath(); ctx.arc(0,-172,24,0,7); ctx.fill();
    if(lit){ ctx.fillStyle='rgba(255,230,140,.30)'; ctx.beginPath(); ctx.arc(0,-172,95+Math.sin(t*2)*14,0,7); ctx.fill(); } }
  ctx.restore(); label(ctx,x,y+92,l.name);
}
function drawPerson(ctx,x,y,color,name,t,isPlayer){
  const bob=Math.sin(t*5+x)*2; ctx.fillStyle='rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(x,y+24,17,6,0,0,7); ctx.fill();
  ctx.fillStyle=color; ctx.beginPath(); ctx.moveTo(x-13,y+22); ctx.lineTo(x-8,y-12+bob); ctx.lineTo(x+8,y-12+bob); ctx.lineTo(x+13,y+22); ctx.fill();
  ctx.fillStyle='#f2c99a'; ctx.beginPath(); ctx.arc(x,y-24+bob,11,0,7); ctx.fill();
  ctx.fillStyle=isPlayer?'#3a2a1a':'#4a3a28'; ctx.beginPath(); ctx.arc(x,y-29+bob,11,Math.PI,0); ctx.fill();
  if(name) label(ctx,x,y-52,name);
}
function drawPlayer(ctx,s,t){
  if(s.mounted){ ctx.save(); ctx.translate(s.x,s.y+16); ctx.scale(s.face,1);
    ctx.fillStyle='#8a5a34'; ctx.beginPath(); ctx.moveTo(-52,8); ctx.quadraticCurveTo(0,26,58,2); ctx.lineTo(42,-8); ctx.lineTo(-38,-8); ctx.fill();
    ctx.fillStyle='#f3e9d2'; ctx.beginPath(); ctx.moveTo(0,-8); ctx.lineTo(0,-86); ctx.lineTo(48,-12); ctx.fill();
    ctx.strokeStyle='#5a4028'; ctx.lineWidth=5; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(0,-88); ctx.stroke(); ctx.restore(); }
  drawPerson(ctx,s.x,s.y-(s.mounted?26:0),'#c94f38','',t,true);
  const lx=s.x+s.face*24, ly=s.y-(s.mounted?52:26)+Math.sin(t*4)*3;
  ctx.fillStyle='rgba(255,205,90,.35)'; ctx.beginPath(); ctx.arc(lx,ly,38,0,7); ctx.fill();
  ctx.fillStyle='#ffd250'; ctx.fillRect(lx-7,ly-10,14,20);
  if(s.swing>0){ ctx.strokeStyle='rgba(255,230,150,.9)'; ctx.lineWidth=7; ctx.beginPath();
    ctx.arc(s.x,s.y-20,72,-1.2+s.face*(1-s.swing)*2.2,-.2+s.face*(1-s.swing)*2.2); ctx.stroke(); }
  label(ctx,s.x,s.y-(s.mounted?128:66),'You · Atlas-bearer');
}
function drawWolf(ctx,w,t){ ctx.save(); ctx.translate(w.x,w.y); ctx.scale(Math.cos(w.t*.7+w.id)>=0?1:-1,1);
  ctx.fillStyle='#4c5560'; ctx.beginPath(); ctx.ellipse(0,0,30,15,0,0,7); ctx.fill();
  ctx.beginPath(); ctx.arc(30,-9,13,0,7); ctx.fill(); ctx.fillRect(38,-13,16,8);
  ctx.beginPath(); ctx.moveTo(22,-20); ctx.lineTo(28,-34); ctx.lineTo(34,-19); ctx.fill();
  ctx.strokeStyle='#4c5560'; ctx.lineWidth=6; ctx.beginPath(); ctx.moveTo(-28,-4); ctx.lineTo(-48,-18); ctx.stroke();
  ctx.fillStyle='#ffd250'; ctx.beginPath(); ctx.arc(34,-12,3,0,7); ctx.fill(); ctx.restore();
  ctx.fillStyle='#2a2f3a'; ctx.fillRect(w.x-24,w.y-42,48,6); ctx.fillStyle='#d95f4b'; ctx.fillRect(w.x-24,w.y-42,16*w.hp,6); }
function drawDayCycle(ctx,dayT,s,t){
  const night=Math.max(0,Math.sin(dayT*Math.PI*2-Math.PI/2))*.52; // peaks at midnight
  if(night>0){ ctx.fillStyle=`rgba(10,16,44,${night})`; ctx.fillRect(0,0,1280,720);
    ctx.fillStyle='#fff'; for(let i=0;i<70;i++){ const x=(i*173)%1280,y=(i*97)%330;
      ctx.globalAlpha=night*(0.5+((i*37)%50)/100); ctx.fillRect(x,y,2,2);} ctx.globalAlpha=1; }
  const b=biomeAt(s.x,s.y).name;
  if(b==='Snowcrown'||b==='Pinewood Reach'){ ctx.fillStyle=b==='Snowcrown'?'rgba(255,255,255,.9)':'rgba(180,215,240,.65)';
    for(let i=0;i<110;i++){ const x=(i*131+t*(b==='Snowcrown'?26:150))%1320-20, y=(i*83+t*(b==='Snowcrown'?70:430))%740-10;
      ctx.fillRect(x,y,b==='Snowcrown'?3:2,b==='Snowcrown'?3:11);} }
  if(s.hurt>.4){ ctx.fillStyle='rgba(200,40,30,.18)'; ctx.fillRect(0,0,1280,720); }
}
export function drawMinimap(ctx,s,quest){
  const x=1280-252,y=720-196,w=238,h=182,sc=w/WORLD.w;
  ctx.save(); ctx.fillStyle='rgba(12,16,24,.88)'; ctx.fillRect(x-6,y-28,w+12,h+36);
  ctx.strokeStyle='#c9a45c'; ctx.strokeRect(x-6,y-28,w+12,h+36);
  ctx.fillStyle='#ffd98a'; ctx.font='700 14px Georgia'; ctx.textAlign='left'; ctx.fillText('ATLAS · M for full map',x,y-10);
  for(const b of BIOMES){ ctx.fillStyle=b.ground; ctx.fillRect(x+b.x*sc,y+b.y*sc,b.w*sc,b.h*sc); }
  ctx.fillStyle='#ffe9b0'; for(const l of LANDMARKS){ ctx.beginPath(); ctx.arc(x+l.x*sc,y+l.y*sc,3,0,7); ctx.fill(); }
  if(quest){ ctx.fillStyle='#ffd250'; star(ctx,x+quest.target.x*sc,y+quest.target.y*sc,9); }
  ctx.fillStyle='#ff5a3c'; ctx.beginPath(); ctx.arc(x+s.x*sc,y+s.y*sc,5.5,0,7); ctx.fill();
  ctx.strokeStyle='#fff'; ctx.lineWidth=2; ctx.stroke(); ctx.restore();
}
export function drawAtlas(ctx,s,quest){
  ctx.fillStyle='rgba(8,11,18,.92)'; ctx.fillRect(0,0,1280,720);
  const x=150,y=86,w=980,h=548,sc=w/WORLD.w;
  ctx.fillStyle='#ffd98a'; ctx.font='700 34px Georgia'; ctx.textAlign='center';
  ctx.fillText('The Emberfall Atlas — five biomes, twelve landmarks',640,52);
  for(const b of BIOMES){ ctx.fillStyle=b.ground; ctx.fillRect(x+b.x*sc,y+b.y*sc,b.w*sc,b.h*sc);
    ctx.fillStyle='rgba(10,14,20,.75)'; ctx.font='700 16px Georgia';
    ctx.fillText(b.name,x+(b.x+b.w/2)*sc,y+(b.y+44)*sc+16); }
  ctx.strokeStyle='#3f8fb0'; ctx.lineWidth=7; ctx.beginPath();
  RIVER.forEach((p,i)=> i?ctx.lineTo(x+p.x*sc,y+p.y*sc):ctx.moveTo(x+p.x*sc,y+p.y*sc)); ctx.stroke();
  for(const l of LANDMARKS){ ctx.fillStyle=s.visited.has(l.id)?'#ffe98a':'#9aa6b2';
    ctx.beginPath(); ctx.arc(x+l.x*sc,y+l.y*sc,6,0,7); ctx.fill();
    ctx.fillStyle='#fff'; ctx.font='13px Georgia'; ctx.fillText(l.name,x+l.x*sc,y+l.y*sc-11); }
  if(quest){ ctx.strokeStyle='#ffd250'; ctx.lineWidth=3; ctx.setLineDash([8,7]); ctx.beginPath();
    ctx.moveTo(x+s.x*sc,y+s.y*sc); ctx.lineTo(x+quest.target.x*sc,y+quest.target.y*sc); ctx.stroke(); ctx.setLineDash([]);
    star(ctx,x+quest.target.x*sc,y+quest.target.y*sc,14); }
  ctx.fillStyle='#ff5a3c'; ctx.beginPath(); ctx.arc(x+s.x*sc,y+s.y*sc,8,0,7); ctx.fill();
  ctx.strokeStyle='#fff'; ctx.lineWidth=2.5; ctx.stroke();
  ctx.fillStyle='#f3e9d2'; ctx.font='16px Georgia';
  ctx.fillText(`Visited ${s.visited.size}/12 landmarks · ${s.shards}/40 shards · gold star = quest target · M to close`,640,686);
}
export function drawWin(ctx,s){
  ctx.fillStyle='rgba(8,11,18,.72)'; ctx.fillRect(0,0,1280,720);
  ctx.fillStyle='#ffd98a'; ctx.font='700 52px Georgia'; ctx.textAlign='center';
  ctx.fillText('THE SKY BEACON BURNS AGAIN',640,300);
  ctx.fillStyle='#f3e9d2'; ctx.font='21px Georgia';
  ctx.fillText(`Crossing complete — ${s.visited.size}/12 landmarks charted, ${s.shards}/40 star-shards gathered.`,640,352);
  ctx.fillText('Every harbor answers. Press R to roam on, or keep exploring the atlas.',640,392);
}
