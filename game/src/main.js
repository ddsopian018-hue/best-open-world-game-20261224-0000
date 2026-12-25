/* Aurelion Wilds — main loop: input, combat, quest chain, bandit
   camps, road caravans, wildlife, fishing, day/night with aurora,
   weather, save game, and the render order that frames every scene. */
import {
  WORLD, LANDMARKS, QUESTS, RELIC_EFFECTS, REGION_TAGLINES,
  FISHING_SPOTS, FISH, regionAt,
} from './data.js';
import {
  makePlayer, makeWorldState, stepFoe, stepBoss,
  stepCaravan, stepHerd, stepFlock, spawnParticles, addFloater,
} from './actors.js';
import {
  ROADS, LAKES, drawTerrain, drawProps, drawLandmark, drawWarden, drawPlayer,
  drawFoe, drawBoss, drawPickups, drawRoute, drawParticles, drawWeather,
  drawCamp, drawCaravan, drawHerd, drawFlock, drawFishingSpots,
  drawFishJumps, drawAuroraAndStars,
} from './render-world.js';
import {
  drawQuestTracker, drawCompass, drawMinimap, drawVitals, drawHotbar,
  drawCounters, drawBossBar, drawToastAndBanner, drawRelicPanel,
  drawFishingBar, drawTitle, drawDeath, drawVictory,
} from './hud.js';
import { drawAtlas, mapToWorld, MAP_RECT } from './map.js';
import { sfx, ensureAudio, startAmbience } from './audio.js';

const canvas = document.getElementById('game');
const c = canvas.getContext('2d');
const view = { w: 1280, h: 800 };
const params = new URLSearchParams(location.search);
const scene = params.get('scene');

const G = {
  ...makeWorldState(),
  player: makePlayer(),
  roads: ROADS,
  cam: { x: 0, y: 0 }, shake: 0, time: 0, dayT: 0.32, zoom: 0.86,
  questIdx: 0, questBase: 0, kills: 0, started: false, paused: false,
  showMap: false, showRelics: false, dialogue: null,
  toastText: '', toastT: 0, bannerTitle: '', bannerSub: '', bannerT: 0,
  region: null, regionId: '', activeBoss: null, victory: false, victoryShown: false,
  fishing: null, fishTimer: 2,
};
G.questTarget = QUESTS[0];

G.toast = (msg) => { G.toastText = msg; G.toastT = 3.6; };
G.banner = (title, sub) => { G.bannerTitle = title; G.bannerSub = sub; G.bannerT = 3.4; };
G.sfxRoar = () => sfx.roar();
G.relicEffectText = (r) => RELIC_EFFECTS[r.effect];
G.beaconLit = (L) => {
  const order = ['heartland', 'frostmere', 'verdant', 'cinder', 'reedmere', 'obsidian'];
  const idx = order.indexOf(L.region);
  return idx >= 0 && !G.bosses[idx].alive;
};
G.questProgress = () => {
  const q = QUESTS[G.questIdx];
  if (!q || !q.need) return '';
  const have = q.kind === 'shards' ? G.player.shards
    : q.kind === 'relics' ? G.relics.filter(r => r.taken).length
    : G.kills - G.questBase;
  return '(' + Math.min(have, q.need) + '/' + q.need + ')';
};
G.hurtPlayer = (dmg, fromX, fromY) => {
  const p = G.player;
  if (p.dead || p.hurtT > 0.25) return;
  p.hp -= dmg; p.hurtT = 0.55; G.shake = Math.max(G.shake, 7);
  sfx.hurt();
  spawnParticles(G, p.x, p.y - 40, 14, '#ff7a6b', 170, 0.6, 4, 160);
  addFloater(G, p.x, p.y - 96, '-' + dmg, '#ff9a8a');
  const a = Math.atan2(p.y - fromY, p.x - fromX);
  p.x += Math.cos(a) * 26; p.y += Math.sin(a) * 26;
  if (p.hp <= 0) { p.hp = 0; p.dead = true; }
};
G.onBossWake = (b) => {
  sfx.roar();
  G.banner(b.name.toUpperCase(), b.title + ' — dodge the red telegraphs!');
  G.activeBoss = b;
};

const keys = new Set();
let mouse = { x: view.w / 2, y: view.h / 2, down: false };

function gainXp(n) {
  const p = G.player;
  p.xp += n;
  while (p.xp >= p.xpNext) {
    p.xp -= p.xpNext; p.level++; p.xpNext = Math.round(p.xpNext * 1.45);
    p.maxHp += 18; p.hp = p.maxHp; p.dmgMul += 0.08;
    G.toast('Level ' + p.level + '! Health restored, sword sharpened.');
    sfx.levelup();
    spawnParticles(G, p.x, p.y - 50, 50, '#ffd76a', 220, 1.1, 4.5, -60);
    addFloater(G, p.x, p.y - 120, 'LEVEL ' + p.level, '#ffd76a', true);
  }
}

function applyRelic(r) {
  const p = G.player;
  switch (r.effect) {
    case 0: p.speedMul += 0.12; break;
    case 1: p.dmgMul += 0.15; break;
    case 2: p.maxHp += 25; p.hp += 25; break;
    case 3: p.drakeMul += 0.2; break;
    case 4: p.relicLens = true; break;
    case 5: p.dashMul *= 0.8; break;
    case 6: p.fireMul = (p.fireMul || 1) + 0.5; break;
    case 7: p.potions += 1; break;
  }
}

