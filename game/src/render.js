// Emberfall Vale — canvas renderer: layered terrain, roads, water, seeded
// forest, landmark silhouettes with height, the traveller and her sky-skiff,
// day-cycle light, weather, and the route line that pulls you forward.
import { WORLD, DISTRICTS, LANDMARKS, ROADS, LAKES, RIVER, HOUSES } from './world-data.js';

// Deterministic scatter so the forest is the same vale every visit.
export function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
const rng = seeded(20261224);
export const TREES = [];
for (let i = 0; i < 900; i++) {
  const x = 60 + rng() * (WORLD.w - 120), y = 60 + rng() * (WORLD.h - 120);
  const forest = Math.hypot(x - 520, y - 520) < 640 || rng() < 0.22;
  const inLake = LAKES.some(l => ((x - l.x) / l.rx) ** 2 + ((y - l.y) / l.ry) ** 2 < 1.15);
  const inTown = Math.hypot(x - 1600, y - 1150) < 330;
  if (forest && !inLake && !inTown) TREES.push({ x, y, s: 0.7 + rng() * 0.9, hue: rng() });
}
export const FLOWERS = [];
for (let i = 0; i < 500; i++) {
  FLOWERS.push({ x: rng() * WORLD.w, y: rng() * WORLD.h, c: ['#ffd166', '#ef476f', '#f8f4ec', '#c77dff'][i % 4] });
}
export const ROCKS = [];
for (let i = 0; i < 160; i++) {
  const x = 2200 + rng() * 950, y = 1250 + rng() * 1050;
  ROCKS.push({ x, y, s: 8 + rng() * 30 });
}

function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill();
}
function shadow(ctx, x, y, rx, ry) { ellipse(ctx, x, y, rx, ry, 'rgba(20,30,20,.28)'); }

// Ground: district washes over a meadow base, speckle, flowers, roads, water.
export function drawGround(ctx, cam, t) {
  ctx.fillStyle = '#79a05c'; ctx.fillRect(cam.x - 40, cam.y - 40, cam.w + 80, cam.h + 80);
  for (const d of DISTRICTS) {
    const g = ctx.createRadialGradient(d.x, d.y, 40, d.x, d.y, d.r);
    g.addColorStop(0, d.ground); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.55; ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  }
  for (const f of FLOWERS) {
    if (f.x < cam.x - 20 || f.x > cam.x + cam.w + 20 || f.y < cam.y - 20 || f.y > cam.y + cam.h + 20) continue;
    ctx.fillStyle = f.c; ctx.fillRect(f.x, f.y, 4, 4);
  }
  // Roads: pale packed earth with a darker worn centre.
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const pass of [[30, '#cbb98a'], [20, '#dcc99b']]) {
    ctx.strokeStyle = pass[1]; ctx.lineWidth = pass[0];
    for (const road of ROADS) {
      ctx.beginPath(); ctx.moveTo(road[0][0], road[0][1]);
      for (const p of road.slice(1)) ctx.lineTo(p[0], p[1]);
      ctx.stroke();
    }
  }
  // River with moving sparkle, then lakes with a shore ring.
  ctx.strokeStyle = '#5aa9c9'; ctx.lineWidth = 34;
  ctx.beginPath(); ctx.moveTo(RIVER[0][0], RIVER[0][1]);
  for (const p of RIVER.slice(1)) ctx.lineTo(p[0], p[1]);
  ctx.stroke();
  for (const l of LAKES) {
    ellipse(ctx, l.x, l.y, l.rx + 16, l.ry + 14, '#e3d3a1');
    const g = ctx.createRadialGradient(l.x - 60, l.y - 50, 30, l.x, l.y, l.rx);
    g.addColorStop(0, '#8fd0e8'); g.addColorStop(1, '#3f7fa8');
    ellipse(ctx, l.x, l.y, l.rx, l.ry, g);
    ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      const yy = l.y - l.ry * 0.6 + i * l.ry * 0.3;
      const xx = l.x + Math.sin(t * 0.001 + i * 1.7) * 40;
      ctx.beginPath(); ctx.moveTo(xx - 70, yy); ctx.lineTo(xx + 70, yy); ctx.stroke();
    }
  }
  for (const r of ROCKS) {
    if (r.x < cam.x - 60 || r.x > cam.x + cam.w + 60 || r.y < cam.y - 60 || r.y > cam.y + cam.h + 60) continue;
    shadow(ctx, r.x + 6, r.y + 8, r.s, r.s * 0.4);
    ctx.fillStyle = '#9a948a';
    ctx.beginPath(); ctx.moveTo(r.x - r.s, r.y + r.s * 0.5); ctx.lineTo(r.x - r.s * 0.3, r.y - r.s);
    ctx.lineTo(r.x + r.s * 0.7, r.y - r.s * 0.6); ctx.lineTo(r.x + r.s, r.y + r.s * 0.5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.18)';
    ctx.beginPath(); ctx.moveTo(r.x - r.s * 0.3, r.y - r.s); ctx.lineTo(r.x + r.s * 0.7, r.y - r.s * 0.6);
    ctx.lineTo(r.x, r.y + r.s * 0.2); ctx.closePath(); ctx.fill();
  }
}

