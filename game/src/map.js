/* Aurelion Wilds — the atlas: a parchment map of all 9 regions with
   roads, river, lakes, 18 labelled landmarks, boss skulls, the gold
   quest route and click-to-fast-travel shrines. */
import { WORLD, REGIONS, LANDMARKS } from './data.js';
import { ROADS, RIVER, LAKES, roundRect } from './render-world.js';

export const MAP_RECT = { x: 90, y: 74, w: 1100, h: 640 };
export function mapScale() { return MAP_RECT.w / WORLD.w; }
export function worldToMap(wx, wy) {
  return { x: MAP_RECT.x + wx * mapScale(), y: MAP_RECT.y + wy * (MAP_RECT.h / WORLD.h) };
}
export function mapToWorld(mx, my) {
  return { x: (mx - MAP_RECT.x) / mapScale(), y: (my - MAP_RECT.y) / (MAP_RECT.h / WORLD.h) };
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
    c.fillStyle = r.ground;
    c.fillRect(x + r.x * sx, y + r.y * sy, r.w * sx + 1, r.h * sy + 1);
    c.fillStyle = 'rgba(255,255,255,0.10)';
    c.fillRect(x + r.x * sx, y + r.y * sy, r.w * sx, 26);
  }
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
    c.fillStyle = 'rgba(30,24,14,0.55)';
    c.fillText(r.name.toUpperCase(), cx + 1.5, cy + 1.5);
    c.fillStyle = 'rgba(255,248,228,0.95)';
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
  c.font = '900 25px Georgia, serif'; c.fillStyle = '#5a4632'; c.textAlign = 'left';
  c.fillText('ATLAS OF THE AURELION WILDS', x + 6, y - 28);
  c.font = '700 14.5px Georgia, serif'; c.fillStyle = '#7a5f36'; c.textAlign = 'right';
  c.fillText('Click a ◆ shrine or lit beacon to fast-travel · M to close', x + w - 6, y + h + 36);
  c.textAlign = 'left';
  c.fillText('☠ wyrm   ◆ shrine   🔥 beacon   — gold route = current quest', x + 6, y + h + 36);
}
