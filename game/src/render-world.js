/* Aurelion Wilds — world renderer: 9 painted regions, roads, river and
   lakes, 18 tall landmarks, forests, the Warden, drake, foes and wyrms. */
import { WORLD, REGIONS, LANDMARKS, hash2 } from './data.js';

export const ROADS = [
  [[2850, 2500], [3200, 2320], [3300, 2050], [3560, 1930]],
  [[2850, 2500], [3750, 2750], [4300, 2650], [4700, 2900], [5350, 2400]],
  [[2850, 2500], [2650, 3400], [2650, 4450], [3200, 3950], [4300, 4000], [5350, 4000]],
  [[3300, 2050], [3200, 1300], [3200, 750], [2600, 1150]],
  [[3200, 750], [2100, 800], [1050, 700], [1650, 1250]],
  [[3200, 750], [4300, 800], [5350, 800], [4700, 1250]],
  [[2850, 2500], [2000, 2450], [1000, 2350], [1600, 2850]],
  [[1000, 2350], [1050, 3400], [1050, 3950], [1650, 4450]],
  [[5350, 2400], [5400, 3200], [5350, 4000]],
];
export const RIVER = [[2400, 0], [2750, 700], [2550, 1400], [2900, 2050], [2600, 2850], [2950, 3600], [2700, 4800]];
export const LAKES = [
  { x: 1500, y: 2600, rx: 430, ry: 240 }, { x: 4900, y: 3050, rx: 330, ry: 180 },
  { x: 900, y: 1100, rx: 360, ry: 200 }, { x: 5650, y: 4400, rx: 480, ry: 260 },
  { x: 3800, y: 4300, rx: 380, ry: 210 },
];

function ellipse(c, x, y, rx, ry) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 6.283); c.fill(); }
function circle(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill(); }
function poly(c, pts) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.closePath(); c.fill(); }

export function drawTerrain(c, cam, view, t) {
  for (const r of REGIONS) {
    const x = r.x - cam.x, y = r.y - cam.y;
    if (x + r.w < -80 || y + r.h < -80 || x > view.w + 80 || y > view.h + 80) continue;
    const g = c.createLinearGradient(x, y, x + r.w, y + r.h);
    g.addColorStop(0, r.ground); g.addColorStop(1, r.ground2);
    c.fillStyle = g; c.fillRect(x, y, r.w + 2, r.h + 2);
  }
  /* painted ground patches + flowers, deterministic per cell */
  const cell = 130;
  const x0 = Math.max(0, Math.floor(cam.x / cell)), x1 = Math.floor((cam.x + view.w) / cell);
  const y0 = Math.max(0, Math.floor(cam.y / cell)), y1 = Math.floor((cam.y + view.h) / cell);
  for (let gy = y0; gy <= y1; gy++) for (let gx = x0; gx <= x1; gx++) {
    const h = hash2(gx, gy), px = gx * cell - cam.x + h * 70, py = gy * cell - cam.y + hash2(gy, gx) * 70;
    const region = REGIONS[Math.min(2, Math.floor((gy * cell) / 1600)) * 3 + Math.min(2, Math.floor((gx * cell) / 2133))];
    if (h < 0.55) { c.fillStyle = 'rgba(255,255,255,0.07)'; ellipse(c, px, py, 46 + h * 60, 20 + h * 26); }
    else if (h < 0.8) { c.fillStyle = 'rgba(0,0,0,0.08)'; ellipse(c, px, py, 40 + h * 44, 17 + h * 20); }
    if (h > 0.62) {
      c.fillStyle = region.accent;
      for (let i = 0; i < 5; i++) circle(c, px + (hash2(gx * 9 + i, gy) - 0.5) * 90, py + (hash2(gx, gy * 9 + i) - 0.5) * 60, 2.6);
    }
    if (h > 0.3 && h < 0.62) { /* grass tufts */
      c.strokeStyle = 'rgba(20,60,25,0.35)'; c.lineWidth = 2; c.beginPath();
      for (let i = 0; i < 4; i++) { const tx = px + i * 7 - 10; c.moveTo(tx, py); c.lineTo(tx + 3, py - 11 - h * 8); }
      c.stroke();
    }
  }
  /* river + lakes */
  c.lineCap = 'round'; c.lineJoin = 'round';
  c.strokeStyle = '#3d7ea6'; c.lineWidth = 74; c.beginPath();
  RIVER.forEach((p, i) => i ? c.lineTo(p[0] - cam.x, p[1] - cam.y) : c.moveTo(p[0] - cam.x, p[1] - cam.y)); c.stroke();
  c.strokeStyle = '#5fa8c9'; c.lineWidth = 52; c.stroke();
  c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 5;
  c.setLineDash([26, 34]); c.lineDashOffset = -t * 46; c.stroke(); c.setLineDash([]);
  for (const L of LAKES) {
    const x = L.x - cam.x, y = L.y - cam.y;
    if (x < -600 || y < -400 || x > view.w + 600 || y > view.h + 400) continue;
    c.fillStyle = '#c9b078'; ellipse(c, x, y, L.rx + 22, L.ry + 16);
    const g = c.createRadialGradient(x, y, 30, x, y, L.rx);
    g.addColorStop(0, '#7cc4e0'); g.addColorStop(1, '#3d7ea6');
    c.fillStyle = g; ellipse(c, x, y, L.rx, L.ry);
    c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      c.beginPath(); c.ellipse(x, y, L.rx * (0.35 + i * 0.22) + Math.sin(t * 1.6 + i) * 6, L.ry * (0.35 + i * 0.22), 0, 0.4, 2.4); c.stroke();
    }
  }
  /* roads: pale packed earth with darker edge */
  for (const pass of [[46, 'rgba(90,64,38,0.55)'], [36, '#d9bd8a'], [30, '#e6cd9c']]) {
    c.strokeStyle = pass[1]; c.lineWidth = pass[0];
    for (const road of ROADS) {
      c.beginPath();
      road.forEach((p, i) => i ? c.lineTo(p[0] - cam.x, p[1] - cam.y) : c.moveTo(p[0] - cam.x, p[1] - cam.y));
      c.stroke();
    }
  }
  c.strokeStyle = 'rgba(120,88,50,0.5)'; c.lineWidth = 3; c.setLineDash([4, 26]);
  for (const road of ROADS) {
    c.beginPath();
    road.forEach((p, i) => i ? c.lineTo(p[0] - cam.x, p[1] - cam.y) : c.moveTo(p[0] - cam.x, p[1] - cam.y));
    c.stroke();
  }
  c.setLineDash([]);
}