function completeQuest() {
  const q = QUESTS[G.questIdx];
  if (!q) return;
  sfx.quest();
  gainXp(60 + G.questIdx * 14);
  G.player.potions = Math.min(6, G.player.potions + 1);
  G.toast('Quest complete: ' + q.name + '  (+XP, +1 potion)');
  addFloater(G, G.player.x, G.player.y - 130, 'QUEST COMPLETE', '#a8e063', true);
  G.questIdx++;
  G.questBase = G.kills;
  const next = QUESTS[G.questIdx];
  G.questTarget = next ? { x: next.x, y: next.y } : null;
  if (next) setTimeout(() => G.banner(next.name.toUpperCase(), next.text), 900);
  saveGame();
}

function checkQuest() {
  const q = QUESTS[G.questIdx];
  if (!q) return;
  const p = G.player;
  const near = Math.hypot(p.x - q.x, p.y - q.y) < 150;
  if (q.kind === 'talk' && near && G.dialogue) completeQuest();
  else if (q.kind === 'reach' && near) completeQuest();
  else if (q.kind === 'drake' && near && p.mounted) completeQuest();
  else if (q.kind === 'shards' && p.shards >= q.need) completeQuest();
  else if (q.kind === 'relics' && G.relics.filter(r => r.taken).length >= q.need) completeQuest();
  else if (q.kind === 'slay' && G.kills - G.questBase >= q.need) completeQuest();
  else if (q.kind === 'boss' && !G.bosses[q.boss].alive) completeQuest();
}

function damageFoe(f, dmg, dir) {
  f.hp -= dmg; f.flash = 1;
  f.x += Math.cos(dir) * 22; f.y += Math.sin(dir) * 22;
  spawnParticles(G, f.x, f.y - 30, 10, f.accent, 190, 0.55, 4, 200);
  addFloater(G, f.x, f.y - 78, String(Math.round(dmg)), '#ffe9a3');
  sfx.hit();
  if (f.hp <= 0 && f.alive) {
    f.alive = false; G.kills++;
    gainXp(26);
    spawnParticles(G, f.x, f.y - 26, 34, f.color, 240, 0.9, 5, 220);
    spawnParticles(G, f.x, f.y - 26, 16, '#ffd76a', 160, 1, 4, -40);
    addFloater(G, f.x, f.y - 96, f.label + ' slain', '#a8e063');
    if (Math.random() < 0.4) G.shards.push({ x: f.x, y: f.y, taken: false, bob: Math.random() * 6 });
    if (f.camp === undefined) { /* wild foes return; camp bandits do not */
      setTimeout(() => { f.alive = true; f.hp = f.maxHp; f.x = f.homeX; f.y = f.homeY; }, 45000);
    }
  }
}

function damageBoss(b, dmg, dir) {
  if (!b.alive) return;
  if (b.state === 'sleep') { b.state = 'fight'; G.onBossWake(b); }
  b.hp -= dmg; b.flash = 1; G.activeBoss = b;
  spawnParticles(G, b.x + Math.cos(dir) * 60, b.y - 110, 12, b.color, 220, 0.6, 5, 180);
  addFloater(G, b.x, b.y - 250, String(Math.round(dmg)), '#ffd76a');
  sfx.hit();
  if (b.hp <= 0) {
    b.alive = false; b.telegraph = null;
    if (G.activeBoss === b) G.activeBoss = null;
    sfx.beacon();
    G.banner('BEACON RELIT', b.name + ' has fallen — light returns to ' + regionAt(b.x, b.y).name);
    spawnParticles(G, b.x, b.y - 120, 130, b.color, 380, 1.6, 6, 140);
    spawnParticles(G, b.x, b.y - 120, 80, '#ffe9a3', 260, 1.8, 5, -80);
    gainXp(320);
    G.player.potions = Math.min(6, G.player.potions + 2);
    if (G.bosses.every(x => !x.alive)) { G.victory = true; }
    saveGame();
  }
}

/* Clearing a bandit camp: all 3 bandits down opens the loot chest. */
function checkCamps() {
  for (const camp of G.camps) {
    if (camp.cleared) continue;
    const standing = G.foes.some(f => f.camp === camp.idx && f.alive);
    if (standing) continue;
    camp.cleared = true; camp.looted = true;
    const loot = 12 + camp.idx * 2;
    G.player.shards += loot;
    G.player.potions = Math.min(6, G.player.potions + 1);
    gainXp(90);
    sfx.quest();
    G.banner('CAMP CLEARED', camp.name + ' — chest looted: +' + loot + ' dawn shards, +1 potion');
    addFloater(G, camp.x, camp.y - 150, 'CAMP CLEARED ★', '#ffd76a', true);
    spawnParticles(G, camp.x, camp.y - 60, 70, '#ffd76a', 260, 1.3, 5, -60);
    saveGame();
  }
}

/* Fishing: E at a dock starts the cast, E again stops the marker.
   Green lands a fish, the gold centre lands the Golden Koi. */
