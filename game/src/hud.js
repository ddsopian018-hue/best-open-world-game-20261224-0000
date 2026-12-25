/* Aurelion Wilds — HUD: quest tracker, compass, circular minimap with
   gold route, camps and caravans, vitals, hotbar, counters, boss bar,
   fishing cast bar and the title screen. */
import { WORLD, REGIONS, LANDMARKS, QUESTS, FISHING_SPOTS } from './data.js';
import { roundRect, shade } from './render-world.js';

const INK = '#f4ecd8', GOLD = '#ffd76a', PANEL = 'rgba(14,16,28,0.78)';

function panel(c, x, y, w, h) {
  c.fillStyle = PANEL; roundRect(c, x, y, w, h, 13); c.fill();
  c.strokeStyle = 'rgba(255,214,140,0.55)'; c.lineWidth = 1.6;
  roundRect(c, x, y, w, h, 13); c.stroke();
}
function text(c, s, x, y, font, color, align) {
  c.font = font; c.fillStyle = color; c.textAlign = align || 'left'; c.fillText(s, x, y);
}

export function drawQuestTracker(c, G) {
  const q = QUESTS[G.questIdx];
  panel(c, 18, 16, 356, q ? 118 : 74);
  text(c, 'AURELION WILDS', 36, 44, '900 21px Georgia, serif', GOLD);
  text(c, '9 regions · 6 wyrms · 12 camps · 6 caravans · 24 relics', 36, 64, 'italic 13.5px Georgia, serif', '#cdbf9f');
  if (!q) {
    text(c, 'Every beacon burns. The Wilds are free.', 36, 84, '700 14px Georgia, serif', '#a8e063');
    return;
  }
  const prog = G.questProgress();
  text(c, 'QUEST ' + (G.questIdx + 1) + '/18 — ' + q.name.toUpperCase(), 36, 88, '800 14.5px Georgia, serif', '#ffe9b0');
  wrapText(c, q.text + (prog ? '  ' + prog : ''), 36, 108, 324, 17, '14px Georgia, serif', INK);
}

function wrapText(c, s, x, y, maxW, lh, font, color) {
  c.font = font; c.fillStyle = color; c.textAlign = 'left';
  const words = s.split(' '); let line = '', yy = y;
  for (const w of words) {
    if (c.measureText(line + w).width > maxW && line) { c.fillText(line, x, yy); yy += lh; line = ''; }
    line += w + ' ';
  }
  if (line) c.fillText(line, x, yy);
  return yy;
}