export function drawProps(c, cam, view, t) {
  const cell = 105;
  const x0 = Math.max(0, Math.floor(cam.x / cell)), x1 = Math.floor((cam.x + view.w) / cell);
  const y0 = Math.max(0, Math.floor(cam.y / cell)), y1 = Math.floor((cam.y + view.h) / cell);
  const items = [];
  for (let gy = y0; gy <= y1; gy++) for (let gx = x0; gx <= x1; gx++) {
    const h = hash2(gx * 3.1, gy * 7.7);
    if (h < 0.63) continue;
    const wx = gx * cell + hash2(gx, gy * 3) * 80, wy = gy * cell + hash2(gx * 5, gy) * 80;
    if (LANDMARKS.some(L => Math.hypot(L.x - wx, L.y - wy) < 190)) continue;
    if (LAKES.some(L => Math.abs(L.x - wx) < L.rx && Math.abs(L.y - wy) < L.ry)) continue;
    items.push({ wx, wy, h });
  }
  items.sort((a, b) => a.wy - b.wy);
  for (const it of items) {
    const x = it.wx - cam.x, y = it.wy - cam.y;
    const region = REGIONS[Math.min(2, Math.floor(it.wy / 1600)) * 3 + Math.min(2, Math.floor(it.wx / 2133))];
    if (it.h > 0.9) drawRock(c, x, y, 14 + it.h * 18, region);
    else drawTree(c, x, y, 0.62 + it.h * 0.52, region, t + it.h * 9);
  }
}

function drawTree(c, x, y, s, region, t) {
  c.fillStyle = 'rgba(0,0,0,0.22)'; ellipse(c, x + 14 * s, y + 6 * s, 30 * s, 10 * s);
  c.fillStyle = '#5a4030'; c.fillRect(x - 4 * s, y - 26 * s, 8 * s, 28 * s);
  const sway = Math.sin(t * 1.3) * 2.2 * s;
  const pine = region.id === 'frostmere' || region.id === 'verdant' || region.id === 'murkfen';
  if (pine) {
    for (let i = 0; i < 3; i++) {
      c.fillStyle = i % 2 ? region.tree : shade(region.tree, 26);
      const w = (44 - i * 11) * s, top = y - (46 + i * 30) * s;
      poly(c, [[x - w / 2 + sway * i * 0.4, top + 40 * s], [x + w / 2 + sway * i * 0.4, top + 40 * s], [x + sway * i * 0.4, top]]);
    }
    if (region.id === 'frostmere') { c.fillStyle = 'rgba(255,255,255,0.85)'; poly(c, [[x - 8 * s, y - 96 * s], [x + 8 * s, y - 96 * s], [x, y - 112 * s]]); }
  } else {
    for (const [ox, oy, r] of [[-20, -44, 26], [20, -46, 25], [0, -66, 32], [-8, -84, 22]]) {
      c.fillStyle = shade(region.tree, ox + oy > -60 ? 18 : -8);
      circle(c, x + ox * s + sway, y + oy * s, r * s);
    }
    c.fillStyle = region.accent;
    for (let i = 0; i < 6; i++) circle(c, x + (hash2(x, i) - 0.5) * 56 * s + sway, y - (44 + hash2(i, y) * 48) * s, 3.2 * s);
  }
}

function drawRock(c, x, y, s, region) {
  c.fillStyle = 'rgba(0,0,0,0.2)'; ellipse(c, x + 8, y + 5, s * 1.15, s * 0.36);
  c.fillStyle = region.id === 'cinder' || region.id === 'obsidian' ? '#3a3f52' : '#8d929e';
  poly(c, [[x - s, y], [x - s * 0.4, y - s * 1.25], [x + s * 0.45, y - s * 0.9], [x + s, y]]);
  c.fillStyle = 'rgba(255,255,255,0.28)';
  poly(c, [[x - s * 0.4, y - s * 1.25], [x + s * 0.1, y - s * 0.55], [x - s * 0.55, y - s * 0.3]]);
  if (region.id === 'frostmere') { c.fillStyle = '#ffffff'; poly(c, [[x - s * 0.4, y - s * 1.25], [x - s * 0.05, y - s * 0.95], [x - s * 0.62, y - s * 0.9]]); }
}

export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amt));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt));
  const b = Math.max(0, Math.min(255, (n & 255) + amt));
  return 'rgb(' + r + ',' + g + ',' + b + ')';
}

function house(c, x, y, s, roof, wall) {
  c.fillStyle = 'rgba(0,0,0,0.22)'; ellipse(c, x + 10 * s, y + 6 * s, 52 * s, 15 * s);
  c.fillStyle = wall; c.fillRect(x - 42 * s, y - 52 * s, 84 * s, 54 * s);
  c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(x + 18 * s, y - 52 * s, 24 * s, 54 * s);
  c.fillStyle = roof; poly(c, [[x - 54 * s, y - 50 * s], [x + 54 * s, y - 50 * s], [x, y - 98 * s]]);
  c.fillStyle = shade(roof, -26); poly(c, [[x, y - 98 * s], [x + 54 * s, y - 50 * s], [x + 14 * s, y - 50 * s]]);
  c.fillStyle = '#4a3220'; c.fillRect(x - 10 * s, y - 34 * s, 20 * s, 36 * s);
  c.fillStyle = '#ffd76a'; c.fillRect(x - 32 * s, y - 40 * s, 14 * s, 14 * s); c.fillRect(x + 20 * s, y - 40 * s, 14 * s, 14 * s);
  c.strokeStyle = '#4a3220'; c.lineWidth = 2; c.strokeRect(x - 32 * s, y - 40 * s, 14 * s, 14 * s); c.strokeRect(x + 20 * s, y - 40 * s, 14 * s, 14 * s);
}