function startFishing(spot) {
  G.fishing = {
    spot, marker: 0, dir: 1, speed: 0.85 + Math.random() * 0.4,
    zone: 0.3 + Math.random() * 0.45, zoneW: 0.2, t: 0,
  };
  sfx.swing();
  G.toast('Cast at ' + spot.name + ' — press E when the marker crosses the green!');
}
function resolveFishing() {
  const f = G.fishing;
  if (!f) return;
  G.fishing = null;
  const inZone = f.marker >= f.zone && f.marker <= f.zone + f.zoneW;
  const inGold = f.marker >= f.zone + f.zoneW * 0.36 && f.marker <= f.zone + f.zoneW * 0.64;
  if (!inZone) {
    sfx.dash();
    G.toast('Splash — it slipped the hook. Cast again with E.');
    spawnParticles(G, f.spot.x + 6, f.spot.y + 66, 18, '#bff1ff', 130, 0.7, 4, 160);
    return;
  }
  const fish = inGold ? FISH[2] : FISH[Math.floor(Math.random() * FISH.length)];
  const p = G.player;
  p.hp = Math.min(p.maxHp, p.hp + fish.heal);
  gainXp(fish.xp);
  sfx.relic();
  G.toast('Caught a ' + fish.name + '! +' + fish.heal + ' HP, +' + fish.xp + ' XP');
  addFloater(G, p.x, p.y - 120, '🎣 ' + fish.name, '#bff1ff', true);
  spawnParticles(G, f.spot.x + 6, f.spot.y + 60, 34, '#bff1ff', 190, 0.9, 4.5, 140);
}

/* Caravan trade: 10 dawn shards for a potion, plus a warm meal. */
function tradeWithCaravan(cv) {
  const p = G.player;
  if (cv.tradeCd > 0) {
    G.dialogue = { name: cv.name, line: 'Safe roads, Warden. My wagon rolls on — catch me further down the road.' };
    return;
  }
  cv.tradeCd = 75;
  cv.pause = Math.max(cv.pause, 4);
  p.hp = Math.min(p.maxHp, p.hp + 30);
  if (p.shards >= 10 && p.potions < 6) {
    p.shards -= 10; p.potions++;
    G.dialogue = {
      name: cv.name,
      line: 'Ten dawn shards for a full potion, and stew on the house (+30 HP). ' +
        'Bandit camps fly red banners — clear one and its chest is yours. ' +
        'Fish the docks when the road runs long; the Golden Koi loves the gold centre.',
    };
  } else {
    G.dialogue = {
      name: cv.name,
      line: 'Stew and a dry seat by my lantern (+30 HP), no charge. ' +
        'Bring 10 dawn shards next time and I will trade you a potion. ' +
        'Mind the red-banner camps, and try the fishing docks — E to cast, E to strike.',
    };
  }
  sfx.quest();
  spawnParticles(G, cv.x, cv.y - 70, 26, '#ffd76a', 150, 0.9, 4, -50);
}

function swordSwing() {
  const p = G.player;
  if (p.swordCd > 0 || p.mounted || p.dead) return;
  p.swordCd = 0.34; p.swingT = 0.22;
  p.swingDir = Math.atan2(mouse.y / G.zoom + G.cam.y - p.y, mouse.x / G.zoom + G.cam.x - p.x);
  p.face = p.swingDir;
  sfx.swing();
  const dmg = 34 * p.dmgMul * (0.9 + Math.random() * 0.25);
  for (const f of G.foes) {
    if (!f.alive) continue;
    const d = Math.hypot(f.x - p.x, f.y - p.y);
    let da = Math.atan2(f.y - p.y, f.x - p.x) - p.swingDir;
    while (da > Math.PI) da -= Math.PI * 2;
    while (da < -Math.PI) da += Math.PI * 2;
    if (d < 118 && Math.abs(da) < 1.25) damageFoe(f, dmg, p.swingDir);
  }
  for (const b of G.bosses) {
    if (b.alive && Math.hypot(b.x - p.x, b.y - p.y) < 235) damageBoss(b, dmg, p.swingDir);
  }
}

function castFireball() {
  const p = G.player;
  if (p.fireCd > 0 || p.dead) return;
  p.fireCd = 0.9;
  const dir = Math.atan2(mouse.y / G.zoom + G.cam.y - p.y, mouse.x / G.zoom + G.cam.x - p.x);
  p.face = dir;
  sfx.fireball();
  G.projectiles.push({
    x: p.x + Math.cos(dir) * 30, y: p.y - 46 + Math.sin(dir) * 20,
    vx: Math.cos(dir) * 560, vy: Math.sin(dir) * 560,
    life: 1.15 * (p.fireMul || 1), dmg: 42 * p.dmgMul, color: '#ff9a3c', hostile: false, r: 12,
  });
}