export function drawCompass(c, G, view) {
  const cx = view.w / 2, w = 430;
  panel(c, cx - w / 2, 14, w, 52);
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const heading = ((G.player.face + Math.PI / 2) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
  for (let i = 0; i < 8; i++) {
    let rel = i * Math.PI / 4 - heading;
    while (rel > Math.PI) rel -= Math.PI * 2;
    while (rel < -Math.PI) rel += Math.PI * 2;
    if (Math.abs(rel) > 1.15) continue;
    const x = cx + rel * 132;
    text(c, dirs[i], x, 38, dirs[i] === 'N' ? '900 17px Georgia, serif' : '700 14px Georgia, serif',
      dirs[i] === 'N' ? '#ff9a8a' : INK, 'center');
  }
  c.fillStyle = GOLD;
  c.beginPath(); c.moveTo(cx - 7, 46); c.lineTo(cx + 7, 46); c.lineTo(cx, 57); c.closePath(); c.fill();
  if (G.questTarget) {
    const d = Math.round(Math.hypot(G.questTarget.x - G.player.x, G.questTarget.y - G.player.y) / 10);
    text(c, '◆ ' + d + 'm', cx + w / 2 - 44, 38, '800 14px Georgia, serif', GOLD, 'center');
  }
  const region = G.region;
  if (region) text(c, region.name, cx, 88, 'italic 700 16px Georgia, serif', 'rgba(255,240,210,0.92)', 'center');
}

export function drawMinimap(c, G, view, t) {
  const R = 96, cx = view.w - R - 22, cy = R + 22;
  c.save();
  c.beginPath(); c.arc(cx, cy, R, 0, 6.283); c.clip();
  const scale = 0.085;
  const ox = cx - G.player.x * scale, oy = cy - G.player.y * scale;
  for (const r of REGIONS) {
    c.fillStyle = r.ground;
    c.fillRect(ox + r.x * scale, oy + r.y * scale, r.w * scale + 1, r.h * scale + 1);
  }
  c.strokeStyle = 'rgba(90,64,38,0.8)'; c.lineWidth = 3; c.lineCap = 'round';
  for (const road of G.roads) {
    c.beginPath();
    road.forEach((p, i) => i ? c.lineTo(ox + p[0] * scale, oy + p[1] * scale) : c.moveTo(ox + p[0] * scale, oy + p[1] * scale));
    c.stroke();
  }
  for (const L of LANDMARKS) {
    const x = ox + L.x * scale, y = oy + L.y * scale;
    c.fillStyle = L.kind === 'beacon' ? '#ffd76a' : '#ffffff';
    c.beginPath(); c.arc(x, y, L.kind === 'beacon' ? 4.6 : 3, 0, 6.283); c.fill();
  }
  for (const b of G.bosses) {
    if (!b.alive) continue;
    const x = ox + b.x * scale, y = oy + b.y * scale;
    c.fillStyle = b.color; c.beginPath(); c.arc(x, y, 5.5, 0, 6.283); c.fill();
    c.strokeStyle = '#fff'; c.lineWidth = 1.4; c.stroke();
  }
  /* camps (red, gold once cleared), caravans and fishing spots */
  for (const camp of G.camps) {
    const x = ox + camp.x * scale, y = oy + camp.y * scale;
    c.fillStyle = camp.cleared ? '#ffd76a' : '#e2483d';
    c.beginPath(); c.moveTo(x, y - 5.5); c.lineTo(x + 5, y + 4); c.lineTo(x - 5, y + 4);
    c.closePath(); c.fill();
    c.strokeStyle = 'rgba(20,16,12,0.8)'; c.lineWidth = 1.1; c.stroke();
  }
  for (const cv of G.caravans) {
    const x = ox + cv.x * scale, y = oy + cv.y * scale;
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x, y, 3.6, 0, 6.283); c.fill();
    c.strokeStyle = '#8a6a3a'; c.lineWidth = 1.6; c.stroke();
  }
  c.fillStyle = '#7cc4e0';
  for (const spot of FISHING_SPOTS) {
    c.beginPath(); c.arc(ox + spot.x * scale, oy + spot.y * scale, 2.6, 0, 6.283); c.fill();
  }
  if (G.questTarget) {
    c.strokeStyle = GOLD; c.lineWidth = 3.4; c.setLineDash([7, 6]); c.lineDashOffset = -t * 26;
    c.beginPath(); c.moveTo(cx, cy);
    c.lineTo(ox + G.questTarget.x * scale, oy + G.questTarget.y * scale); c.stroke();
    c.setLineDash([]);
    const qx = ox + G.questTarget.x * scale, qy = oy + G.questTarget.y * scale;
    c.fillStyle = GOLD;
    c.beginPath(); c.moveTo(qx, qy - 9); c.lineTo(qx + 7, qy); c.lineTo(qx, qy + 9); c.lineTo(qx - 7, qy); c.closePath(); c.fill();
  }
  c.restore();
  c.strokeStyle = 'rgba(255,214,140,0.9)'; c.lineWidth = 3;
  c.beginPath(); c.arc(cx, cy, R, 0, 6.283); c.stroke();
  c.strokeStyle = 'rgba(14,16,28,0.9)'; c.lineWidth = 7;
  c.beginPath(); c.arc(cx, cy, R + 5, 0, 6.283); c.stroke();
  /* player arrow */
  c.save(); c.translate(cx, cy); c.rotate(G.player.face + Math.PI / 2);
  c.fillStyle = '#ffffff';
  c.beginPath(); c.moveTo(0, -13); c.lineTo(8, 9); c.lineTo(0, 4); c.lineTo(-8, 9); c.closePath(); c.fill();
  c.strokeStyle = '#39415a'; c.lineWidth = 1.6; c.stroke();
  c.restore();
  text(c, 'N', cx, cy - R - 10, '900 15px Georgia, serif', '#ff9a8a', 'center');
  panel(c, cx - 76, cy + R + 12, 152, 30);
  text(c, 'M — Atlas Map', cx, cy + R + 32, '700 13.5px Georgia, serif', INK, 'center');
}