export function drawLandmark(c, L, cam, t, lit) {
  const x = L.x - cam.x, y = L.y - cam.y;
  if (x < -320 || y < -420 || x > 1600 || y > 1220) return;
  c.save(); c.translate(x, y);
  if (L.kind === 'beacon') {
    c.fillStyle = 'rgba(0,0,0,0.25)'; ellipse(c, 26, 12, 95, 26);
    c.fillStyle = '#9aa3b5'; poly(c, [[-46, 0], [-30, -210], [30, -210], [46, 0]]);
    c.fillStyle = '#7c8699'; poly(c, [[0, -210], [30, -210], [46, 0], [8, 0]]);
    c.strokeStyle = 'rgba(40,48,66,0.45)'; c.lineWidth = 3;
    for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(-46 + i * 3, -i * 42); c.lineTo(46 - i * 3, -i * 42); c.stroke(); }
    c.fillStyle = '#5a4632'; c.fillRect(-14, -52, 28, 52);
    c.fillStyle = '#ffd76a'; c.fillRect(-24, -168, 15, 22); c.fillRect(10, -140, 15, 22);
    c.fillStyle = '#39415a'; c.fillRect(-44, -228, 88, 20);
    for (let i = -2; i <= 2; i++) c.fillRect(i * 19 - 6, -246, 12, 20);
    const flick = 1 + Math.sin(t * 9) * 0.12;
    const g = c.createRadialGradient(0, -272, 4, 0, -272, lit ? 150 : 78);
    g.addColorStop(0, lit ? 'rgba(255,240,180,0.95)' : 'rgba(255,170,80,0.8)');
    g.addColorStop(0.35, 'rgba(255,150,60,0.45)'); g.addColorStop(1, 'rgba(255,120,40,0)');
    c.fillStyle = g; circle(c, 0, -272, (lit ? 150 : 78) * flick);
    c.fillStyle = '#fff3c4'; poly(c, [[-17, -246], [17, -246], [7, -292 * flick], [-7, -292 * flick]]);
    c.fillStyle = '#ff9a3c'; poly(c, [[-10, -246], [10, -246], [3, -276 * flick], [-3, -276 * flick]]);
    if (lit) {
      c.fillStyle = 'rgba(255,230,160,0.16)';
      poly(c, [[0, -280], [-260, -640], [260, -640]]);
    }
    c.fillStyle = '#c2483d'; poly(c, [[0, -246], [64, -232 + Math.sin(t * 5) * 4], [0, -216]]);
    c.strokeStyle = '#39415a'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -246); c.lineTo(0, -196); c.stroke();
  } else if (L.kind === 'village') {
    house(c, -120, 30, 1.05, '#b5533c', '#f0e2c4'); house(c, 90, 10, 0.9, '#3f6b8a', '#e8dcc0');
    house(c, -10, 95, 1.2, '#8a4a6b', '#f4e8cc'); house(c, 175, 85, 0.8, '#b5533c', '#e8dcc0');
    house(c, -205, 105, 0.75, '#3f6b8a', '#f0e2c4');
    c.fillStyle = '#6b5136'; c.fillRect(-4, -70, 8, 70);
    c.fillStyle = '#ffd76a'; circle(c, 0, -82, 13);
    const g = c.createRadialGradient(0, -82, 2, 0, -82, 66);
    g.addColorStop(0, 'rgba(255,220,140,0.55)'); g.addColorStop(1, 'rgba(255,220,140,0)');
    c.fillStyle = g; circle(c, 0, -82, 66);
  } else if (L.kind === 'windmill') {
    c.fillStyle = 'rgba(0,0,0,0.22)'; ellipse(c, 18, 10, 70, 20);
    c.fillStyle = '#e8dcc0'; poly(c, [[-40, 0], [-26, -170], [26, -170], [40, 0]]);
    c.fillStyle = '#b5533c'; poly(c, [[-36, -168], [36, -168], [0, -216]]);
    c.fillStyle = '#4a3220'; c.fillRect(-12, -46, 24, 46);
    c.fillStyle = '#ffd76a'; c.fillRect(-9, -120, 18, 22);
    c.save(); c.translate(0, -186); c.rotate(t * 0.55);
    for (let i = 0; i < 4; i++) {
      c.rotate(Math.PI / 2);
      c.fillStyle = '#f4ecd8'; poly(c, [[0, 0], [16, -18], [16, -118], [0, -104]]);
      c.strokeStyle = '#8a6a45'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0); c.lineTo(8, -112); c.stroke();
    }
    c.restore();
    c.fillStyle = '#5a4030'; circle(c, 0, -186, 11);
  } else if (L.kind === 'shrine') {
    c.fillStyle = 'rgba(0,0,0,0.2)'; ellipse(c, 10, 8, 80, 22);
    for (const sx of [-58, 58]) { c.fillStyle = '#aeb8c9'; c.fillRect(sx - 11, -120, 22, 120); c.fillStyle = '#8d99b0'; c.fillRect(sx - 16, -134, 32, 16); }
    c.fillStyle = '#7c4a3a'; poly(c, [[-92, -128], [92, -128], [0, -196]]);
    const g = c.createRadialGradient(0, -70, 2, 0, -70, 80);
    g.addColorStop(0, 'rgba(155,231,255,0.75)'); g.addColorStop(1, 'rgba(155,231,255,0)');
    c.fillStyle = g; circle(c, 0, -70, 80);
    c.fillStyle = '#bff1ff'; poly(c, [[0, -118], [17, -70], [0, -26], [-17, -70]]);
    c.fillStyle = '#ffffff'; poly(c, [[0, -100], [8, -70], [0, -44], [-8, -70]]);
  } else if (L.kind === 'eldertree') {
    c.fillStyle = 'rgba(0,0,0,0.25)'; ellipse(c, 30, 14, 150, 34);
    c.fillStyle = '#4f3826'; poly(c, [[-34, 0], [-16, -190], [20, -190], [38, 0]]);
    c.strokeStyle = '#4f3826'; c.lineWidth = 17; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, -150); c.quadraticCurveTo(-110, -210, -165, -190); c.stroke();
    c.beginPath(); c.moveTo(4, -170); c.quadraticCurveTo(115, -235, 175, -205); c.stroke();
    for (const [ox, oy, r] of [[-150, -225, 78], [150, -240, 84], [0, -300, 110], [-70, -275, 82], [80, -285, 86]]) {
      c.fillStyle = shade('#2f7a3a', (ox + oy) % 30); circle(c, ox + Math.sin(t + ox) * 3, oy, r);
    }
    c.fillStyle = '#ffe9a3';
    for (let i = 0; i < 26; i++) circle(c, (hash2(i, 7) - 0.5) * 330, -210 - hash2(3, i) * 150, 3.4);
    c.fillStyle = '#ffd76a'; c.fillRect(-13, -58, 26, 58);
  } else if (L.kind === 'forge') {
    house(c, 0, 20, 1.25, '#39415a', '#6b5136');
    c.fillStyle = '#4a4f5e'; c.fillRect(52, -170, 30, 96);
    for (let i = 0; i < 5; i++) {
      c.fillStyle = 'rgba(220,220,230,' + (0.34 - i * 0.055) + ')';
      circle(c, 67 + Math.sin(t * 1.4 + i * 1.6) * 13 + i * 9, -186 - i * 30 - (t * 22 % 30), 15 + i * 7);
    }
    const g = c.createRadialGradient(-30, -6, 2, -30, -6, 74);
    g.addColorStop(0, 'rgba(255,160,70,0.8)'); g.addColorStop(1, 'rgba(255,120,40,0)');
    c.fillStyle = g; circle(c, -30, -6, 74);
    c.fillStyle = '#ff9a3c'; ellipse(c, -30, -4, 24, 11);
  } else if (L.kind === 'tower') {
    c.fillStyle = 'rgba(0,0,0,0.22)'; ellipse(c, 16, 10, 66, 20);
    c.fillStyle = '#8d99b0'; poly(c, [[-34, 0], [-25, -205], [25, -205], [34, 0]]);
    c.fillStyle = '#6f7c94'; poly(c, [[0, -205], [25, -205], [34, 0], [6, 0]]);
    c.fillStyle = '#39415a'; poly(c, [[-42, -202], [42, -202], [0, -268]]);
    c.fillStyle = '#2c3550'; c.fillRect(-20, -196, 40, 44);
    c.fillStyle = '#ffd76a'; poly(c, [[-14, -158], [14, -158], [8, -186], [-8, -186]]);
    c.fillStyle = '#ffd76a'; c.fillRect(-8, -110, 16, 24);
    c.fillStyle = '#4a3220'; c.fillRect(-12, -44, 24, 44);
  } else if (L.kind === 'oasis') {
    c.fillStyle = '#5fa8c9'; ellipse(c, 0, 26, 150, 52);
    c.fillStyle = '#8fd0e8'; ellipse(c, -16, 18, 108, 34);
    for (let i = 0; i < 9; i++) {
      const px = -190 + i * 47 + (hash2(i, 4) - 0.5) * 30, py = -6 + (hash2(4, i) - 0.5) * 66, s = 0.8 + hash2(i, 9) * 0.5;
      c.strokeStyle = '#7a5a36'; c.lineWidth = 8 * s; c.beginPath();
      c.moveTo(px, py); c.quadraticCurveTo(px + 12 * s, py - 62 * s, px + 26 * s, py - 104 * s); c.stroke();
      c.strokeStyle = '#2f8a4a'; c.lineWidth = 6 * s;
      for (let f = 0; f < 6; f++) {
        const a = -2.7 + f * 0.55;
        c.beginPath(); c.moveTo(px + 26 * s, py - 104 * s);
        c.quadraticCurveTo(px + 26 * s + Math.cos(a) * 44 * s, py - 104 * s + Math.sin(a) * 30 * s - 14,
          px + 26 * s + Math.cos(a) * 72 * s, py - 104 * s + Math.sin(a) * 44 * s + 18);
        c.stroke();
      }
    }
    house(c, 205, 62, 0.72, '#c98a4a', '#f0e2c4');
  } else if (L.kind === 'cottage') {
    house(c, 0, 16, 1.05, '#4a5d8a', '#d8cbb0');
    const g = c.createRadialGradient(0, -108, 2, 0, -108, 92);
    g.addColorStop(0, 'rgba(182,255,158,0.5)'); g.addColorStop(1, 'rgba(182,255,158,0)');
    c.fillStyle = g; circle(c, 0, -108, 92);
    c.fillStyle = '#b6ff9e'; circle(c, 0, -108, 9);
    c.strokeStyle = '#39415a'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -66); c.lineTo(0, -100); c.stroke();
  } else if (L.kind === 'gate') {
    c.fillStyle = 'rgba(0,0,0,0.3)'; ellipse(c, 14, 12, 130, 30);
    for (const sx of [-92, 92]) {
      c.fillStyle = '#262839'; poly(c, [[sx - 34, 0], [sx - 24, -240], [sx + 24, -240], [sx + 34, 0]]);
      c.fillStyle = '#9be7ff'; poly(c, [[sx, -292], [sx + 17, -238], [sx - 17, -238]]);
    }
    c.fillStyle = '#1c1f30'; c.fillRect(-112, -252, 224, 34);
    const g = c.createLinearGradient(0, -220, 0, 0);
    g.addColorStop(0, 'rgba(122,92,255,0.5)'); g.addColorStop(1, 'rgba(155,231,255,0.14)');
    c.fillStyle = g; c.fillRect(-70, -218, 140, 218);
    c.strokeStyle = 'rgba(220,210,255,0.65)'; c.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      c.beginPath();
      c.moveTo(-58 + i * 38, -218);
      c.bezierCurveTo(-30 + i * 38, -150 + Math.sin(t * 2 + i) * 18, -80 + i * 38, -80, -48 + i * 38, 0);
      c.stroke();
    }
  }
  c.restore();
}