function tryInteract() {
  const p = G.player;
  if (G.fishing) { resolveFishing(); return; }
  if (G.dialogue) { G.dialogue = null; return; }
  for (const cv of G.caravans) {
    if (Math.hypot(cv.x - p.x, cv.y - p.y) < 165) { tradeWithCaravan(cv); return; }
  }
  if (!p.mounted) {
    for (const spot of FISHING_SPOTS) {
      if (Math.hypot(spot.x - p.x, spot.y - p.y) < 150) { startFishing(spot); return; }
    }
  }
  let best = null, bd = 130;
  for (const w of G.wardens) {
    const d = Math.hypot(w.x - p.x, w.y - p.y);
    if (d < bd) { bd = d; best = w; }
  }
  if (best) {
    const q = QUESTS[G.questIdx];
    const lines = {
      'Elder Maera': 'Six beacons, six wyrms, one Warden. Follow the gold route, child — and mind the red rings.',
      'Smith Bram': 'Your blade sings true. Briarwolves hate a steady hand and a quicker dash (Q).',
      'Scout Lina': 'Vharok nests by the First Beacon, north-east. Aurelia your drake answers to V — fly when the road runs long.',
      'Frostkeeper Ivo': 'Sylthara froze our bell mid-ring. Thaw her with fireballs (F), Warden.',
      'Druid Senn': 'The Eldertree remembers every relic. TAB shows what you carry; the map (M) shows the way.',
      'Forgewife Asha': 'Bring me dawn shards and I will keep your potions full. Ignivar waits in the ash.',
      'Ferryman Cole': 'Nerezza sings under Reedmere. Do not answer. Strike when her telegraph fades.',
      'Oasis Keeper Zaf': 'Nine palms, one oasis, zero mercy in the Sunscar. Rest here, then ride.',
      'Witchlight Nona': 'Murkfen wraiths fear lantern-light. Yours burns bright enough, dear.',
      'Bard Tilly': 'I am writing your ballad already — six verses, one per wyrm. Make the last one loud!',
      'Gatewatch Orun': 'Umbraxis beyond the gate is the Last Dark itself. Full potions, Warden. Full heart.',
      'Herbalist Pip': 'Relics hide off the road — glints of blue light. Each one bends the road for you.',
    };
    G.dialogue = { name: best.name, line: lines[best.name] || 'Safe roads, Warden.' };
    if (q && q.giver === best.name) G.dialogue.line += '  Quest: ' + q.text;
    p.hp = Math.min(p.maxHp, p.hp + 12);
    sfx.quest();
    checkQuest();
    return;
  }
  for (const L of LANDMARKS) {
    if (Math.hypot(L.x - p.x, L.y - p.y) < 170) {
      G.toast(L.name + ' — ' + regionAt(L.x, L.y).name);
      if (L.kind === 'shrine' || (L.kind === 'beacon' && G.beaconLit(L))) {
        p.hp = p.maxHp; p.potions = Math.min(6, p.potions + 1);
        G.toast(L.name + ': rested. Health restored, +1 potion. Click it on the map (M) to fast-travel here.');
        sfx.beacon();
      }
      return;
    }
  }
}

function saveGame() {
  if (scene) return;
  try {
    const p = G.player;
    localStorage.setItem('aurelion-wilds-save', JSON.stringify({
      x: p.x, y: p.y, hp: p.hp, maxHp: p.maxHp, level: p.level, xp: p.xp, xpNext: p.xpNext,
      shards: p.shards, potions: p.potions, questIdx: G.questIdx, kills: G.kills,
      relics: G.relics.map(r => r.taken), bosses: G.bosses.map(b => b.alive),
      camps: G.camps.map(cp => cp.cleared),
      dmgMul: p.dmgMul, speedMul: p.speedMul, drakeMul: p.drakeMul, dayT: G.dayT,
    }));
  } catch (e) { /* private mode: play on without saving */ }
}
function loadGame() {
  if (scene) return;
  try {
    const raw = localStorage.getItem('aurelion-wilds-save');
    if (!raw) return;
    const s = JSON.parse(raw), p = G.player;
    Object.assign(p, {
      x: s.x, y: s.y, hp: s.hp, maxHp: s.maxHp, level: s.level, xp: s.xp,
      xpNext: s.xpNext, shards: s.shards, potions: s.potions,
      dmgMul: s.dmgMul || 1, speedMul: s.speedMul || 1, drakeMul: s.drakeMul || 1,
    });
    G.questIdx = s.questIdx || 0; G.kills = s.kills || 0; G.dayT = s.dayT ?? 0.32;
    s.relics?.forEach((taken, i) => { if (taken && G.relics[i]) { G.relics[i].taken = true; applyRelic(G.relics[i]); } });
    s.bosses?.forEach((alive, i) => { if (!alive && G.bosses[i]) G.bosses[i].alive = false; });
    s.camps?.forEach((cleared, i) => {
      if (cleared && G.camps[i]) {
        G.camps[i].cleared = true; G.camps[i].looted = true;
        for (const f of G.foes) if (f.camp === i) f.alive = false;
      }
    });
    G.shards.slice(0, Math.min(s.shards || 0, 60)).forEach(sh => { sh.taken = true; });
    const q = QUESTS[G.questIdx];
    G.questTarget = q ? { x: q.x, y: q.y } : null;
    G.questBase = G.kills;
  } catch (e) { /* corrupted save: fresh start */ }
}