function bar(c, x, y, w, h, frac, color, label) {
  c.fillStyle = 'rgba(8,10,18,0.85)'; roundRect(c, x, y, w, h, h / 2); c.fill();
  c.fillStyle = color;
  if (frac > 0.01) { roundRect(c, x + 2, y + 2, (w - 4) * Math.min(1, frac), h - 4, (h - 4) / 2); c.fill(); }
  c.fillStyle = 'rgba(255,255,255,0.35)';
  if (frac > 0.01) { roundRect(c, x + 2, y + 2, (w - 4) * Math.min(1, frac), (h - 4) / 2, 3); c.fill(); }
  if (label) text(c, label, x + w / 2, y + h - 3.5, '800 11.5px Georgia, serif', '#ffffff', 'center');
}

export function drawVitals(c, G, view) {
  const p = G.player, x = 18, y = view.h - 118;
  panel(c, x, y, 330, 100);
  /* portrait */
  c.fillStyle = '#2e5d8a'; c.beginPath(); c.arc(x + 42, y + 46, 30, 0, 6.283); c.fill();
  c.strokeStyle = GOLD; c.lineWidth = 2.6; c.stroke();
  c.fillStyle = '#f0c8a0'; c.beginPath(); c.arc(x + 42, y + 44, 15, 0, 6.283); c.fill();
  c.fillStyle = '#5a4632';
  c.beginPath(); c.moveTo(x + 25, y + 42); c.lineTo(x + 59, y + 42); c.lineTo(x + 42, y + 14); c.closePath(); c.fill();
  c.fillStyle = GOLD; c.beginPath(); c.arc(x + 42, y + 16, 4, 0, 6.283); c.fill();
  text(c, 'Lv ' + p.level, x + 42, y + 92, '900 14px Georgia, serif', GOLD, 'center');
  text(c, 'THE LAST WARDEN', x + 84, y + 28, '900 15px Georgia, serif', INK);
  text(c, p.mounted ? 'riding Skydrake Aurelia' : 'on foot · V to call Aurelia', x + 84, y + 46, 'italic 12.5px Georgia, serif', '#cdbf9f');
  bar(c, x + 84, y + 54, 228, 16, p.hp / p.maxHp, '#e2483d', Math.ceil(p.hp) + ' / ' + p.maxHp + ' HP');
  bar(c, x + 84, y + 74, 228, 12, p.stamina / 100, '#7fc96b', null);
  bar(c, x + 84, y + 89, 228, 7, p.xp / p.xpNext, '#9be7ff', null);
}

export function drawHotbar(c, G, view) {
  const p = G.player;
  const slots = [
    { key: 'LMB', name: 'Sword', cd: p.swordCd, max: 0.34, icon: '⚔' },
    { key: 'Q', name: 'Dash', cd: p.dashCd, max: 1.6 * p.dashMul, icon: '≫' },
    { key: 'F', name: 'Fireball', cd: p.fireCd, max: 0.9, icon: '✦' },
    { key: 'R', name: 'Potion ×' + p.potions, cd: 0, max: 1, icon: '♥' },
    { key: 'V', name: p.mounted ? 'Land' : 'Drake', cd: 0, max: 1, icon: '🐉' },
    { key: 'E', name: 'Interact', cd: 0, max: 1, icon: '!' },
    { key: 'TAB', name: 'Relics', cd: 0, max: 1, icon: '◆' },
  ];
  const sw = 74, gap = 8, total = slots.length * sw + (slots.length - 1) * gap;
  const x0 = view.w / 2 - total / 2, y = view.h - 96;
  slots.forEach((s, i) => {
    const x = x0 + i * (sw + gap);
    c.fillStyle = 'rgba(14,16,28,0.82)'; roundRect(c, x, y, sw, 78, 12); c.fill();
    c.strokeStyle = s.cd > 0 ? 'rgba(160,160,180,0.5)' : 'rgba(255,214,140,0.85)';
    c.lineWidth = 1.8; roundRect(c, x, y, sw, 78, 12); c.stroke();
    text(c, s.icon, x + sw / 2, y + 40, '26px Georgia, serif', s.cd > 0 ? '#8a90a5' : GOLD, 'center');
    text(c, s.name, x + sw / 2, y + 60, '700 11.5px Georgia, serif', INK, 'center');
    c.fillStyle = 'rgba(255,214,140,0.92)'; roundRect(c, x + 5, y + 5, s.key.length * 9 + 10, 17, 5); c.fill();
    text(c, s.key, x + 10 + s.key.length * 4.5, y + 18, '900 11px Georgia, serif', '#3a2a10', 'center');
    if (s.cd > 0) {
      c.fillStyle = 'rgba(8,10,18,0.55)';
      const h = 78 * Math.min(1, s.cd / s.max);
      roundRect(c, x, y + 78 - h, sw, h, 10); c.fill();
    }
  });
}