export function drawWarden(c, w, cam, t) {
  const x = w.x - cam.x, y = w.y - cam.y + Math.sin(t * 2.2 + w.bob) * 2;
  if (x < -60 || y < -90 || x > 1340 || y > 890) return;
  c.fillStyle = 'rgba(0,0,0,0.25)'; ellipse(c, x + 5, y + 4, 20, 7);
  c.fillStyle = 'hsl(' + w.hue + ',48%,42%)';
  poly(c, [[x - 15, y], [x - 9, y - 40], [x + 9, y - 40], [x + 15, y]]);
  c.fillStyle = '#f0c8a0'; circle(c, x, y - 50, 11);
  c.fillStyle = 'hsl(' + w.hue + ',55%,30%)';
  poly(c, [[x - 14, y - 52], [x + 14, y - 52], [x, y - 78]]);
  c.fillStyle = '#ffd76a'; circle(c, x, y - 34, 4);
  c.font = '700 13px Georgia, serif'; c.textAlign = 'center';
  c.fillStyle = 'rgba(10,12,20,0.62)';
  const tw = c.measureText(w.name).width + 16;
  roundRect(c, x - tw / 2, y - 104, tw, 20, 9); c.fill();
  c.fillStyle = '#ffe9b0'; c.fillText(w.name, x, y - 90);
  c.fillStyle = '#ffd76a'; c.font = '900 17px Georgia, serif';
  c.fillText('!', x, y - 112 + Math.sin(t * 3.4 + w.bob) * 3);
}

export function roundRect(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}