function update(dt) {
  G.time += dt;
  G.toastT = Math.max(0, G.toastT - dt);
  G.bannerT = Math.max(0, G.bannerT - dt);
  G.shake = Math.max(0, G.shake - dt * 26);
  if (!G.started || G.paused || G.showMap || G.showRelics) return;
  const p = G.player;
  G.dayT = (G.dayT + dt / 420) % 1;

  let mx = (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0);
  let my = (keys.has('s') || keys.has('arrowdown') ? 1 : 0) - (keys.has('w') || keys.has('arrowup') ? 1 : 0);
  const ml = Math.hypot(mx, my);
  p.moving = ml > 0 && !p.dead;
  const sprint = (keys.has('shift')) && p.stamina > 1 && !p.mounted;
  if (sprint && p.moving) p.stamina = Math.max(0, p.stamina - dt * 30);
  else p.stamina = Math.min(100, p.stamina + dt * 17);
  const speed = p.mounted ? 560 * p.drakeMul : (sprint ? 330 : 238) * p.speedMul;
  if (p.moving) {
    mx /= ml; my /= ml;
    p.face = Math.atan2(my, mx);
    p.walk += dt * (p.mounted ? 0.4 : 1);
    p.x = Math.max(60, Math.min(WORLD.w - 60, p.x + mx * speed * dt));
    p.y = Math.max(60, Math.min(WORLD.h - 60, p.y + my * speed * dt));
    if (p.mounted && Math.random() < 0.5) {
      spawnParticles(G, p.x - mx * 70, p.y - 90, 1, 'rgba(255,255,255,0.8)', 26, 0.7, 4, 0);
    }
  }
  p.swordCd = Math.max(0, p.swordCd - dt);
  p.dashCd = Math.max(0, p.dashCd - dt);
  p.fireCd = Math.max(0, p.fireCd - dt);
  p.hurtT = Math.max(0, p.hurtT - dt);
  p.swingT = Math.max(0, p.swingT - dt);
  if (mouse.down) swordSwing();

  const region = regionAt(p.x, p.y);
  G.region = region;
  if (region.id !== G.regionId) {
    const first = G.regionId === '';
    G.regionId = region.id;
    if (!first) G.banner(region.name.toUpperCase(), REGION_TAGLINES[region.id] || region.name);
  }

  for (const f of G.foes) stepFoe(G, f, dt);
  for (const cv of G.caravans) stepCaravan(G, cv, dt);
  for (const herd of G.herds) stepHerd(G, herd, dt);
  for (const flock of G.flocks) stepFlock(flock, dt);
  checkCamps();
  if (G.fishing) {
    const f = G.fishing;
    f.t += dt;
    f.marker += f.dir * f.speed * dt;
    if (f.marker > 1) { f.marker = 1; f.dir = -1; }
    if (f.marker < 0) { f.marker = 0; f.dir = 1; }
    if (p.moving || p.mounted || f.t > 9) {
      G.fishing = null;
      G.toast('The line goes slack — cast again with E at the dock.');
    }
  }
  G.fishTimer -= dt;
  if (G.fishTimer <= 0) {
    G.fishTimer = 1.4 + Math.random() * 2.4;
    const lake = LAKES[Math.floor(Math.random() * LAKES.length)];
    G.fishJumps.push({
      x: lake.x + (Math.random() - 0.5) * lake.rx * 1.2,
      y: lake.y + (Math.random() - 0.5) * lake.ry * 1.2,
      t: 0, max: 0.85, dir: Math.random() < 0.5 ? 1 : -1,
    });
  }
  for (const j of G.fishJumps) j.t += dt;
  G.fishJumps = G.fishJumps.filter(j => j.t < j.max);
  G.activeBoss = null;
  for (const b of G.bosses) {
    stepBoss(G, b, dt);
    if (b.alive && b.state === 'fight' && Math.hypot(b.x - p.x, b.y - p.y) < 980) G.activeBoss = b;
  }
  for (const pr of G.projectiles) {
    pr.x += pr.vx * dt; pr.y += pr.vy * dt; pr.life -= dt;
    spawnParticles(G, pr.x, pr.y, 1, pr.color, 30, 0.4, 4, 0);
    if (pr.hostile) {
      if (!p.mounted && Math.hypot(pr.x - p.x, pr.y - (p.y - 40)) < 40) {
        G.hurtPlayer(pr.dmg, pr.x - pr.vx * 0.1, pr.y - pr.vy * 0.1);
        pr.life = 0;
      }
    } else {
      for (const f of G.foes) {
        if (f.alive && Math.hypot(pr.x - f.x, pr.y - (f.y - 26)) < 46) {
          damageFoe(f, pr.dmg, Math.atan2(pr.vy, pr.vx)); pr.life = 0; break;
        }
      }
      if (pr.life > 0) for (const b of G.bosses) {
        if (b.alive && Math.hypot(pr.x - b.x, pr.y - (b.y - 110)) < 130) {
          damageBoss(b, pr.dmg, Math.atan2(pr.vy, pr.vx)); pr.life = 0; break;
        }
      }
    }
  }
  G.projectiles = G.projectiles.filter(pr => pr.life > 0);

  for (const s of G.shards) {
    if (s.taken) continue;
    const d = Math.hypot(s.x - p.x, s.y - p.y);
    if (d < p.magnet && d > 34) { s.x += (p.x - s.x) * dt * 5; s.y += (p.y - s.y) * dt * 5; }
    if (d < 40) {
      s.taken = true; p.shards++;
      sfx.shard(); gainXp(4);
      spawnParticles(G, s.x, s.y, 8, '#ffe9a3', 110, 0.6, 3.5, -50);
      addFloater(G, p.x, p.y - 92, '+1 dawn shard', '#ffe9a3');
    }
  }
  for (const r of G.relics) {
    if (!r.taken && Math.hypot(r.x - p.x, r.y - p.y) < 62) {
      r.taken = true; applyRelic(r); sfx.relic();
      G.banner('RELIC RECOVERED', r.name + ' — ' + RELIC_EFFECTS[r.effect]);
      spawnParticles(G, r.x, r.y - 60, 56, '#9be7ff', 240, 1.2, 4.5, -70);
      gainXp(45);
      saveGame();
    }
  }
  for (const pt of G.particles) {
    pt.life -= dt; pt.x += pt.vx * dt; pt.y += pt.vy * dt;
    pt.vy += (pt.grav || 0) * dt; pt.vx *= 0.985; pt.vy *= 0.985;
  }
  G.particles = G.particles.filter(pt => pt.life > 0);
  for (const f of G.floaters) f.t += dt;
  G.floaters = G.floaters.filter(f => f.t < 1.5);
  checkQuest();
}

function dayTint() {
  const sun = Math.sin(G.dayT * Math.PI * 2);
  if (sun > 0.35) return null;
  if (sun > -0.1) return 'rgba(255,140,60,' + (0.16 * (0.35 - sun) / 0.45) + ')';
  return 'rgba(10,14,44,' + Math.min(0.42, 0.16 + (-sun) * 0.3) + ')';
}

