/* Aurelion Wilds — actors: the Warden, sky-drake, 9 foe kinds, 6 wyrm
   bosses with telegraphed attacks, wardens, 12 bandit camps, 6 road
   caravans, 9 wildlife herds and bird flocks: a world that moves. */
import {
  WORLD, REGIONS, BOSSES, RELIC_NAMES, WARDENS, FOE_KINDS,
  CAMPS, CARAVANS, HERDS, seeded,
} from './data.js';

export function makePlayer() {
  return {
    x: 3050, y: 2420, vx: 0, vy: 0, face: -0.6, walk: 0, moving: false,
    hp: 160, maxHp: 160, stamina: 100, level: 1, xp: 0, xpNext: 100,
    shards: 0, potions: 3, mounted: false, drakeUnlocked: true,
    swordCd: 0, dashCd: 0, fireCd: 0, hurtT: 0, swingT: 0, swingDir: 0,
    dmgMul: 1, speedMul: 1, drakeMul: 1, dashMul: 1, magnet: 90, dead: false,
  };
}

export function makeWorldState() {
  const rnd = seeded(20261225);
  const foes = [];
  for (const r of REGIONS) {
    const kind = FOE_KINDS[r.foe];
    for (let i = 0; i < 16; i++) {
      foes.push({
        kind: r.foe, label: kind.label, x: r.x + 140 + rnd() * (r.w - 280),
        y: r.y + 140 + rnd() * (r.h - 280), hp: kind.hp, maxHp: kind.hp,
        dmg: kind.dmg, speed: kind.speed, color: kind.color, accent: kind.accent,
        scale: kind.scale, face: rnd() * 6.28, state: 'idle', t: rnd() * 3,
        windup: 0, flash: 0, homeX: 0, homeY: 0, alive: true,
      });
    }
  }
  foes.forEach(f => { f.homeX = f.x; f.homeY = f.y; });

  const bosses = BOSSES.map((b, i) => ({
    ...b, idx: i, maxHp: b.hp, face: 2.6, state: 'sleep', t: i * 1.7,
    attackT: 2.2, telegraph: null, flash: 0, alive: true, enraged: false, phase: 1,
  }));

  const relics = RELIC_NAMES.map((name, i) => {
    const r = REGIONS[i % REGIONS.length];
    return {
      name, effect: i % 8, taken: false,
      x: r.x + 260 + rnd() * (r.w - 520), y: r.y + 240 + rnd() * (r.h - 480),
    };
  });
  /* first relics sit on the early route so the first minute pays off */
  relics[0].x = 3180; relics[0].y = 2260;
  relics[1].x = 3420; relics[1].y = 2620;
  relics[2].x = 3650; relics[2].y = 2280;

  const shards = [];
  for (let i = 0; i < 180; i++) {
    shards.push({ x: 120 + rnd() * (WORLD.w - 240), y: 120 + rnd() * (WORLD.h - 240), taken: false, bob: rnd() * 6.28 });
  }
  for (let i = 0; i < 14; i++) { /* a glittering trail from village to first beacon */
    shards[i].x = 2920 + i * 34 + (rnd() - 0.5) * 60;
    shards[i].y = 2400 - i * 26 + (rnd() - 0.5) * 60;
  }

  const wardens = WARDENS.map(w => ({ ...w, bob: rnd() * 6.28, hue: Math.floor(rnd() * 360) }));

  /* 12 bandit camps, 3 bandits each (36 more foes, 180 in all).
     Camp bandits never respawn: a cleared camp stays cleared. */
  const camps = CAMPS.map((cp, i) => ({ ...cp, idx: i, cleared: false, looted: false }));
  const bk = FOE_KINDS.bandit;
  for (const cp of camps) {
    for (let i = 0; i < 3; i++) {
      const a = i * 2.1 + cp.idx, bx = cp.x + Math.cos(a) * 95, by = cp.y + Math.sin(a) * 70;
      foes.push({
        kind: 'bandit', label: bk.label, camp: cp.idx, x: bx, y: by,
        hp: bk.hp, maxHp: bk.hp, dmg: bk.dmg, speed: bk.speed,
        color: bk.color, accent: bk.accent, scale: bk.scale,
        face: a + 1.57, state: 'idle', t: rnd() * 3,
        windup: 0, flash: 0, homeX: bx, homeY: by, alive: true,
      });
    }
  }

  const caravans = CARAVANS.map(cv => ({
    ...cv, x: 0, y: 0, face: 0, pause: 0, tradeCd: 0, wheel: 0,
  }));

  const herds = HERDS.map(h => ({
    ...h, flee: 0,
    animals: Array.from({ length: 7 }, (_, i) => ({
      ox: (rnd() - 0.5) * 300, oy: (rnd() - 0.5) * 190,
      face: rnd() * 6.28, graze: rnd() * 6.28, scale: 0.85 + rnd() * 0.35,
      stag: i < 2,
    })),
  }));

  const flocks = [
    { x: 2700, y: 2100, vx: 62, vy: -18, n: 9 },
    { x: 1400, y: 2300, vx: 48, vy: 26, n: 7 },
    { x: 4600, y: 2600, vx: -55, vy: -22, n: 11 },
  ];
  return {
    foes, bosses, relics, shards, wardens, camps, caravans, herds, flocks,
    particles: [], floaters: [], projectiles: [], fishJumps: [],
  };
}