export function drawCounters(c, G, view) {
  const p = G.player;
  const relics = G.relics.filter(r => r.taken).length;
  const beacons = G.bosses.filter(b => !b.alive).length;
  const x = view.w - 268, y = view.h - 118;
  panel(c, x, y, 250, 100);
  const camps = G.camps.filter(cp => cp.cleared).length;
  const rows = [
    ['◆ Dawn shards', p.shards + ' / 180', '#ffe9a3'],
    ['✦ Relics', relics + ' / 24', '#9be7ff'],
    ['🔥 Beacons lit', beacons + ' / 6', '#ffb35c'],
    ['⚑ Camps cleared', camps + ' / 12', '#ff9a8a'],
  ];
  rows.forEach((r, i) => {
    text(c, r[0], x + 18, y + 30 + i * 22, '700 14.5px Georgia, serif', r[2]);
    text(c, r[1], x + 232, y + 30 + i * 22, '900 14.5px Georgia, serif', INK, 'right');
  });
}

export function drawBossBar(c, G, view) {
  const b = G.activeBoss;
  if (!b || !b.alive) return;
  const w = 640, x = view.w / 2 - w / 2, y = view.h - 152;
  c.fillStyle = 'rgba(10,10,20,0.62)'; roundRect(c, x - 14, y - 38, w + 28, 74, 14); c.fill();
  text(c, b.name.toUpperCase() + (b.enraged ? ' — ENRAGED' : ''), view.w / 2, y - 12,
    '900 19px Georgia, serif', '#ffe9d8', 'center');
  c.fillStyle = 'rgba(8,10,18,0.88)'; roundRect(c, x - 4, y, w + 8, 24, 12); c.fill();
  c.strokeStyle = b.color; c.lineWidth = 2.2; roundRect(c, x - 4, y, w + 8, 24, 12); c.stroke();
  const frac = Math.max(0, b.hp / b.maxHp);
  const g = c.createLinearGradient(x, y, x + w, y);
  g.addColorStop(0, shade(b.color, -30)); g.addColorStop(1, b.color);
  c.fillStyle = g;
  if (frac > 0.005) { roundRect(c, x, y + 3, w * frac, 18, 9); c.fill(); }
  for (let i = 1; i < 10; i++) {
    c.fillStyle = 'rgba(0,0,0,0.4)'; c.fillRect(x + w * i / 10, y + 3, 2, 18);
  }
  text(c, Math.ceil(b.hp) + ' / ' + b.maxHp, view.w / 2, y + 18, '800 13px Georgia, serif', '#ffffff', 'center');
}