export function drawPlayer(c, p, cam, t) {
  const x = p.x - cam.x, y = p.y - cam.y;
  if (p.mounted) { drawDrake(c, x, y, p, t); return; }
  const bob = p.moving ? Math.abs(Math.sin(p.walk * 11)) * 5 : Math.sin(t * 2.4) * 1.6;
  const lean = p.moving ? Math.cos(p.face) * 4 : 0;
  c.fillStyle = 'rgba(0,0,0,0.3)'; ellipse(c, x + 7, y + 5, 26, 9);
  if (p.hurtT > 0) { c.fillStyle = 'rgba(255,80,60,0.35)'; circle(c, x, y - 34, 40); }
  /* cloak */
  const sway = Math.sin(t * 3.1) * 4 - Math.cos(p.face) * 9;
  c.fillStyle = '#7a2e3d';
  poly(c, [[x - 15 + lean, y - 52 - bob], [x + 15 + lean, y - 52 - bob],
           [x + 21 + sway, y + 2], [x - 21 + sway, y + 2]]);
  c.fillStyle = '#93384a';
  poly(c, [[x - 15 + lean, y - 52 - bob], [x + 2 + lean, y - 52 - bob], [x - 2 + sway, y + 2], [x - 21 + sway, y + 2]]);
  /* tunic + belt */
  c.fillStyle = '#2e5d8a'; poly(c, [[x - 13 + lean, y - 54 - bob], [x + 13 + lean, y - 54 - bob], [x + 10, y - 14 - bob * 0.4], [x - 10, y - 14 - bob * 0.4]]);
  c.fillStyle = '#c9a45c'; c.fillRect(x - 12 + lean * 0.6, y - 30 - bob * 0.6, 24, 6);
  c.fillStyle = '#ffd76a'; circle(c, x + lean * 0.6, y - 44 - bob, 5);
  /* legs */
  c.strokeStyle = '#33394d'; c.lineWidth = 8; c.lineCap = 'round';
  const step = p.moving ? Math.sin(p.walk * 11) * 13 : 0;
  c.beginPath(); c.moveTo(x - 6, y - 16); c.lineTo(x - 7 + step * 0.6, y + 1); c.stroke();
  c.beginPath(); c.moveTo(x + 6, y - 16); c.lineTo(x + 7 - step * 0.6, y + 1); c.stroke();
  /* head + hood */
  c.fillStyle = '#f0c8a0'; circle(c, x + lean, y - 66 - bob, 13);
  c.fillStyle = '#5a4632'; poly(c, [[x - 14 + lean, y - 68 - bob], [x + 14 + lean, y - 68 - bob], [x + lean, y - 92 - bob]]);
  c.fillStyle = '#ffd76a'; circle(c, x + lean, y - 90 - bob, 4);
  c.fillStyle = '#26222a';
  circle(c, x + lean + Math.cos(p.face) * 6 - 4, y - 66 - bob, 2.1);
  circle(c, x + lean + Math.cos(p.face) * 6 + 4, y - 66 - bob, 2.1);
  /* sword arm */
  const swing = p.swingT > 0 ? (0.22 - p.swingT) / 0.22 : 0;
  const ang = p.swingT > 0 ? p.swingDir - 1.5 + swing * 2.6 : p.face + 0.75;
  const hx = x + Math.cos(ang) * 22 + lean, hy = y - 42 - bob + Math.sin(ang) * 16;
  c.strokeStyle = '#2e5d8a'; c.lineWidth = 8;
  c.beginPath(); c.moveTo(x + lean, y - 48 - bob); c.lineTo(hx, hy); c.stroke();
  c.strokeStyle = '#e8eef7'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(hx, hy); c.lineTo(hx + Math.cos(ang) * 44, hy + Math.sin(ang) * 40); c.stroke();
  c.strokeStyle = '#ffd76a'; c.lineWidth = 4;
  c.beginPath();
  c.moveTo(hx + Math.cos(ang + 1.57) * 8, hy + Math.sin(ang + 1.57) * 8);
  c.lineTo(hx - Math.cos(ang + 1.57) * 8, hy - Math.sin(ang + 1.57) * 8);
  c.stroke();
  if (p.swingT > 0) {
    c.fillStyle = 'rgba(190,230,255,0.4)';
    c.beginPath(); c.moveTo(x, y - 40);
    c.arc(x, y - 40, 92, p.swingDir - 1.5, p.swingDir - 1.5 + swing * 2.6);
    c.closePath(); c.fill();
  }
  /* lantern in off-hand */
  const lx = x - Math.cos(p.face) * 24, ly = y - 34 - bob + Math.sin(t * 2.8) * 3;
  const g = c.createRadialGradient(lx, ly, 2, lx, ly, 58);
  g.addColorStop(0, 'rgba(255,220,140,0.65)'); g.addColorStop(1, 'rgba(255,220,140,0)');
  c.fillStyle = g; circle(c, lx, ly, 58);
  c.fillStyle = '#ffd76a'; c.fillRect(lx - 6, ly - 8, 12, 16);
  c.strokeStyle = '#5a4632'; c.lineWidth = 2.5; c.strokeRect(lx - 6, ly - 8, 12, 16);
}