export function drawTree(ctx, tr, t) {
  const sway = Math.sin(t * 0.0012 + tr.x * 0.01) * 2;
  shadow(ctx, tr.x + 10 * tr.s, tr.y + 6, 26 * tr.s, 9 * tr.s);
  ctx.fillStyle = '#6b4a2f'; ctx.fillRect(tr.x - 4 * tr.s, tr.y - 26 * tr.s, 8 * tr.s, 28 * tr.s);
  const greens = ['#2e6b34', '#3c7f42', '#4c9150'];
  for (let i = 0; i < 3; i++) {
    const w = (34 - i * 8) * tr.s, yy = tr.y - (30 + i * 26) * tr.s;
    ctx.fillStyle = greens[(i + (tr.hue > 0.6 ? 1 : 0)) % 3];
    ctx.beginPath(); ctx.moveTo(tr.x - w + sway * i * 0.4, yy);
    ctx.lineTo(tr.x + sway * (i + 1) * 0.4, yy - 44 * tr.s); ctx.lineTo(tr.x + w + sway * i * 0.4, yy);
    ctx.closePath(); ctx.fill();
  }
}

export function drawHouse(ctx, h, night) {
  const [x, y, w, d, roof] = h;
  shadow(ctx, x + w / 2 + 12, y + d + 10, w * 0.62, 14);
  ctx.fillStyle = '#efe3c8'; ctx.fillRect(x, y, w, d);
  ctx.fillStyle = 'rgba(0,0,0,.10)'; ctx.fillRect(x, y + d - 14, w, 14);
  ctx.fillStyle = roof;
  ctx.beginPath(); ctx.moveTo(x - 12, y + 6); ctx.lineTo(x + w / 2, y - d * 0.72);
  ctx.lineTo(x + w + 12, y + 6); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.16)';
  ctx.beginPath(); ctx.moveTo(x + w / 2, y - d * 0.72); ctx.lineTo(x + w + 12, y + 6);
  ctx.lineTo(x + w / 2, y + 6); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7a5a3a'; ctx.fillRect(x + w - 26, y - d * 0.72 + 8, 14, 30);
  ctx.fillStyle = '#5d4030'; ctx.fillRect(x + w / 2 - 11, y + d - 38, 22, 38);
  ctx.fillStyle = night > 0.35 ? '#ffd166' : '#9fc6d8';
  ctx.fillRect(x + 14, y + 22, 18, 20); ctx.fillRect(x + w - 32, y + 22, 18, 20);
  if (night > 0.35) {
    const g = ctx.createRadialGradient(x + w / 2, y + d, 4, x + w / 2, y + d, 90);
    g.addColorStop(0, 'rgba(255,190,90,.35)'); g.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x + w / 2, y + d, 90, 0, Math.PI * 2); ctx.fill();
  }
}