export function drawToastAndBanner(c, G, view) {
  if (G.bannerT > 0) {
    const a = Math.min(1, G.bannerT / 0.7);
    c.globalAlpha = Math.max(0, Math.min(1, a));
    c.fillStyle = 'rgba(10,10,20,0.42)';
    c.font = '900 38px Georgia, serif';
    const bw = Math.max(c.measureText(G.bannerTitle).width, 420) + 90;
    roundRect(c, view.w / 2 - bw / 2, 104, bw, 86, 16); c.fill();
    text(c, G.bannerTitle, view.w / 2, 146, '900 38px Georgia, serif', '#fff3d8', 'center');
    c.strokeStyle = 'rgba(255,214,140,0.8)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(view.w / 2 - 170, 160); c.lineTo(view.w / 2 + 170, 160); c.stroke();
    text(c, G.bannerSub, view.w / 2, 183, 'italic 700 16.5px Georgia, serif', GOLD, 'center');
    c.globalAlpha = 1;
  }
  if (G.toastT > 0) {
    c.font = '700 16.5px Georgia, serif';
    const tw = c.measureText(G.toastText).width + 44;
    const x = view.w / 2 - tw / 2, y = view.h - 268;
    panel(c, x, y, tw, 40);
    text(c, G.toastText, view.w / 2, y + 26, '700 16.5px Georgia, serif', '#ffe9b0', 'center');
  }
  if (G.dialogue) {
    const d = G.dialogue, w = 760, x = view.w / 2 - w / 2, y = view.h - 252;
    panel(c, x, y, w, 96);
    text(c, d.name, x + 26, y + 34, '900 18px Georgia, serif', GOLD);
    wrapText(c, d.line, x + 26, y + 60, w - 52, 21, '16px Georgia, serif', INK);
    text(c, 'E — close', x + w - 26, y + 34, '700 13px Georgia, serif', '#cdbf9f', 'right');
  }
}

/* Fishing cast: stop the marker in the green with E to land the fish. */
export function drawFishingBar(c, G, view) {
  const f = G.fishing;
  if (!f) return;
  const w = 520, x = view.w / 2 - w / 2, y = view.h - 236;
  panel(c, x - 18, y - 52, w + 36, 96);
  text(c, '🎣 ' + f.spot.name + ' — press E in the green!', view.w / 2, y - 22,
    '900 17px Georgia, serif', '#bff1ff', 'center');
  c.fillStyle = 'rgba(8,10,18,0.88)'; roundRect(c, x, y, w, 26, 13); c.fill();
  c.strokeStyle = 'rgba(155,231,255,0.8)'; c.lineWidth = 2;
  roundRect(c, x, y, w, 26, 13); c.stroke();
  const zx = x + f.zone * w, zw = f.zoneW * w;
  c.fillStyle = '#7fc96b'; roundRect(c, zx, y + 3, zw, 20, 9); c.fill();
  c.fillStyle = '#ffd76a';
  roundRect(c, zx + zw * 0.36, y + 3, zw * 0.28, 20, 8); c.fill();
  const mx = x + f.marker * w;
  c.fillStyle = '#ffffff';
  c.beginPath(); c.moveTo(mx - 8, y - 8); c.lineTo(mx + 8, y - 8); c.lineTo(mx, y + 4);
  c.closePath(); c.fill();
  c.fillRect(mx - 2, y, 4, 26);
  text(c, 'gold centre = Golden Koi', view.w / 2, y + 44, 'italic 13px Georgia, serif', '#cdbf9f', 'center');
}

export function drawRelicPanel(c, G, view) {
  const w = 860, h = 560, x = view.w / 2 - w / 2, y = view.h / 2 - h / 2;
  c.fillStyle = 'rgba(6,8,16,0.55)'; c.fillRect(0, 0, view.w, view.h);
  panel(c, x, y, w, h);
  text(c, 'RELICS OF AURELION', view.w / 2, y + 52, '900 30px Georgia, serif', GOLD, 'center');
  const found = G.relics.filter(r => r.taken).length;
  text(c, found + ' of 24 recovered — each one bends the road in your favour', view.w / 2, y + 80,
    'italic 15px Georgia, serif', '#cdbf9f', 'center');
  G.relics.forEach((r, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const rx = x + 34 + col * 272, ry = y + 108 + row * 52;
    c.fillStyle = r.taken ? 'rgba(255,214,140,0.14)' : 'rgba(255,255,255,0.05)';
    roundRect(c, rx, ry, 256, 42, 9); c.fill();
    text(c, r.taken ? '◆' : '◇', rx + 16, ry + 28, '19px Georgia, serif', r.taken ? GOLD : '#6b7288');
    text(c, r.taken ? r.name : 'Undiscovered relic', rx + 42, ry + 20, '700 13.5px Georgia, serif', r.taken ? INK : '#8a90a5');
    text(c, r.taken ? G.relicEffectText(r) : 'somewhere in the Wilds', rx + 42, ry + 36, 'italic 11.5px Georgia, serif', '#a89a7d');
  });
  text(c, 'TAB — close', view.w / 2, y + h - 18, '700 13px Georgia, serif', '#cdbf9f', 'center');
}