export function drawDrake(c, x, y, p, t) {
  const alt = 118 + Math.sin(t * 2.1) * 10;
  c.fillStyle = 'rgba(0,0,0,0.3)'; ellipse(c, x + 26, y + 16, 92, 26);
  const by = y - alt;
  const flap = Math.sin(t * 7.5) * 0.55;
  const dir = Math.cos(p.face) >= 0 ? 1 : -1;
  c.save(); c.translate(x, by); c.scale(dir, 1);
  for (const side of [-1, 1]) {
    c.save(); c.rotate(side * (0.5 + flap * 0.5));
    c.fillStyle = side < 0 ? '#8a4a6b' : '#b5537a';
    poly(c, [[-6, -8], [-118, -64 - flap * 44], [-84, 6], [-128, 16], [-40, 18]]);
    c.fillStyle = 'rgba(255,183,213,0.5)';
    poly(c, [[-14, -4], [-96, -48 - flap * 36], [-70, 2], [-34, 10]]);
    c.restore();
  }
  c.strokeStyle = '#7a3a5c'; c.lineWidth = 17; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-34, 6); c.quadraticCurveTo(-104, 26 + Math.sin(t * 3.4) * 12, -158, 2 + Math.sin(t * 3.4 + 1) * 18); c.stroke();
  c.fillStyle = '#c2487a'; poly(c, [[-158, -12 + Math.sin(t * 3.4 + 1) * 18], [-196, 4 + Math.sin(t * 3.4 + 1) * 18], [-158, 20 + Math.sin(t * 3.4 + 1) * 18]]);
  c.fillStyle = '#a83a68'; ellipse(c, 0, 0, 66, 27);
  c.fillStyle = '#f4c9a8'; ellipse(c, 8, 12, 46, 15);
  c.strokeStyle = '#a83a68'; c.lineWidth = 22;
  c.beginPath(); c.moveTo(48, -8); c.quadraticCurveTo(88, -34, 112, -30); c.stroke();
  c.fillStyle = '#b5537a'; ellipse(c, 124, -30, 27, 17);
  poly(c, [[112, -44], [96, -74], [128, -50]]);
  poly(c, [[132, -46], [128, -78], [146, -50]]);
  c.fillStyle = '#ffffff'; circle(c, 132, -34, 6);
  c.fillStyle = '#26222a'; circle(c, 134, -34, 3);
  c.fillStyle = '#ffd76a'; circle(c, 148, -22, 4);
  c.strokeStyle = '#7a3a5c'; c.lineWidth = 9;
  c.beginPath(); c.moveTo(28, 20); c.lineTo(40, 44); c.stroke();
  c.beginPath(); c.moveTo(-26, 20); c.lineTo(-18, 44); c.stroke();
  /* rider */
  c.fillStyle = '#7a2e3d'; poly(c, [[-14, -22], [12, -22], [18, 4], [-20, 4]]);
  c.fillStyle = '#2e5d8a'; poly(c, [[-11, -46], [11, -46], [9, -20], [-9, -20]]);
  c.fillStyle = '#f0c8a0'; circle(c, 0, -58, 12);
  c.fillStyle = '#5a4632'; poly(c, [[-13, -60], [13, -60], [0, -84]]);
  c.strokeStyle = '#e8eef7'; c.lineWidth = 4.5;
  c.beginPath(); c.moveTo(14, -36); c.lineTo(52, -58); c.stroke();
  c.restore();
}

export function drawFoe(c, f, cam, t) {
  if (!f.alive) return;
  const x = f.x - cam.x, y = f.y - cam.y;
  if (x < -90 || y < -110 || x > 1750 || y > 1150) return;
  const s = f.scale, bob = Math.abs(Math.sin(t * 6 + f.homeX)) * 4;
  c.fillStyle = 'rgba(0,0,0,0.26)'; ellipse(c, x + 6, y + 5, 30 * s, 10 * s);
  if (f.windup > 0) {
    c.strokeStyle = 'rgba(255,70,50,0.85)'; c.lineWidth = 3.5;
    c.beginPath(); c.arc(x, y - 18, 52 * s + Math.sin(t * 26) * 4, 0, 6.283); c.stroke();
    c.fillStyle = 'rgba(255,70,50,0.14)'; circle(c, x, y - 18, 52 * s);
  }
  const body = f.flash > 0.4 ? '#ffffff' : f.color;
  c.fillStyle = body; ellipse(c, x, y - 22 * s - bob, 32 * s, 21 * s);
  c.fillStyle = shade(f.color, -22);
  for (let i = 0; i < 5; i++) poly(c, [[x - 26 * s + i * 12 * s, y - 36 * s - bob], [x - 19 * s + i * 12 * s, y - 56 * s - bob], [x - 12 * s + i * 12 * s, y - 36 * s - bob]]);
  const hx = x + Math.cos(f.face) * 34 * s, hy = y - 34 * s - bob + Math.sin(f.face) * 10;
  c.fillStyle = body; circle(c, hx, hy, 17 * s);
  poly(c, [[hx - 12 * s, hy - 12 * s], [hx - 16 * s, hy - 30 * s], [hx - 2 * s, hy - 16 * s]]);
  poly(c, [[hx + 10 * s, hy - 13 * s], [hx + 14 * s, hy - 31 * s], [hx + 2 * s, hy - 16 * s]]);
  c.fillStyle = f.accent;
  circle(c, hx + Math.cos(f.face) * 8 - 5, hy - 3, 3.4); circle(c, hx + Math.cos(f.face) * 8 + 5, hy - 3, 3.4);
  c.fillStyle = '#ffffff';
  poly(c, [[hx + Math.cos(f.face) * 13 - 6, hy + 8], [hx + Math.cos(f.face) * 13 - 2, hy + 16], [hx + Math.cos(f.face) * 13 + 2, hy + 8]]);
  poly(c, [[hx + Math.cos(f.face) * 13 + 3, hy + 8], [hx + Math.cos(f.face) * 13 + 7, hy + 16], [hx + Math.cos(f.face) * 13 + 10, hy + 8]]);
  c.strokeStyle = shade(f.color, -16); c.lineWidth = 7 * s; c.lineCap = 'round';
  const step = Math.sin(t * 9 + f.homeY) * 8;
  c.beginPath(); c.moveTo(x - 18 * s, y - 12); c.lineTo(x - 20 * s + step, y + 2); c.stroke();
  c.beginPath(); c.moveTo(x + 18 * s, y - 12); c.lineTo(x + 20 * s - step, y + 2); c.stroke();
  c.strokeStyle = f.accent; c.lineWidth = 5 * s;
  c.beginPath(); c.moveTo(x - Math.cos(f.face) * 30 * s, y - 28 * s - bob);
  c.quadraticCurveTo(x - Math.cos(f.face) * 52 * s, y - 44 * s - bob + Math.sin(t * 5 + f.homeX) * 7,
    x - Math.cos(f.face) * 62 * s, y - 30 * s - bob);
  c.stroke();
  if (f.hp < f.maxHp) {
    c.fillStyle = 'rgba(10,12,20,0.7)'; roundRect(c, x - 30, y - 84 * s, 60, 8, 4); c.fill();
    c.fillStyle = '#e2483d'; roundRect(c, x - 28, y - 82 * s, 56 * Math.max(0, f.hp / f.maxHp), 4, 2); c.fill();
  }
}

