/* Aurelion Wilds — the atlas: a parchment map of all 9 regions with
   painted terrain (forests, peaks, dunes, crystals), roads, river,
   lakes, 21 labelled landmarks, 12 camps, live caravans, boss skulls,
   the gold quest route and click-to-fast-travel shrines. */
import { WORLD, REGIONS, LANDMARKS, FISHING_SPOTS, hash2 } from './data.js';
import { ROADS, RIVER, LAKES, roundRect } from './render-world.js';

export const MAP_RECT = { x: 90, y: 74, w: 1100, h: 640 };
export function mapScale() { return MAP_RECT.w / WORLD.w; }
export function worldToMap(wx, wy) {
  return { x: MAP_RECT.x + wx * mapScale(), y: MAP_RECT.y + wy * (MAP_RECT.h / WORLD.h) };
}
export function mapToWorld(mx, my) {
  return { x: (mx - MAP_RECT.x) / mapScale(), y: (my - MAP_RECT.y) / (MAP_RECT.h / WORLD.h) };
}

/* Painted terrain glyphs so the atlas matches the world it maps:
   forest dots, snow peaks, the volcano, dune arcs, crystals, wheat. */
function drawAtlasTerrain(c, x, y, sx, sy) {
  const cell = 210;
  for (let gy = 0; gy < WORLD.h / cell; gy++) for (let gx = 0; gx < WORLD.w / cell; gx++) {
    const wx = gx * cell + hash2(gx, gy) * 130, wy = gy * cell + hash2(gy, gx) * 110;
    const region = REGIONS[Math.min(2, Math.floor(wy / 1600)) * 3 + Math.min(2, Math.floor(wx / 2133))];
    const px = x + wx * sx, py = y + wy * sy, h = hash2(gx * 3.7, gy * 9.1);
    if (h < 0.3) continue;
    if (region.id === 'frostmere' && wy < 620) { /* snow peaks */
      c.fillStyle = '#8aa5c2';
      c.beginPath(); c.moveTo(px - 17, py + 9); c.lineTo(px, py - 19); c.lineTo(px + 17, py + 9);
      c.closePath(); c.fill();
      c.fillStyle = '#ffffff';
      c.beginPath(); c.moveTo(px - 6, py - 9); c.lineTo(px, py - 19); c.lineTo(px + 6, py - 9);
      c.closePath(); c.fill();
    } else if (region.id === 'sunscar') { /* dune arcs */
      c.strokeStyle = 'rgba(255,243,196,0.85)'; c.lineWidth = 2.6;
      c.beginPath(); c.arc(px, py + 10, 15, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
    } else if (region.id === 'cinder') { /* ash cones + lava dots */
      c.fillStyle = 'rgba(30,18,20,0.75)';
      c.beginPath(); c.moveTo(px - 13, py + 8); c.lineTo(px, py - 13); c.lineTo(px + 13, py + 8);
      c.closePath(); c.fill();
      c.fillStyle = '#ff7a3c'; c.beginPath(); c.arc(px, py - 12, 3, 0, 6.283); c.fill();
    } else if (region.id === 'obsidian') { /* crystals */
      c.fillStyle = h > 0.65 ? '#9be7ff' : '#7a5cff';
      c.beginPath(); c.moveTo(px - 5, py + 8); c.lineTo(px, py - 13); c.lineTo(px + 5, py + 8);
      c.closePath(); c.fill();
    } else if (region.id === 'heartland' && h > 0.62) { /* wheat plots */
      c.fillStyle = 'rgba(232,196,106,0.75)';
      c.fillRect(px - 15, py - 8, 30, 16);
      c.strokeStyle = 'rgba(170,128,44,0.8)'; c.lineWidth = 1.4;
      for (let i = 0; i < 3; i++) {
        c.beginPath(); c.moveTo(px - 15, py - 3 + i * 5); c.lineTo(px + 15, py - 3 + i * 5); c.stroke();
      }
    } else { /* forest dots everywhere else */
      c.fillStyle = region.tree;
      for (let i = 0; i < 3; i++) {
        const ox = (hash2(gx + i, gy) - 0.5) * 30, oy = (hash2(gx, gy + i) - 0.5) * 20;
        c.beginPath(); c.arc(px + ox, py + oy, 5.4, 0, 6.283); c.fill();
        c.beginPath(); c.moveTo(px + ox - 5, py + oy + 4);
        c.lineTo(px + ox, py + oy - 10); c.lineTo(px + ox + 5, py + oy + 4);
        c.closePath(); c.fill();
      }
    }
  }
  /* Mount Ignivar on the atlas */
  const vx = x + 5780 * sx, vy = y + 430 * sy;
  c.fillStyle = '#5a3436';
  c.beginPath(); c.moveTo(vx - 34, vy + 14); c.lineTo(vx - 9, vy - 30);
  c.lineTo(vx + 9, vy - 30); c.lineTo(vx + 34, vy + 14); c.closePath(); c.fill();
  c.fillStyle = '#ff7a3c'; c.beginPath(); c.ellipse(vx, vy - 30, 10, 4, 0, 0, 6.283); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.75)';
  c.beginPath(); c.arc(vx + 12, vy - 44, 8, 0, 6.283); c.fill();
  c.beginPath(); c.arc(vx + 24, vy - 56, 11, 0, 6.283); c.fill();
}