// Landmark silhouettes: tall, named in-world, readable from far off.
export function drawLandmark(ctx, lm, state, t) {
  const { x, y, kind } = lm;
  shadow(ctx, x + 16, y + 10, 54, 15);
  ctx.save(); ctx.translate(x, y);
  if (kind === 'beacon') {
    ctx.fillStyle = '#8d8578';
    ctx.beginPath(); ctx.moveTo(-30, 0); ctx.lineTo(-16, -150); ctx.lineTo(16, -150); ctx.lineTo(30, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#a89e8d'; ctx.fillRect(-22, -168, 44, 20);
    const lit = state.lit.has(lm.id);
    const flick = 0.85 + Math.sin(t * 0.01 + x) * 0.15;
    if (lit) {
      const g = ctx.createRadialGradient(0, -185, 4, 0, -185, 190);
      g.addColorStop(0, `rgba(255,190,80,${0.75 * flick})`); g.addColorStop(1, 'rgba(255,140,40,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -185, 190, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffdf8a';
      ctx.beginPath(); ctx.moveTo(-13, -168); ctx.quadraticCurveTo(0, -228 * flick, 13, -168); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ff9a3c';
      ctx.beginPath(); ctx.moveTo(-7, -168); ctx.quadraticCurveTo(0, -202 * flick, 7, -168); ctx.closePath(); ctx.fill();
    } else {
      ctx.fillStyle = '#4a4238'; ctx.beginPath(); ctx.arc(0, -176, 11, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,220,150,.9)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, -176, 20 + Math.sin(t * 0.004) * 4, 0, Math.PI * 2); ctx.stroke();
    }
  } else if (kind === 'tower') {
    ctx.fillStyle = '#cbbfa5'; ctx.fillRect(-30, -210, 60, 210);
    ctx.fillStyle = '#8a4b3a';
    ctx.beginPath(); ctx.moveTo(-42, -210); ctx.lineTo(0, -292); ctx.lineTo(42, -210); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fdf6e0'; ctx.beginPath(); ctx.arc(0, -168, 24, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#5d4030'; ctx.lineWidth = 3; ctx.stroke();
    const a = t * 0.0002;
    ctx.beginPath(); ctx.moveTo(0, -168); ctx.lineTo(Math.sin(a) * 16, -168 - Math.cos(a) * 16);
    ctx.moveTo(0, -168); ctx.lineTo(Math.sin(a * 12) * 20, -168 - Math.cos(a * 12) * 20); ctx.stroke();
    ctx.fillStyle = '#ffd166'; ctx.fillRect(-9, -96, 18, 26); ctx.fillRect(-9, -48, 18, 26);
  } else if (kind === 'mill') {
    ctx.fillStyle = '#e8dcc0';
    ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(-22, -130); ctx.lineTo(22, -130); ctx.lineTo(34, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8a4b3a';
    ctx.beginPath(); ctx.moveTo(-30, -130); ctx.lineTo(0, -172); ctx.lineTo(30, -130); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.translate(0, -118); ctx.rotate(t * 0.00045);
    ctx.fillStyle = 'rgba(253,246,224,.92)';
    for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.fillRect(-7, -96, 14, 92); }
    ctx.restore();
    ctx.fillStyle = '#5d4030'; ctx.beginPath(); ctx.arc(0, -118, 9, 0, Math.PI * 2); ctx.fill();
  } else if (kind === 'falls') {
    ctx.fillStyle = '#7d7668';
    ctx.beginPath(); ctx.moveTo(-120, 0); ctx.lineTo(-70, -170); ctx.lineTo(80, -190); ctx.lineTo(130, 0); ctx.closePath(); ctx.fill();
    const g = ctx.createLinearGradient(0, -185, 0, 10);
    g.addColorStop(0, '#cfeefc'); g.addColorStop(1, '#5aa9c9');
    ctx.fillStyle = g; ctx.fillRect(-26, -185, 52, 195);
    ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      const xx = -18 + i * 12, off = (t * 0.25 + i * 47) % 190;
      ctx.beginPath(); ctx.moveTo(xx, -185 + off); ctx.lineTo(xx, -150 + off); ctx.stroke();
    }
    ellipse(ctx, 0, 16, 78, 20, 'rgba(200,238,252,.8)');
    ctx.strokeStyle = 'rgba(255,180,200,.55)'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(0, 0, 105, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  } else if (kind === 'shrine') {
    ctx.fillStyle = '#e8dcc0'; ctx.fillRect(-52, -14, 104, 14);
    for (const px of [-44, -16, 16, 44]) { ctx.fillStyle = '#f4ecd8'; ctx.fillRect(px - 6, -92, 12, 80); }
    ctx.fillStyle = '#c96f4a';
    ctx.beginPath(); ctx.moveTo(-66, -92); ctx.lineTo(0, -140); ctx.lineTo(66, -92); ctx.closePath(); ctx.fill();
    const g = ctx.createRadialGradient(0, -52, 2, 0, -52, 70);
    g.addColorStop(0, 'rgba(255,220,140,.9)'); g.addColorStop(1, 'rgba(255,220,140,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -52, 70, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffdf8a'; ctx.beginPath(); ctx.arc(0, -52, 9, 0, Math.PI * 2); ctx.fill();
  } else if (kind === 'stones') {
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2, sx = Math.cos(a) * 74, sy = Math.sin(a) * 34;
      const hgt = 52 + (i % 3) * 22;
      ctx.fillStyle = i % 2 ? '#98917f' : '#aaa28d';
      ctx.fillRect(sx - 13, sy - hgt, 26, hgt);
      ctx.fillStyle = 'rgba(255,255,255,.15)'; ctx.fillRect(sx - 13, sy - hgt, 9, hgt);
    }
    ctx.strokeStyle = 'rgba(180,160,255,.5)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, 0, 74, 34, 0, 0, Math.PI * 2); ctx.stroke();
  } else if (kind === 'lighthouse') {
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? '#e4572e' : '#fdf6e0';
      const w0 = 30 - i * 3.4;
      ctx.beginPath(); ctx.moveTo(-w0, -i * 38); ctx.lineTo(-w0 + 3.4, -(i + 1) * 38);
      ctx.lineTo(w0 - 3.4, -(i + 1) * 38); ctx.lineTo(w0, -i * 38); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#33415c'; ctx.fillRect(-20, -212, 40, 24);
    const beam = t * 0.0006;
    ctx.save(); ctx.translate(0, -200); ctx.rotate(beam);
    const bg = ctx.createLinearGradient(0, 0, 330, 0);
    bg.addColorStop(0, 'rgba(255,230,150,.55)'); bg.addColorStop(1, 'rgba(255,230,150,0)');
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(330, -42); ctx.lineTo(330, 42); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#ffdf8a'; ctx.beginPath(); ctx.arc(0, -200, 10, 0, Math.PI * 2); ctx.fill();
  } else if (kind === 'observatory') {
    ctx.fillStyle = '#d8cdb2'; ctx.fillRect(-56, -84, 112, 84);
    ctx.fillStyle = '#4a5a7a';
    ctx.beginPath(); ctx.arc(0, -84, 58, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#2e3a52'; ctx.lineWidth = 13;
    ctx.beginPath(); ctx.moveTo(6, -118); ctx.lineTo(74, -186); ctx.stroke();
    ctx.fillStyle = '#ffd166'; ctx.fillRect(-34, -52, 18, 24); ctx.fillRect(18, -52, 18, 24);
    ctx.fillStyle = '#fdf6e0';
    for (let i = 0; i < 7; i++) ctx.fillRect(-50 + i * 16, -196 - (i % 3) * 14, 3, 3);
  } else if (kind === 'arch') {
    ctx.fillStyle = '#b8ab8d'; ctx.fillRect(-78, -128, 30, 128); ctx.fillRect(48, -128, 30, 128);
    ctx.beginPath(); ctx.arc(0, -128, 78, Math.PI, 0); ctx.lineTo(48, -128);
    ctx.arc(0, -128, 48, 0, Math.PI, true); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c96f4a'; ctx.fillRect(-84, -140, 168, 14);
    ctx.fillStyle = '#ffdf8a';
    for (const px of [-63, 0, 63]) { ctx.beginPath(); ctx.arc(px, -108, 6, 0, Math.PI * 2); ctx.fill(); }
  } else if (kind === 'ruin') {
    ctx.fillStyle = '#a39a86';
    ctx.fillRect(-70, -96, 22, 96); ctx.fillRect(48, -70, 22, 70); ctx.fillRect(-70, -110, 140, 18);
    ctx.beginPath(); ctx.moveTo(-70, -110); ctx.lineTo(0, -158); ctx.lineTo(38, -110); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6b8f71';
    for (let i = 0; i < 8; i++) ctx.fillRect(-66 + i * 17, -100 + (i % 3) * 26, 12, 20);
    ellipse(ctx, 0, 8, 86, 16, 'rgba(90,160,180,.55)');
  }
  ctx.restore();
  // Name plate so screenshots read as a named, countable world.
  ctx.font = 'bold 17px Georgia, serif'; ctx.textAlign = 'center';
  const label = (state.found.has(lm.id) ? '◆ ' : '◇ ') + lm.name;
  const w = ctx.measureText(label).width + 22;
  ctx.fillStyle = 'rgba(16,20,34,.72)';
  ctx.beginPath(); ctx.roundRect(x - w / 2, y + 16, w, 27, 8); ctx.fill();
  ctx.fillStyle = '#f3e9d2'; ctx.fillText(label, x, y + 35);
}

export function drawShard(ctx, s, t) {
  if (s.taken) return;
  const bob = Math.sin(t * 0.004 + s.x) * 5;
  const g = ctx.createRadialGradient(s.x, s.y - 18 + bob, 2, s.x, s.y - 18 + bob, 42);
  g.addColorStop(0, 'rgba(255,170,60,.85)'); g.addColorStop(1, 'rgba(255,120,40,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(s.x, s.y - 18 + bob, 42, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffb347';
  ctx.save(); ctx.translate(s.x, s.y - 18 + bob); ctx.rotate(Math.sin(t * 0.003 + s.y) * 0.3);
  ctx.beginPath(); ctx.moveTo(0, -17); ctx.lineTo(10, 0); ctx.lineTo(0, 17); ctx.lineTo(-10, 0);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffe3a3';
  ctx.beginPath(); ctx.moveTo(0, -17); ctx.lineTo(10, 0); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
  ctx.restore();
}

export function drawNpc(ctx, npc, t) {
  shadow(ctx, npc.x + 6, npc.y + 4, 17, 6);
  const bob = Math.sin(t * 0.003 + npc.x) * 1.6;
  ctx.fillStyle = npc.color;
  ctx.beginPath(); ctx.moveTo(npc.x - 13, npc.y); ctx.lineTo(npc.x - 8, npc.y - 34 + bob);
  ctx.lineTo(npc.x + 8, npc.y - 34 + bob); ctx.lineTo(npc.x + 13, npc.y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2c99a'; ctx.beginPath(); ctx.arc(npc.x, npc.y - 44 + bob, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4a3428'; ctx.beginPath(); ctx.arc(npc.x, npc.y - 49 + bob, 10, Math.PI, 0); ctx.fill();
  ctx.font = 'bold 14px Georgia, serif'; ctx.textAlign = 'center';
  const w = ctx.measureText(npc.name).width + 16;
  ctx.fillStyle = 'rgba(16,20,34,.7)';
  ctx.beginPath(); ctx.roundRect(npc.x - w / 2, npc.y - 82, w, 22, 7); ctx.fill();
  ctx.fillStyle = '#ffe9b8'; ctx.fillText(npc.name, npc.x, npc.y - 66);
  ctx.fillStyle = '#ffd166'; ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('!', npc.x, npc.y - 90 + Math.sin(t * 0.005) * 3);
}

export function drawWolf(ctx, w, t) {
  shadow(ctx, w.x + 8, w.y + 5, 26, 8);
  const run = w.moving ? Math.sin(t * 0.02 + w.x) * 5 : 0;
  ctx.save(); ctx.translate(w.x, w.y); ctx.scale(w.face, 1);
  ctx.strokeStyle = '#3d3d4a'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (const [lx, ph] of [[-16, 0], [-8, 2], [14, 1], [20, 3]]) {
    ctx.beginPath(); ctx.moveTo(lx, -14); ctx.lineTo(lx + Math.sin(t * 0.02 + ph) * (w.moving ? 7 : 0), 0); ctx.stroke();
  }
  ctx.fillStyle = '#55556a'; ellipse(ctx, 0, -22 + run * 0.2, 30, 15, '#55556a');
  ctx.fillStyle = '#6a6a82'; ellipse(ctx, -2, -27 + run * 0.2, 24, 11, '#6a6a82');
  ctx.fillStyle = '#55556a';
  ctx.beginPath(); ctx.moveTo(22, -30); ctx.lineTo(44, -22); ctx.lineTo(24, -14); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(18, -34); ctx.lineTo(24, -48); ctx.lineTo(30, -34); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#55556a'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(-28, -26); ctx.quadraticCurveTo(-46, -34, -50, -18 + run); ctx.stroke();
  ctx.fillStyle = '#ffcf5c'; ctx.beginPath(); ctx.arc(30, -27, 3.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  if (w.hp < 3) {
    ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(w.x - 22, w.y - 62, 44, 7);
    ctx.fillStyle = '#e4572e'; ctx.fillRect(w.x - 21, w.y - 61, 42 * (w.hp / 3), 5);
  }
}

// The traveller on foot, and the sky-skiff she mounts with F.
export function drawPlayer(ctx, p, t) {
  if (p.mounted) {
    const hover = Math.sin(t * 0.004) * 5;
    shadow(ctx, p.x + 14, p.y + 26, 58, 15);
    ctx.save(); ctx.translate(p.x, p.y - 34 + hover); ctx.rotate(p.tilt);
    ctx.fillStyle = '#8a5a3b';
    ctx.beginPath(); ctx.moveTo(-62, 0); ctx.quadraticCurveTo(0, 34, 66, -6);
    ctx.lineTo(52, -22); ctx.quadraticCurveTo(0, 8, -48, -20); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c98a4b'; ctx.fillRect(-52, -24, 108, 9);
    ctx.strokeStyle = '#6b4a2f'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(0, -104); ctx.stroke();
    const billow = Math.sin(t * 0.006) * 9;
    ctx.fillStyle = '#f3e9d2';
    ctx.beginPath(); ctx.moveTo(2, -102); ctx.quadraticCurveTo(58 + billow, -66, 4, -26); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e4572e';
    ctx.beginPath(); ctx.moveTo(2, -102); ctx.quadraticCurveTo(30 + billow * 0.6, -80, 3, -58); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(60, -14, 7, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    drawTraveller(ctx, p, t, p.y - 52 + hover, true);
    // Ember wake.
    for (let i = 0; i < 6; i++) {
      const wx = p.x - p.vx * i * 2.4, wy = p.y - 20 - p.vy * i * 2.4 + Math.sin(t * 0.01 + i) * 4;
      ctx.fillStyle = `rgba(255,${150 + i * 12},60,${0.5 - i * 0.07})`;
      ctx.beginPath(); ctx.arc(wx, wy, 5 - i * 0.5, 0, Math.PI * 2); ctx.fill();
    }
    return;
  }
  shadow(ctx, p.x + 8, p.y + 5, 19, 7);
  drawTraveller(ctx, p, t, p.y, false);
  if (p.swing > 0) {
    const a = p.aim + (0.5 - p.swing / 0.28) * 1.9;
    ctx.strokeStyle = 'rgba(230,240,255,.9)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(p.x + Math.cos(a) * 16, p.y - 26 + Math.sin(a) * 16);
    ctx.lineTo(p.x + Math.cos(a) * 58, p.y - 26 + Math.sin(a) * 58); ctx.stroke();
    ctx.strokeStyle = 'rgba(160,200,255,.35)'; ctx.lineWidth = 14;
    ctx.beginPath(); ctx.arc(p.x, p.y - 26, 46, a - 0.5, a); ctx.stroke();
  }
}

function drawTraveller(ctx, p, t, baseY, seated) {
  const step = p.moving && !seated ? Math.sin(t * 0.016) * 7 : 0;
  ctx.save(); ctx.translate(p.x, baseY);
  if (!seated) {
    ctx.strokeStyle = '#33415c'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-5, -20); ctx.lineTo(-5 + step, 0);
    ctx.moveTo(5, -20); ctx.lineTo(5 - step, 0); ctx.stroke();
  }
  // Cloak, tunic, scarf, hair — one readable silhouette.
  ctx.fillStyle = '#7a3b4f';
  ctx.beginPath(); ctx.moveTo(-15, -6); ctx.lineTo(-10, -46); ctx.lineTo(10, -46); ctx.lineTo(15, -6);
  ctx.quadraticCurveTo(0, 2, -15, -6); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2e7d6b'; ctx.fillRect(-10, -46, 20, 26);
  ctx.fillStyle = '#e8b34b'; ctx.fillRect(-10, -24, 20, 5);
  ctx.strokeStyle = '#f2c99a'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  const armSwing = p.moving && !seated ? Math.sin(t * 0.016) * 6 : 0;
  ctx.beginPath(); ctx.moveTo(-11, -42); ctx.lineTo(-17, -22 + armSwing);
  ctx.moveTo(11, -42); ctx.lineTo(17, -22 - armSwing); ctx.stroke();
  ctx.fillStyle = '#f2c99a'; ctx.beginPath(); ctx.arc(0, -56, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a4b2a';
  ctx.beginPath(); ctx.arc(0, -60, 11.5, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.fillRect(-12, -62, 5, 22);
  ctx.fillStyle = '#e4572e'; ctx.fillRect(-9, -48, 18, 6);
  ctx.restore();
}

// Dotted route to the active objective, plus an edge arrow when off-screen.
export function drawRoute(ctx, from, to, cam, t) {
  ctx.save();
  ctx.strokeStyle = 'rgba(255,209,102,.85)'; ctx.lineWidth = 4;
  ctx.setLineDash([2, 16]); ctx.lineDashOffset = -t * 0.03; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(from.x, from.y - 10); ctx.lineTo(to.x, to.y - 10); ctx.stroke();
  ctx.setLineDash([]);
  const pulse = 26 + Math.sin(t * 0.006) * 6;
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(to.x, to.y - 10, pulse, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.moveTo(to.x, to.y - 78 - Math.sin(t * 0.006) * 6);
  ctx.lineTo(to.x - 13, to.y - 104 - Math.sin(t * 0.006) * 6);
  ctx.lineTo(to.x + 13, to.y - 104 - Math.sin(t * 0.006) * 6); ctx.closePath(); ctx.fill();
  ctx.restore();
}

// Day-cycle wash, stars, rain and vignette — light as a system, not a filter.
export function drawAtmosphere(ctx, view, state, t) {
  const { night, rain } = state;
  if (night > 0.02) {
    ctx.fillStyle = `rgba(14,18,48,${night * 0.52})`;
    ctx.fillRect(0, 0, view.w, view.h);
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    const sr = seeded(77);
    for (let i = 0; i < 90; i++) {
      const sx = sr() * view.w, sy = sr() * view.h * 0.6;
      ctx.globalAlpha = night * (0.4 + 0.6 * Math.abs(Math.sin(t * 0.001 + i)));
      ctx.fillRect(sx, sy, 2.4, 2.4);
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#f6efdc'; ctx.beginPath(); ctx.arc(view.w - 130, 92, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(14,18,48,.85)'; ctx.beginPath(); ctx.arc(view.w - 114, 84, 26, 0, Math.PI * 2); ctx.fill();
  }
  if (state.dusk > 0.02) {
    const g = ctx.createLinearGradient(0, 0, 0, view.h);
    g.addColorStop(0, `rgba(255,140,70,${state.dusk * 0.20})`);
    g.addColorStop(1, `rgba(120,60,140,${state.dusk * 0.14})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, view.w, view.h);
  }
  if (rain > 0.02) {
    ctx.strokeStyle = `rgba(180,210,240,${rain * 0.55})`; ctx.lineWidth = 1.6;
    ctx.beginPath();
    const rr = seeded(9);
    for (let i = 0; i < 220; i++) {
      const rx = (rr() * (view.w + 200) + t * 0.35) % (view.w + 200) - 100;
      const ry = (rr() * view.h + t * 0.85) % view.h;
      ctx.moveTo(rx, ry); ctx.lineTo(rx - 7, ry + 20);
    }
    ctx.stroke();
    ctx.fillStyle = `rgba(60,80,110,${rain * 0.16})`; ctx.fillRect(0, 0, view.w, view.h);
  }
  const v = ctx.createRadialGradient(view.w / 2, view.h / 2, view.h * 0.42, view.w / 2, view.h / 2, view.h * 0.95);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(8,10,20,.38)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, view.w, view.h);
}

export { LANDMARKS, HOUSES };