export function drawBoss(c, b, cam, t) {
  if (!b.alive) return;
  const x = b.x - cam.x, y = b.y - cam.y;
  if (x < -460 || y < -520 || x > 1740 || y > 1320) return;
  if (b.telegraph) {
    const tg = b.telegraph, tx = tg.x - cam.x, ty = tg.y - cam.y;
    const frac = 1 - tg.t / tg.max;
    c.fillStyle = 'rgba(255,60,40,0.16)'; circle(c, tx, ty, tg.r);
    c.strokeStyle = 'rgba(255,70,50,0.95)'; c.lineWidth = 4;
    c.beginPath(); c.arc(tx, ty, tg.r, 0, 6.283); c.stroke();
    c.fillStyle = 'rgba(255,70,50,0.4)'; circle(c, tx, ty, tg.r * frac);
    c.font = '900 20px Georgia, serif'; c.textAlign = 'center'; c.fillStyle = '#ffb0a0';
    c.fillText('!', tx, ty - tg.r - 12);
  }
  const hover = Math.sin(t * 1.9 + b.idx * 2) * 13;
  const by = y - 128 + hover;
  c.fillStyle = 'rgba(0,0,0,0.34)'; ellipse(c, x + 34, y + 20, 150, 38);
  const dir = Math.cos(b.face) >= 0 ? 1 : -1;
  const flap = Math.sin(t * 4.6 + b.idx) * 0.4;
  c.save(); c.translate(x, by); c.scale(dir, 1);
  for (const side of [-1, 1]) {
    c.save(); c.rotate(side * (0.42 + flap * 0.45));
    c.fillStyle = shade(b.color, side < 0 ? -38 : -12);
    poly(c, [[-10, -16], [-218, -128 - flap * 60], [-156, 8], [-238, 26], [-70, 34]]);
    c.fillStyle = 'rgba(255,255,255,0.18)';
    poly(c, [[-26, -8], [-176, -96 - flap * 48], [-128, 4], [-58, 18]]);
    c.restore();
  }
  /* serpent body segments trailing */
  for (let i = 6; i >= 1; i--) {
    const sx = -i * 44, sy = 16 + Math.sin(t * 3.2 + i * 0.9 + b.idx) * 17 + i * 7;
    c.fillStyle = shade(b.color, -i * 7);
    circle(c, sx, sy, 40 - i * 4.2);
    c.fillStyle = b.belly; ellipse(c, sx, sy + 13, 24 - i * 2.6, 11 - i);
    c.fillStyle = shade(b.color, -46);
    poly(c, [[sx - 9, sy - 30 + i * 3], [sx + 3, sy - 58 + i * 4], [sx + 13, sy - 28 + i * 3]]);
  }
  c.fillStyle = b.flash > 0.4 ? '#ffffff' : b.color;
  ellipse(c, 6, 0, 88, 48);
  c.fillStyle = b.belly; ellipse(c, 18, 22, 60, 26);
  c.strokeStyle = 'rgba(0,0,0,0.18)'; c.lineWidth = 4;
  for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(18, 22, 20 + i * 13, 9 + i * 5.5, 0, 0.2, 2.9); c.stroke(); }
  /* neck + head */
  c.strokeStyle = b.flash > 0.4 ? '#ffffff' : b.color; c.lineWidth = 44; c.lineCap = 'round';
  c.beginPath(); c.moveTo(64, -16); c.quadraticCurveTo(122, -66, 152, -58); c.stroke();
  c.fillStyle = b.flash > 0.4 ? '#ffffff' : shade(b.color, 12);
  ellipse(c, 176, -56, 46, 30);
  poly(c, [[196, -40], [238, -30], [198, -18]]);
  c.fillStyle = '#ffffff';
  for (let i = 0; i < 4; i++) poly(c, [[198 + i * 10, -30], [203 + i * 10, -16], [208 + i * 10, -30]]);
  c.fillStyle = shade(b.color, -40);
  poly(c, [[148, -80], [116, -132], [168, -88]]);
  poly(c, [[176, -84], [162, -140], [196, -90]]);
  c.fillStyle = b.belly;
  poly(c, [[150, -84], [132, -118], [162, -90]]);
  c.fillStyle = '#ffffff'; circle(c, 184, -64, 10);
  c.fillStyle = b.enraged ? '#ff2a1a' : '#26222a'; circle(c, 187, -64, 5.5);
  c.fillStyle = '#ffd76a'; circle(c, 222, -38, 5);
  /* legs + claws */
  c.strokeStyle = shade(b.color, -24); c.lineWidth = 15;
  c.beginPath(); c.moveTo(48, 36); c.lineTo(66, 78); c.stroke();
  c.beginPath(); c.moveTo(-40, 38); c.lineTo(-30, 80); c.stroke();
  c.strokeStyle = '#f4ecd8'; c.lineWidth = 5;
  for (const [cx, cy] of [[66, 78], [-30, 80]]) for (let i = -1; i <= 1; i++) {
    c.beginPath(); c.moveTo(cx + i * 9, cy); c.lineTo(cx + i * 13 + 8, cy + 15); c.stroke();
  }
  c.restore();
  /* name plate */
  c.font = '700 16px Georgia, serif'; c.textAlign = 'center';
  const label = b.name + '  ·  ' + b.title;
  const tw = c.measureText(label).width + 26;
  c.fillStyle = 'rgba(16,10,18,0.72)'; roundRect(c, x - tw / 2, by - 196, tw, 27, 13); c.fill();
  c.strokeStyle = b.color; c.lineWidth = 1.6; roundRect(c, x - tw / 2, by - 196, tw, 27, 13); c.stroke();
  c.fillStyle = '#ffe9d8'; c.fillText(label, x, by - 177);
}