export function drawAtlas(c, G, view, t) {
  c.fillStyle = 'rgba(8,8,18,0.72)'; c.fillRect(0, 0, view.w, view.h);
  const { x, y, w, h } = MAP_RECT;
  c.fillStyle = '#e9d9ae'; roundRect(c, x - 16, y - 16, w + 32, h + 32, 18); c.fill();
  c.strokeStyle = '#8a6a3a'; c.lineWidth = 4; roundRect(c, x - 16, y - 16, w + 32, h + 32, 18); c.stroke();
  c.strokeStyle = 'rgba(138,106,58,0.6)'; c.lineWidth = 1.6; roundRect(c, x - 7, y - 7, w + 14, h + 14, 13); c.stroke();
  c.save(); roundRect(c, x, y, w, h, 8); c.clip();
  const sx = w / WORLD.w, sy = h / WORLD.h;
  for (const r of REGIONS) {
    const grad = c.createLinearGradient(x + r.x * sx, y + r.y * sy, x + (r.x + r.w) * sx, y + (r.y + r.h) * sy);
    grad.addColorStop(0, r.ground); grad.addColorStop(1, r.ground2);
    c.fillStyle = grad;
    c.fillRect(x + r.x * sx, y + r.y * sy, r.w * sx + 1, r.h * sy + 1);
  }
  drawAtlasTerrain(c, x, y, sx, sy);
  /* lakes + river */
  c.fillStyle = '#5fa8c9';
  for (const L of LAKES) {
    c.beginPath(); c.ellipse(x + L.x * sx, y + L.y * sy, L.rx * sx, L.ry * sy, 0, 0, 6.283); c.fill();
  }
  c.strokeStyle = '#4d8fb5'; c.lineWidth = 9; c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath();
  RIVER.forEach((p, i) => i ? c.lineTo(x + p[0] * sx, y + p[1] * sy) : c.moveTo(x + p[0] * sx, y + p[1] * sy));
  c.stroke();
  /* roads */
  c.strokeStyle = 'rgba(122,90,54,0.95)'; c.lineWidth = 5;
  for (const road of ROADS) {
    c.beginPath();
    road.forEach((p, i) => i ? c.lineTo(x + p[0] * sx, y + p[1] * sy) : c.moveTo(x + p[0] * sx, y + p[1] * sy));
    c.stroke();
  }
  c.strokeStyle = '#e6cd9c'; c.lineWidth = 2.6;
  for (const road of ROADS) {
    c.beginPath();
    road.forEach((p, i) => i ? c.lineTo(x + p[0] * sx, y + p[1] * sy) : c.moveTo(x + p[0] * sx, y + p[1] * sy));
    c.stroke();
  }
  /* gold quest route */
  if (G.questTarget) {
    const p = worldToMap(G.player.x, G.player.y), q = worldToMap(G.questTarget.x, G.questTarget.y);
    c.strokeStyle = '#e8a81c'; c.lineWidth = 4.4; c.setLineDash([11, 8]); c.lineDashOffset = -t * 34;
    c.beginPath(); c.moveTo(p.x, p.y);
    c.quadraticCurveTo((p.x + q.x) / 2, (p.y + q.y) / 2 - 44, q.x, q.y); c.stroke();
    c.setLineDash([]);
    c.fillStyle = '#e8a81c';
    c.beginPath(); c.moveTo(q.x, q.y - 14); c.lineTo(q.x + 10, q.y); c.lineTo(q.x, q.y + 14); c.lineTo(q.x - 10, q.y); c.closePath(); c.fill();
    c.strokeStyle = '#7a5410'; c.lineWidth = 2; c.stroke();
  }
  /* region names */
  c.textAlign = 'center';
  for (const r of REGIONS) {
    const cx = x + (r.x + r.w / 2) * sx, cy = y + (r.y + 215) * sy;
    c.font = '900 19px Georgia, serif';
    c.strokeStyle = 'rgba(26,20,12,0.85)'; c.lineWidth = 4.5; c.lineJoin = 'round';
    c.strokeText(r.name.toUpperCase(), cx, cy);
    c.fillStyle = 'rgba(255,248,228,0.97)';
    c.fillText(r.name.toUpperCase(), cx, cy);
  }
  /* landmarks with labels */
  for (const L of LANDMARKS) {
    const p = worldToMap(L.x, L.y);
    const lit = L.kind === 'beacon' && G.beaconLit(L);
    if (L.kind === 'beacon') {
      const g = c.createRadialGradient(p.x, p.y, 1, p.x, p.y, lit ? 34 : 20);
      g.addColorStop(0, lit ? 'rgba(255,240,180,0.95)' : 'rgba(255,170,80,0.75)');
      g.addColorStop(1, 'rgba(255,150,60,0)');
      c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y, lit ? 34 : 20, 0, 6.283); c.fill();
      c.fillStyle = '#39415a';
      c.beginPath(); c.moveTo(p.x - 6, p.y + 9); c.lineTo(p.x - 3.5, p.y - 12); c.lineTo(p.x + 3.5, p.y - 12); c.lineTo(p.x + 6, p.y + 9); c.closePath(); c.fill();
      c.fillStyle = '#ffd76a'; c.beginPath(); c.arc(p.x, p.y - 16, 5, 0, 6.283); c.fill();
    } else if (L.kind === 'shrine') {
      c.fillStyle = '#9be7ff';
      c.beginPath(); c.moveTo(p.x, p.y - 11); c.lineTo(p.x + 7, p.y); c.lineTo(p.x, p.y + 11); c.lineTo(p.x - 7, p.y); c.closePath(); c.fill();
      c.strokeStyle = '#2c5d7a'; c.lineWidth = 1.6; c.stroke();
    } else if (L.kind === 'colossus' || L.kind === 'spire') {
      c.fillStyle = L.kind === 'spire' ? '#bff1ff' : '#c9b078';
      c.beginPath(); c.moveTo(p.x - 8, p.y + 10); c.lineTo(p.x, p.y - 20); c.lineTo(p.x + 8, p.y + 10);
      c.closePath(); c.fill();
      c.strokeStyle = '#39415a'; c.lineWidth = 1.8; c.stroke();
      c.fillStyle = '#ffd76a'; c.beginPath(); c.arc(p.x, p.y - 23, 3.6, 0, 6.283); c.fill();
    } else {
      c.fillStyle = '#fff8e8'; c.beginPath(); c.arc(p.x, p.y, 5.5, 0, 6.283); c.fill();
      c.strokeStyle = '#5a4632'; c.lineWidth = 2; c.stroke();
    }
    c.font = '700 12.5px Georgia, serif';
    const tw = c.measureText(L.name).width;
    c.fillStyle = 'rgba(24,20,12,0.55)';
    roundRect(c, p.x - tw / 2 - 6, p.y + 12, tw + 12, 18, 8); c.fill();
    c.fillStyle = '#fff3d8'; c.fillText(L.name, p.x, p.y + 25);
  }
  /* bandit camps, live caravans, fishing spots */
  for (const camp of G.camps) {
    const p = worldToMap(camp.x, camp.y);
    c.fillStyle = camp.cleared ? '#ffd76a' : '#e2483d';
    c.beginPath(); c.moveTo(p.x, p.y - 9); c.lineTo(p.x + 8, p.y + 6); c.lineTo(p.x - 8, p.y + 6);
    c.closePath(); c.fill();
    c.strokeStyle = 'rgba(24,18,12,0.85)'; c.lineWidth = 1.6; c.stroke();
    c.font = '900 10px Georgia, serif'; c.fillStyle = '#ffffff';
    c.fillText(camp.cleared ? '★' : '☠', p.x, p.y + 4);
  }
  for (const cv of G.caravans) {
    const p = worldToMap(cv.x, cv.y);
    c.fillStyle = 'rgba(255,255,255,0.35)';
    c.beginPath(); c.arc(p.x, p.y, 10 + Math.sin(t * 3.4) * 2, 0, 6.283); c.fill();
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(p.x, p.y, 5.4, 0, 6.283); c.fill();
    c.strokeStyle = '#8a6a3a'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#8a6a3a'; c.font = '900 8.5px Georgia, serif';
    c.fillText('◆', p.x, p.y + 3);
  }
  c.fillStyle = '#2e7ea6';
  for (const spot of FISHING_SPOTS) {
    const p = worldToMap(spot.x, spot.y);
    c.beginPath(); c.ellipse(p.x, p.y, 6.4, 3.4, 0, 0, 6.283); c.fill();
    c.beginPath(); c.moveTo(p.x + 5, p.y); c.lineTo(p.x + 10, p.y - 4); c.lineTo(p.x + 10, p.y + 4);
    c.closePath(); c.fill();
  }
  /* bosses */
  for (const b of G.bosses) {
    if (!b.alive) continue;
    const p = worldToMap(b.x, b.y);
    c.fillStyle = b.color; c.beginPath(); c.arc(p.x, p.y, 11, 0, 6.283); c.fill();
    c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.stroke();
    c.font = '13px Georgia, serif'; c.fillStyle = '#ffffff';
    c.fillText('☠', p.x, p.y + 4.5);
  }
  /* discovered relics (Moonlit Lens) + player */
  if (G.player.relicLens) {
    c.fillStyle = '#9be7ff';
    for (const r of G.relics) {
      if (r.taken) continue;
      const p = worldToMap(r.x, r.y);
      c.beginPath(); c.arc(p.x, p.y, 3.4, 0, 6.283); c.fill();
    }
  }
  const pp = worldToMap(G.player.x, G.player.y);
  c.fillStyle = 'rgba(255,215,106,0.4)';
  c.beginPath(); c.arc(pp.x, pp.y, 17 + Math.sin(t * 4) * 3.5, 0, 6.283); c.fill();
  c.save(); c.translate(pp.x, pp.y); c.rotate(G.player.face + Math.PI / 2);
  c.fillStyle = '#ffffff';
  c.beginPath(); c.moveTo(0, -15); c.lineTo(9.5, 11); c.lineTo(0, 5); c.lineTo(-9.5, 11); c.closePath(); c.fill();
  c.strokeStyle = '#39415a'; c.lineWidth = 2; c.stroke();
  c.restore();
  c.font = '800 13px Georgia, serif'; c.fillStyle = '#39415a';
  c.fillText('YOU', pp.x, pp.y + 30);
  c.restore();
  /* compass rose + footer */
  const rx = x + w - 52, ry = y + 56;
  c.save(); c.translate(rx, ry);
  c.fillStyle = 'rgba(255,248,228,0.9)'; c.beginPath(); c.arc(0, 0, 34, 0, 6.283); c.fill();
  c.strokeStyle = '#8a6a3a'; c.lineWidth = 2.4; c.stroke();
  for (let i = 0; i < 4; i++) {
    c.save(); c.rotate(i * Math.PI / 2);
    c.fillStyle = i === 0 ? '#c2483d' : '#8a6a3a';
    c.beginPath(); c.moveTo(0, -29); c.lineTo(7, 0); c.lineTo(-7, 0); c.closePath(); c.fill();
    c.restore();
  }
  c.font = '900 15px Georgia, serif'; c.fillStyle = '#c2483d'; c.textAlign = 'center';
  c.fillText('N', 0, -40);
  c.restore();
  c.font = '900 25px Georgia, serif'; c.fillStyle = '#f4e3b2'; c.textAlign = 'left';
  c.fillText('ATLAS OF THE AURELION WILDS', x + 6, y - 28);
  c.font = '700 14.5px Georgia, serif'; c.fillStyle = '#e8d5a8'; c.textAlign = 'right';
  c.fillText('Click a ◆ shrine or lit beacon to fast-travel · M to close', x + w - 6, y + h + 36);
  c.textAlign = 'left';
  c.fillText('☠ wyrm   ⚑ camp   ◆ caravan   🐟 fishing   🔥 beacon   — gold route = quest', x + 6, y + h + 36);
}