function render() {
  const p = G.player;
  const wv = { w: view.w / G.zoom, h: view.h / G.zoom };
  const lookX = Math.cos(p.face) * (p.mounted ? 90 : 46);
  const lookY = Math.sin(p.face) * (p.mounted ? 60 : 30);
  G.cam.x = Math.max(0, Math.min(WORLD.w - wv.w, p.x - wv.w / 2 + lookX));
  G.cam.y = Math.max(0, Math.min(WORLD.h - wv.h, p.y - wv.h / 2 + lookY));
  const shX = G.shake ? (Math.random() - 0.5) * G.shake : 0;
  const shY = G.shake ? (Math.random() - 0.5) * G.shake : 0;
  const cam = { x: G.cam.x + shX, y: G.cam.y + shY };
  const t = G.time;

  c.save();
  c.scale(G.zoom, G.zoom);
  drawTerrain(c, cam, wv, t);
  drawRoute(c, G, cam, t);
  drawFishingSpots(c, cam, t);
  drawFishJumps(c, G, cam);
  drawPickups(c, G, cam, t);

  const drawables = [];
  for (const L of LANDMARKS) drawables.push({ y: L.y, fn: () => drawLandmark(c, L, cam, t, G.beaconLit(L)) });
  for (const camp of G.camps) drawables.push({ y: camp.y + 40, fn: () => drawCamp(c, camp, cam, t) });
  for (const cv of G.caravans) drawables.push({ y: cv.y + 20, fn: () => drawCaravan(c, cv, cam, t) });
  for (const herd of G.herds) drawables.push({ y: herd.y + 60, fn: () => drawHerd(c, herd, cam, t) });
  for (const w of G.wardens) drawables.push({ y: w.y, fn: () => drawWarden(c, w, cam, t) });
  for (const f of G.foes) if (f.alive) drawables.push({ y: f.y, fn: () => drawFoe(c, f, cam, t) });
  for (const b of G.bosses) if (b.alive) drawables.push({ y: b.y, fn: () => drawBoss(c, b, cam, t) });
  drawables.push({ y: p.y + (p.mounted ? 400 : 0), fn: () => drawPlayer(c, p, cam, t) });
  drawables.sort((a, b) => a.y - b.y);
  drawProps(c, cam, wv, t);
  for (const d of drawables) d.fn();
  for (const flock of G.flocks) drawFlock(c, flock, cam, t);
  drawParticles(c, G, cam);
  c.restore();

  const tint = dayTint();
  if (tint) { c.fillStyle = tint; c.fillRect(0, 0, view.w, view.h); }
  const sun = Math.sin(G.dayT * Math.PI * 2);
  const night = Math.max(0, Math.min(1, (-sun - 0.05) / 0.55));
  const aurora = G.region && (G.region.id === 'frostmere' || G.region.id === 'verdant')
    ? night : night * 0.35;
  drawAuroraAndStars(c, view, t, night, aurora);
  if (G.region) drawWeather(c, view, G.region.weather, t, G.region.x);
  const vg = c.createRadialGradient(view.w / 2, view.h / 2, view.h * 0.42, view.w / 2, view.h / 2, view.h * 0.95);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(6,6,16,0.34)');
  c.fillStyle = vg; c.fillRect(0, 0, view.w, view.h);

  if (!G.started) { drawTitle(c, G, view, t); return; }
  if (G.showMap) { drawAtlas(c, G, view, t); return; }
  drawQuestTracker(c, G);
  drawCompass(c, G, view);
  drawMinimap(c, G, view, t);
  drawVitals(c, G, view);
  drawHotbar(c, G, view);
  drawCounters(c, G, view);
  drawBossBar(c, G, view);
  drawFishingBar(c, G, view);
  drawToastAndBanner(c, G, view);
  if (G.showRelics) drawRelicPanel(c, G, view);
  if (G.paused) {
    c.fillStyle = 'rgba(8,8,18,0.6)'; c.fillRect(0, 0, view.w, view.h);
    c.font = '900 44px Georgia, serif'; c.fillStyle = '#fff3d8'; c.textAlign = 'center';
    c.fillText('PAUSED', view.w / 2, view.h / 2);
    c.font = '16px Georgia, serif'; c.fillStyle = '#cdbf9f';
    c.fillText('P to resume · WASD move · V drake · M atlas · TAB relics', view.w / 2, view.h / 2 + 38);
  }
  if (p.dead) drawDeath(c, view);
  else if (G.victory && !G.victoryShown) drawVictory(c, G, view);
}

function startGame() {
  if (G.started) return;
  G.started = true;
  ensureAudio(); startAmbience();
  G.banner('AURELION HEARTLAND', 'Quest 1: speak with Elder Maera — follow the gold route');
  G.toast('WASD move · click sword · V sky-drake · E talk/trade/fish · M atlas — caravans roll, camps wait');
}