export function drawPickups(c, G, cam, t) {
  for (const s of G.shards) {
    if (s.taken) continue;
    const x = s.x - cam.x, y = s.y - cam.y + Math.sin(t * 3 + s.bob) * 4;
    if (x < -40 || y < -40 || x > 1750 || y > 1150) continue;
    const g = c.createRadialGradient(x, y, 1, x, y, 26);
    g.addColorStop(0, 'rgba(255,236,170,0.9)'); g.addColorStop(1, 'rgba(255,210,90,0)');
    c.fillStyle = g; circle(c, x, y, 26);
    c.fillStyle = '#ffe9a3';
    poly(c, [[x, y - 13], [x + 7, y], [x, y + 13], [x - 7, y]]);
    c.fillStyle = '#fff8e0'; poly(c, [[x, y - 13], [x + 7, y], [x, y]]);
  }
  for (const r of G.relics) {
    if (r.taken) continue;
    const x = r.x - cam.x, y = r.y - cam.y;
    if (x < -90 || y < -140 || x > 1750 || y > 1150) continue;
    c.fillStyle = 'rgba(0,0,0,0.25)'; ellipse(c, x + 6, y + 6, 34, 11);
    c.fillStyle = '#8d99b0'; c.fillRect(x - 22, y - 26, 44, 28);
    c.fillStyle = '#aeb8c9'; c.fillRect(x - 28, y - 36, 56, 12);
    const bobY = y - 66 + Math.sin(t * 2.6 + r.x) * 6;
    const g = c.createRadialGradient(x, bobY, 2, x, bobY, 64);
    g.addColorStop(0, 'rgba(190,240,255,0.85)'); g.addColorStop(1, 'rgba(140,200,255,0)');
    c.fillStyle = g; circle(c, x, bobY, 64);
    c.strokeStyle = 'rgba(190,240,255,0.8)'; c.lineWidth = 2.5;
    c.beginPath(); c.ellipse(x, bobY + 16, 30, 10, 0, 0, 6.283); c.stroke();
    c.fillStyle = '#ffd76a'; circle(c, x, bobY, 13);
    c.fillStyle = '#fff3c4'; circle(c, x - 4, bobY - 4, 6);
    c.fillStyle = '#c2487a'; poly(c, [[x, bobY - 26], [x + 8, bobY - 8], [x - 8, bobY - 8]]);
    c.font = '700 12.5px Georgia, serif'; c.textAlign = 'center';
    const tw = c.measureText(r.name).width + 18;
    c.fillStyle = 'rgba(10,16,28,0.68)'; roundRect(c, x - tw / 2, bobY - 58, tw, 20, 10); c.fill();
    c.fillStyle = '#bff1ff'; c.fillText(r.name, x, bobY - 44);
  }
}

export function drawRoute(c, G, cam, t) {
  const q = G.questTarget;
  if (!q) return;
  const p = G.player;
  const steps = 26;
  for (let i = 1; i <= steps; i++) {
    const f = i / steps;
    const bend = Math.sin(f * Math.PI) * 120;
    const dx = q.x - p.x, dy = q.y - p.y, len = Math.hypot(dx, dy) || 1;
    const wx = p.x + dx * f + (-dy / len) * bend * 0.4;
    const wy = p.y + dy * f + (dx / len) * bend * 0.4;
    const x = wx - cam.x, y = wy - cam.y;
    if (x < -30 || y < -30 || x > 1310 || y > 830) continue;
    const pulse = 0.55 + 0.45 * Math.sin(t * 5 - i * 0.7);
    c.fillStyle = 'rgba(255,215,106,' + (0.35 + pulse * 0.6) + ')';
    circle(c, x, y - 6, 4.6 + pulse * 2.4);
  }
  const qx = q.x - cam.x, qy = q.y - cam.y;
  if (qx > -80 && qy > -140 && qx < 1750 && qy < 1150) {
    const bob = Math.sin(t * 3.4) * 7;
    c.fillStyle = 'rgba(255,215,106,0.22)'; circle(c, qx, qy - 40, 52 + Math.sin(t * 3.4) * 7);
    c.fillStyle = '#ffd76a';
    poly(c, [[qx - 17, qy - 108 + bob], [qx + 17, qy - 108 + bob], [qx, qy - 72 + bob]]);
    c.fillStyle = '#5a3a10'; c.font = '900 21px Georgia, serif'; c.textAlign = 'center';
    c.fillText('!', qx, qy - 92 + bob);
  }
}

export function drawParticles(c, G, cam) {
  for (const pt of G.particles) {
    const a = Math.max(0, pt.life / pt.maxLife);
    c.globalAlpha = a;
    c.fillStyle = pt.color;
    circle(c, pt.x - cam.x, pt.y - cam.y, pt.size * (0.5 + a * 0.7));
  }
  c.globalAlpha = 1;
  for (const pr of G.projectiles) {
    const x = pr.x - cam.x, y = pr.y - cam.y;
    const g = c.createRadialGradient(x, y, 1, x, y, pr.r * 2.6);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, pr.color); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; circle(c, x, y, pr.r * 2.6);
  }
  c.textAlign = 'center';
  for (const f of G.floaters) {
    const a = Math.max(0, 1 - f.t / 1.5);
    c.globalAlpha = a;
    c.font = (f.big ? '900 27px' : '700 17px') + ' Georgia, serif';
    c.fillStyle = 'rgba(10,10,16,0.75)';
    c.fillText(f.text, f.x - cam.x + 2, f.y - cam.y - f.t * 46 + 2);
    c.fillStyle = f.color;
    c.fillText(f.text, f.x - cam.x, f.y - cam.y - f.t * 46);
  }
  c.globalAlpha = 1;
}

export function drawWeather(c, view, kind, t, seedOff) {
  if (!kind || kind === 'none') return;
  const n = kind === 'petal' ? 46 : 90;
  for (let i = 0; i < n; i++) {
    const h1 = hash2(i * 3.7, seedOff), h2 = hash2(seedOff, i * 9.1);
    let x, y;
    if (kind === 'snow') { x = (h1 * view.w + Math.sin(t + i) * 26 + view.w) % view.w; y = (h2 * view.h + t * 56 * (0.5 + h1)) % view.h; }
    else if (kind === 'rain') { x = (h1 * view.w + t * 130) % view.w; y = (h2 * view.h + t * 620) % view.h; }
    else if (kind === 'ember') { x = (h1 * view.w + Math.sin(t * 2 + i) * 34 + view.w) % view.w; y = view.h - ((h2 * view.h + t * 74) % view.h); }
    else if (kind === 'sand') { x = (h1 * view.w + t * 330) % view.w; y = h2 * view.h + Math.sin(t * 3 + i) * 9; }
    else { x = (h1 * view.w + t * 44 + Math.sin(t * 1.6 + i) * 38 + view.w) % view.w; y = (h2 * view.h + t * 34) % view.h; }
    if (kind === 'rain') {
      c.strokeStyle = 'rgba(180,220,255,0.5)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x - 5, y + 17); c.stroke();
    } else if (kind === 'petal') {
      c.fillStyle = 'rgba(255,183,213,0.85)';
      c.save(); c.translate(x, y); c.rotate(t * 2 + i); ellipse(c, 0, 0, 6, 3.4); c.restore();
    } else if (kind === 'ember') {
      c.fillStyle = 'rgba(255,154,60,0.9)'; circle(c, x, y, 2.4 + h1 * 2);
    } else if (kind === 'sand') {
      c.strokeStyle = 'rgba(255,240,200,0.4)'; c.lineWidth = 2.4;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + 30, y - 3); c.stroke();
    } else {
      c.fillStyle = 'rgba(255,255,255,0.92)'; circle(c, x, y, 2 + h1 * 3);
    }
  }
}

export { WORLD, LANDMARKS };
