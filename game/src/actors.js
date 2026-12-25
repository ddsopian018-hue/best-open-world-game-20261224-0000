/* Aurelion Wilds — actors: the Warden, sky-drake, 8 foe kinds, 6 wyrm
   bosses with telegraphed attacks, wardens (NPCs), shards and relics. */
import { WORLD, REGIONS, BOSSES, RELIC_NAMES, WARDENS, FOE_KINDS, seeded } from './data.js';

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
  return { foes, bosses, relics, shards, wardens, particles: [], floaters: [], projectiles: [] };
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