function stageScene(name) {
  const p = G.player;
  G.started = true;
  const clearFoes = (radius) => {
    for (const f of G.foes) {
      if (f.camp !== undefined) continue;
      const d = Math.hypot(f.x - p.x, f.y - p.y);
      if (d < radius) { f.x += (f.x - p.x || 120) * 1.6; f.y += (f.y - p.y || 80) * 1.6; f.homeX = f.x; f.homeY = f.y; }
    }
  };
  const markCampCleared = (idx) => {
    G.camps[idx].cleared = true; G.camps[idx].looted = true;
    for (const f of G.foes) if (f.camp === idx) f.alive = false;
  };
  const placeCaravan = (idx, t, dir) => {
    const cv = G.caravans[idx];
    cv.t = t; cv.dir = dir; cv.pause = 0;
    stepCaravan(G, cv, 0);
  };
  if (name === 'cover') {
    /* one frame proves it all: hero, wyrm, beacon beam, caravan on
       the road, bandit camp, stag herd, fishing dock, village */
    p.x = 3100; p.y = 2460; p.face = -0.5; p.mounted = false; p.level = 4;
    p.shards = 26; p.hp = 176; p.maxHp = 196; p.swingT = 0.13; p.swingDir = -0.5;
    G.questIdx = 3; G.questTarget = { x: QUESTS[3].x, y: QUESTS[3].y };
    G.dayT = 0.44; G.region = regionAt(p.x, p.y); G.regionId = 'heartland';
    G.zoom = 0.74;
    const b = G.bosses[0];
    b.x = 3600; b.y = 2280; b.state = 'fight'; b.hp = b.maxHp * 0.72; b.face = 2.7;
    b.telegraph = { kind: 'slam', x: p.x + 230, y: p.y - 60, r: 138, t: 0.95, max: 1.05 };
    G.activeBoss = b;
    G.relics[0].taken = true; G.relics[1].taken = true; G.relics[2].taken = true;
    G.relics[3].x = 3380; G.relics[3].y = 2640;
    markCampCleared(9); /* Riverbend: counters read 1/12 */
    placeCaravan(0, 0.035, 1);
    G.flocks[0].x = 3300; G.flocks[0].y = 2350; G.flocks[0].vx = 62; G.flocks[0].vy = -14;
    G.toast('Caravans roll, camps wait — dodge the red telegraph!');
    spawnParticles(G, 3340, 2320, 40, '#ffb35c', 200, 1.4, 5, 60);
    G.projectiles.push({ x: 3260, y: 2380, vx: 320, vy: -120, life: 1, dmg: 0, color: '#ff9a3c', hostile: false, r: 13 });
    clearFoes(380);
    const wolfA = G.foes[64], wolfB = G.foes[65];
    wolfA.x = 3340; wolfA.y = 2590; wolfA.homeX = wolfA.x; wolfA.homeY = wolfA.y; wolfA.face = -2.4;
    wolfB.x = 2880; wolfB.y = 2700; wolfB.homeX = wolfB.x; wolfB.homeY = wolfB.y; wolfB.face = -0.7;
  } else if (name === 'map') {
    p.x = 2950; p.y = 2320; p.face = -0.6; p.shards = 41; p.level = 6;
    G.questIdx = 7; G.questTarget = { x: QUESTS[7].x, y: QUESTS[7].y };
    G.dayT = 0.3; G.region = regionAt(p.x, p.y); G.regionId = 'heartland';
    G.bosses[0].alive = false; G.bosses[1].alive = false;
    G.relics.slice(0, 7).forEach(r => { r.taken = true; });
    markCampCleared(0); markCampCleared(9); markCampCleared(1); markCampCleared(2);
    placeCaravan(0, 0.42, 1); placeCaravan(1, 0.35, -1); placeCaravan(2, 0.58, 1);
    placeCaravan(3, 0.44, -1); placeCaravan(4, 0.3, 1); placeCaravan(5, 0.66, 1);
    G.showMap = true;
  } else if (name === 'boss') {
    /* aurora night over Frostmere: enraged Sylthara, beacon beam,
       Sky-Spire, snow peaks, ice-fishing hole, stag herd */
    G.zoom = 0.74;
    p.x = 1120; p.y = 900; p.face = -0.55; p.level = 8; p.shards = 64;
    p.hp = 198; p.maxHp = 242; p.swingT = 0.12; p.swingDir = -0.55;
    G.questIdx = 7; G.questTarget = { x: QUESTS[7].x, y: QUESTS[7].y };
    G.dayT = 0.76; G.region = regionAt(p.x, p.y); G.regionId = 'frostmere';
    const b = G.bosses[1];
    b.x = 1480; b.y = 820; b.state = 'fight'; b.hp = b.maxHp * 0.3; b.enraged = true; b.face = 2.85;
    b.telegraph = { kind: 'ring', x: b.x, y: b.y, r: 270, t: 0.72, max: 0.75 };
    G.activeBoss = b;
    G.bosses[0].alive = false;
    G.relics.slice(0, 6).forEach(r => { r.taken = true; });
    markCampCleared(9); markCampCleared(0);
    G.toast('Aurora over Frostmere — Sylthara is ENRAGED, dodge the ring!');
    spawnParticles(G, 1440, 800, 56, '#6fc3e8', 240, 1.5, 5.5, 100);
    G.projectiles.push({ x: 1300, y: 840, vx: 360, vy: -110, life: 1, dmg: 0, color: '#ff9a3c', hostile: false, r: 13 });
    G.projectiles.push({ x: 1400, y: 760, vx: -300, vy: 90, life: 1, dmg: 0, color: '#6fc3e8', hostile: true, r: 14 });
    clearFoes(340);
  } else if (name === 'drake') {
    /* flight over Reedmere: Sunken Colossus in the lake, caravan on
       the coast road, marsh-deer herd, fishing dock, beacon beam */
    G.zoom = 0.74;
    p.x = 1250; p.y = 2380; p.face = 0.12; p.mounted = true; p.level = 7; p.shards = 57;
    p.hp = 210; p.maxHp = 224;
    G.questIdx = 12; G.questTarget = { x: QUESTS[12].x, y: QUESTS[12].y };
    G.dayT = 0.46; G.region = regionAt(p.x, p.y); G.regionId = 'reedmere';
    G.bosses[0].alive = false; G.bosses[1].alive = false; G.bosses[4].alive = false;
    G.relics.slice(0, 9).forEach(r => { r.taken = true; });
    markCampCleared(9); markCampCleared(0); markCampCleared(4);
    placeCaravan(3, 0.437, -1);
    G.flocks[1].x = 1650; G.flocks[1].y = 2280; G.flocks[1].vx = 52; G.flocks[1].vy = 12;
    G.toast('Riding Aurelia over the Sunken Colossus — V to land, M for the atlas');
    clearFoes(420);
  }
  G.time = 2.2;
}