/* Caravans travel the road polylines by arc length, pausing at each
   end of the route before turning around: traffic on every road. */
const roadLengths = new Map();
function roadPoint(road, t) {
  let seg = roadLengths.get(road);
  if (!seg) {
    seg = [0];
    for (let i = 1; i < road.length; i++) {
      seg.push(seg[i - 1] + Math.hypot(road[i][0] - road[i - 1][0], road[i][1] - road[i - 1][1]));
    }
    roadLengths.set(road, seg);
  }
  const total = seg[seg.length - 1], want = Math.max(0, Math.min(1, t)) * total;
  let i = 1;
  while (i < seg.length - 1 && seg[i] < want) i++;
  const f = (want - seg[i - 1]) / Math.max(1, seg[i] - seg[i - 1]);
  const x = road[i - 1][0] + (road[i][0] - road[i - 1][0]) * f;
  const y = road[i - 1][1] + (road[i][1] - road[i - 1][1]) * f;
  return { x, y, face: Math.atan2(road[i][1] - road[i - 1][1], road[i][0] - road[i - 1][0]), total };
}

export function stepCaravan(G, cv, dt) {
  const road = G.roads[cv.road];
  cv.tradeCd = Math.max(0, cv.tradeCd - dt);
  if (cv.pause > 0) {
    cv.pause -= dt;
  } else {
    const here = roadPoint(road, cv.t);
    cv.t += cv.dir * (74 * dt) / here.total;
    cv.wheel += dt * 3.4;
    if (cv.t >= 1) { cv.t = 1; cv.dir = -1; cv.pause = 7; }
    if (cv.t <= 0) { cv.t = 0; cv.dir = 1; cv.pause = 7; }
  }
  const p = roadPoint(road, cv.t);
  cv.x = p.x; cv.y = p.y;
  cv.face = cv.dir > 0 ? p.face : p.face + Math.PI;
}

export function stepHerd(G, herd, dt) {
  const p = G.player;
  const d = Math.hypot(p.x - herd.x, p.y - herd.y);
  herd.flee = Math.max(0, herd.flee - dt);
  if (d < 300 && (p.mounted || p.moving)) herd.flee = 1.6;
  for (const a of herd.animals) {
    a.graze += dt;
    if (herd.flee > 0) {
      const away = Math.atan2(herd.y + a.oy - p.y, herd.x + a.ox - p.x);
      a.face = away;
      a.ox += Math.cos(away) * 215 * dt;
      a.oy += Math.sin(away) * 215 * dt;
      a.ox = Math.max(-460, Math.min(460, a.ox));
      a.oy = Math.max(-330, Math.min(330, a.oy));
    } else if (Math.sin(a.graze * 0.31) > 0.86) {
      a.face += dt * 0.7;
      a.ox += Math.cos(a.face) * 16 * dt;
      a.oy += Math.sin(a.face) * 16 * dt;
    }
  }
}

export function stepFlock(flock, dt) {
  flock.x += flock.vx * dt;
  flock.y += flock.vy * dt + Math.sin(flock.x * 0.004) * 14 * dt;
  if (flock.x < -200) flock.x = WORLD.w + 200;
  if (flock.x > WORLD.w + 200) flock.x = -200;
  if (flock.y < 120) flock.vy = Math.abs(flock.vy);
  if (flock.y > WORLD.h - 120) flock.vy = -Math.abs(flock.vy);
}

export function spawnParticles(G, x, y, n, color, speed, life, size, grav) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.283, s = speed * (0.3 + Math.random() * 0.7);
    G.particles.push({
      x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - speed * 0.25,
      life: life * (0.5 + Math.random() * 0.8), maxLife: life,
      color, size: size * (0.6 + Math.random() * 0.9), grav: grav || 0,
    });
  }
}

export function addFloater(G, x, y, text, color, big) {
  G.floaters.push({ x, y, text, color: color || '#ffe9a3', t: 0, big: !!big });
}