export function drawTitle(c, G, view, t) {
  const g = c.createLinearGradient(0, 0, 0, view.h);
  g.addColorStop(0, 'rgba(10,12,26,0.25)');
  g.addColorStop(0.55, 'rgba(10,12,26,0.45)');
  g.addColorStop(1, 'rgba(8,8,18,0.88)');
  c.fillStyle = g; c.fillRect(0, 0, view.w, view.h);
  text(c, 'A U R E L I O N   W I L D S', view.w / 2, 238, '900 76px Georgia, serif', '#fff3d8', 'center');
  c.strokeStyle = GOLD; c.lineWidth = 2.4;
  c.beginPath(); c.moveTo(view.w / 2 - 330, 262); c.lineTo(view.w / 2 + 330, 262); c.stroke();
  text(c, '9 regions · 6 wyrms · 12 camps · 6 caravans · 24 relics · 1 sky-drake', view.w / 2, 298,
    'italic 700 23px Georgia, serif', GOLD, 'center');
  const lines = [
    'The six beacons have gone dark, and wyrms nest in their light.',
    'You are the last Warden. Cross the Wilds on foot or on Aurelia\'s wings,',
    'clear the bandit camps, trade with the caravans, fish the lakes,',
    'recover the relics, follow the gold route, and relight every beacon.',
  ];
  lines.forEach((l, i) => text(c, l, view.w / 2, 344 + i * 27, '17.5px Georgia, serif', INK, 'center'));
  const pulse = 0.75 + Math.sin(t * 3.2) * 0.25;
  c.globalAlpha = pulse;
  panel(c, view.w / 2 - 190, 452, 380, 56);
  text(c, 'CLICK OR PRESS ENTER TO BEGIN', view.w / 2, 488, '900 19px Georgia, serif', GOLD, 'center');
  c.globalAlpha = 1;
  text(c, 'WASD move · Shift sprint · Q dash · F fireball · V sky-drake · E talk / trade / fish · M atlas · TAB relics',
    view.w / 2, 552, '700 15px Georgia, serif', '#e8dcc0', 'center');
  text(c, 'Progress saves automatically · caravans travel the roads · aurora over Frostmere at night',
    view.w / 2, 580, 'italic 14px Georgia, serif', '#b8ab8d', 'center');
}

export function drawDeath(c, view) {
  c.fillStyle = 'rgba(20,4,8,0.72)'; c.fillRect(0, 0, view.w, view.h);
  text(c, 'THE WARDEN FALLS', view.w / 2, view.h / 2 - 30, '900 54px Georgia, serif', '#ffb0a0', 'center');
  text(c, 'But the beacons still remember your name. Press ENTER to rise at Warden Village.',
    view.w / 2, view.h / 2 + 22, '17px Georgia, serif', INK, 'center');
}

export function drawVictory(c, G, view) {
  c.fillStyle = 'rgba(26,20,6,0.66)'; c.fillRect(0, 0, view.w, view.h);
  text(c, 'EVERY BEACON BURNS', view.w / 2, view.h / 2 - 70, '900 58px Georgia, serif', '#fff3c4', 'center');
  text(c, 'Umbraxis is dust, the night is broken, and the Wilds are free.',
    view.w / 2, view.h / 2 - 24, '18px Georgia, serif', INK, 'center');
  text(c, 'Relics ' + G.relics.filter(r => r.taken).length + '/24 · Camps ' + G.camps.filter(cp => cp.cleared).length + '/12 · Shards ' + G.player.shards + '/180 · Level ' + G.player.level,
    view.w / 2, view.h / 2 + 16, '700 17px Georgia, serif', GOLD, 'center');
  text(c, 'Keep exploring — the road is yours. (ENTER to continue)',
    view.w / 2, view.h / 2 + 52, '15px Georgia, serif', '#cdbf9f', 'center');
}