window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (['tab', ' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault();
  ensureAudio();
  if (!G.started && (k === 'enter' || k === ' ')) { startGame(); return; }
  if (G.player.dead && k === 'enter') {
    const p = G.player;
    p.dead = false; p.hp = p.maxHp; p.x = 2900; p.y = 2500; p.mounted = false;
    G.toast('You rise at Warden Village. The gold route still waits.');
    return;
  }
  if (G.victory && !G.victoryShown && k === 'enter') { G.victoryShown = true; return; }
  keys.add(k);
  if (k === 'shift') keys.add('shift');
  const p = G.player;
  if (k === 'm') { G.showMap = !G.showMap; G.showRelics = false; }
  else if (k === 'tab') { G.showRelics = !G.showRelics; G.showMap = false; }
  else if (k === 'p' || k === 'escape') { G.paused = !G.paused; G.showMap = false; G.showRelics = false; }
  else if (k === 'v' && !p.dead) {
    p.mounted = !p.mounted;
    sfx.mount();
    G.toast(p.mounted ? 'Aurelia spreads her wings — WASD to fly, V to land' : 'You land softly. Sword ready.');
    spawnParticles(G, p.x, p.y - 60, 26, '#ffb7d5', 190, 0.9, 4.5, -40);
    checkQuest();
  } else if (k === 'q' && p.dashCd <= 0 && !p.mounted && !p.dead) {
    p.dashCd = 1.6 * p.dashMul;
    sfx.dash();
    const a = p.face;
    for (let i = 0; i < 7; i++) spawnParticles(G, p.x - Math.cos(a) * i * 22, p.y - 36 - Math.sin(a) * i * 22, 2, '#9be7ff', 40, 0.5, 5, 0);
    p.x = Math.max(60, Math.min(WORLD.w - 60, p.x + Math.cos(a) * 185));
    p.y = Math.max(60, Math.min(WORLD.h - 60, p.y + Math.sin(a) * 185));
    p.hurtT = Math.max(p.hurtT, 0.35);
  } else if (k === 'f') castFireball();
  else if (k === ' ') swordSwing();
  else if (k === 'e') tryInteract();
  else if (k === 'r' && p.potions > 0 && p.hp < p.maxHp && !p.dead) {
    p.potions--; p.hp = Math.min(p.maxHp, p.hp + 70);
    sfx.potion();
    spawnParticles(G, p.x, p.y - 44, 30, '#7fc96b', 150, 0.9, 4.5, -90);
    addFloater(G, p.x, p.y - 104, '+70 HP', '#7fc96b');
  }
});
window.addEventListener('keyup', (e) => {
  keys.delete(e.key.toLowerCase());
  if (e.key === 'Shift') keys.delete('shift');
});
function canvasPos(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) * view.w / r.width, y: (e.clientY - r.top) * view.h / r.height };
}
canvas.addEventListener('mousemove', (e) => { mouse = { ...mouse, ...canvasPos(e) }; });
canvas.addEventListener('mousedown', (e) => {
  ensureAudio(); startAmbience();
  const pos = canvasPos(e);
  mouse = { ...mouse, ...pos, down: true };
  if (!G.started) { startGame(); return; }
  if (G.showMap) {
    const w = mapToWorld(pos.x, pos.y);
    let best = null, bd = 260;
    for (const L of LANDMARKS) {
      if (L.kind !== 'shrine' && !(L.kind === 'beacon' && G.beaconLit(L))) continue;
      const d = Math.hypot(L.x - w.x, L.y - w.y);
      if (d < bd) { bd = d; best = L; }
    }
    if (best && pos.x > MAP_RECT.x && pos.x < MAP_RECT.x + MAP_RECT.w) {
      G.player.x = best.x + 90; G.player.y = best.y + 110;
      G.showMap = false;
      G.banner(regionAt(best.x, best.y).name.toUpperCase(), 'Fast-travelled to ' + best.name);
      sfx.beacon();
      spawnParticles(G, G.player.x, G.player.y - 50, 44, '#9be7ff', 220, 1.1, 4.5, -60);
    }
    return;
  }
  swordSwing();
});
window.addEventListener('mouseup', () => { mouse.down = false; });
canvas.addEventListener('wheel', (e) => {
  e.preventDefault();
  G.zoom = Math.max(0.68, Math.min(1.3, G.zoom * (e.deltaY < 0 ? 1.09 : 0.92)));
}, { passive: false });
setInterval(saveGame, 20000);

for (const cv of G.caravans) stepCaravan(G, cv, 0);
loadGame();
G.region = regionAt(G.player.x, G.player.y);
G.regionId = G.region.id;
if (scene) stageScene(scene);

let last = performance.now();
function frame(now) {
  /* staged screenshot scenes run in slow motion so the composed
     moment (telegraph, caravan, swing) holds still for the camera */
  const dt = Math.min(0.05, (now - last) / 1000) * (scene ? 0.15 : 1);
  last = now;
  update(dt);
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