export function stepFoe(G, f, dt) {
  if (!f.alive) return;
  const p = G.player;
  const dx = p.x - f.x, dy = p.y - f.y, dist = Math.hypot(dx, dy);
  f.flash = Math.max(0, f.flash - dt * 6);
  f.t += dt;
  if (f.windup > 0) {
    f.windup -= dt;
    if (f.windup <= 0 && dist < 86 && !p.mounted) G.hurtPlayer(f.dmg, f.x, f.y);
    return;
  }
  if (dist < 430 && !p.mounted) {
    f.face = Math.atan2(dy, dx);
    /* separation: packmates shoulder past each other instead of stacking */
    for (const other of G.foes) {
      if (other === f || !other.alive) continue;
      const ox = f.x - other.x, oy = f.y - other.y, od = Math.hypot(ox, oy);
      if (od > 0.01 && od < 58) { f.x += (ox / od) * 46 * dt; f.y += (oy / od) * 46 * dt; }
    }
    if (dist > 62) { f.x += Math.cos(f.face) * f.speed * dt; f.y += Math.sin(f.face) * f.speed * dt; }
    else if (f.t > 1.1) { f.windup = 0.45; f.t = 0; }
  } else {
    const hx = f.homeX - f.x, hy = f.homeY - f.y, hd = Math.hypot(hx, hy);
    if (hd > 30) { f.face = Math.atan2(hy, hx); f.x += Math.cos(f.face) * f.speed * 0.35 * dt; f.y += Math.sin(f.face) * f.speed * 0.35 * dt; }
    else f.face += Math.sin(f.t * 0.7) * dt * 0.6;
  }
}

export function stepBoss(G, b, dt) {
  if (!b.alive) return;
  const p = G.player;
  const dx = p.x - b.x, dy = p.y - b.y, dist = Math.hypot(dx, dy);
  b.flash = Math.max(0, b.flash - dt * 6);
  b.t += dt;
  const aggro = dist < 780;
  if (b.state === 'sleep' && aggro) {
    b.state = 'fight'; G.onBossWake(b);
  }
  if (b.state !== 'fight') return;
  if (!b.enraged && b.hp < b.maxHp * 0.35) {
    b.enraged = true; b.phase = 2;
    G.toast(b.name + ' is ENRAGED — faster telegraphs!');
    spawnParticles(G, b.x, b.y - 60, 60, b.color, 260, 1.1, 5, 120);
  }
  b.face = Math.atan2(dy, dx);
  const pace = b.enraged ? 118 : 82;
  if (dist > 210) { b.x += Math.cos(b.face) * pace * dt; b.y += Math.sin(b.face) * pace * dt; }
  else if (dist < 130) { b.x -= Math.cos(b.face) * pace * 0.5 * dt; b.y -= Math.sin(b.face) * pace * 0.5 * dt; }
  b.attackT -= dt;
  if (b.telegraph) {
    b.telegraph.t -= dt;
    if (b.telegraph.t <= 0) {
      const tg = b.telegraph; b.telegraph = null;
      spawnParticles(G, tg.x, tg.y, 46, b.color, 300, 0.9, 6, 260);
      spawnParticles(G, tg.x, tg.y, 26, '#ffffff', 180, 0.5, 4, 0);
      G.shake = Math.max(G.shake, 9);
      G.sfxRoar();
      if (Math.hypot(p.x - tg.x, p.y - tg.y) < tg.r && !p.mounted) G.hurtPlayer(b.enraged ? 34 : 24, tg.x, tg.y);
      if (tg.kind === 'breath') {
        for (let i = 0; i < 7; i++) {
          const a = b.face + (i - 3) * 0.13;
          G.projectiles.push({ x: b.x, y: b.y - 40, vx: Math.cos(a) * 380, vy: Math.sin(a) * 380, life: 1.6, dmg: 16, color: b.color, hostile: true, r: 13 });
        }
      }
    }
  } else if (b.attackT <= 0 && dist < 900) {
    const kinds = ['slam', 'breath', 'ring'];
    const kind = kinds[Math.floor(Math.random() * kinds.length)];
    const warn = b.enraged ? 0.75 : 1.05;
    if (kind === 'slam') b.telegraph = { kind, x: p.x, y: p.y, r: 150, t: warn, max: warn };
    else if (kind === 'ring') b.telegraph = { kind, x: b.x, y: b.y, r: 270, t: warn, max: warn };
    else b.telegraph = { kind, x: b.x + Math.cos(b.face) * 260, y: b.y + Math.sin(b.face) * 260, r: 170, t: warn, max: warn };
    b.attackT = b.enraged ? 2.1 : 2.9;
  }
  if (dist > 1500) { b.state = 'sleep'; b.hp = Math.min(b.maxHp, b.hp + b.maxHp * 0.25); }
}
