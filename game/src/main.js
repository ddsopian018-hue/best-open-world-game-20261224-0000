// Emberfall Vale — game logic: movement on foot and by sky-skiff, quests
// with a gold route line, ash wolves, day cycle and weather, discovery.
// Open game/index.html and play: WASD, Shift, F, E, mouse, M.
import { WORLD, LANDMARKS, NPCS, QUESTS, SHARD_SPOTS, WOLF_DENS, LAKES, landmarkById, districtAt } from './world-data.js';
import { TREES, drawGround, drawTree, drawHouse, drawLandmark, drawShard, drawNpc, drawWolf, drawPlayer, drawRoute, drawAtmosphere, HOUSES } from './render.js';
import { drawHud, drawFullMap, drawDialogue, drawTitle, drawVictory } from './hud.js';
import { initAudio, ambientTick, sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const view = { w: 1280, h: 720 };

// The canvas fills the window (CSS 100vw/100vh); the world is drawn in a
// fixed 1280x720 view so HUD layout never shifts with window size.

const state = {
  mode: 'title',            // title | play | victory
  time: 0, dayT: 0.30,      // 0 dawn … 0.5 noon … 1 midnight-ish, loops
  night: 0, dusk: 0, rain: 0, rainTarget: 0, weatherTimer: 26,
  weatherLabel: '☀ Clear dusk',
  player: { x: 1600, y: 1260, vx: 0, vy: 0, aim: -Math.PI / 2, hp: 5, stamina: 1,
            mounted: false, moving: false, swing: 0, tilt: 0, hurtCd: 0 },
  cam: { x: 960, y: 900, w: view.w, h: view.h },
  found: new Set(), lit: new Set(), doneQuests: new Set(),
  shards: SHARD_SPOTS.map(([x, y]) => ({ x, y, taken: false })),
  shardsGot: 0, wolvesDown: 0,
  wolves: WOLF_DENS.map(([x, y]) => ({ x, y, hx: x, hy: y, hp: 3, face: 1, moving: false, biteCd: 0 })),
  district: 'Cinderford Town', banner: 0, toast: 0, toastText: '',
  dialogue: null, mapOpen: false, activeQuest: null, objective: null,
  particles: [],
};
const keys = new Set();
let mouse = { x: view.w / 2, y: view.h / 2 };

function toast(msg) { state.toastText = msg; state.toast = 3.2; }
function burst(x, y, color, n = 16) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, sp = 40 + Math.random() * 130;
    state.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 50,
                           life: 0.7 + Math.random() * 0.6, color });
  }
}

// ---- quests -------------------------------------------------------------
function questProgress(q) {
  if (q.counter === 'wolves') return state.wolvesDown;
  if (q.counter === 'shards') return state.shardsGot;
  if (q.counter === 'found') return state.found.size;
  return 0;
}
function refreshQuest() {
  // Main chain first, then the nearest unfinished side quest.
  const open = QUESTS.filter(q => !state.doneQuests.has(q.id));
  const main = open.find(q => q.main);
  const q = main || open[0] || null;
  if (!q) { state.activeQuest = null; state.objective = null; return; }
  const target = q.target ? landmarkById(q.target) : null;
  const dist = target ? Math.round(Math.hypot(state.player.x - target.x, state.player.y - target.y) / 10) : 0;
  state.objective = target ? { x: target.x, y: target.y } : nearestShard();
  state.activeQuest = { ...q, hint: target
    ? `${target.name} · ${dist} paces · follow the gold route`
    : `Progress ${questProgress(q)} / ${q.goal}` };
}
function nearestShard() {
  let best = null, bd = 1e12;
  for (const s of state.shards) {
    if (s.taken) continue;
    const d = (s.x - state.player.x) ** 2 + (s.y - state.player.y) ** 2;
    if (d < bd) { bd = d; best = s; }
  }
  return best;
}
function completeQuest(q) {
  if (state.doneQuests.has(q.id)) return;
  state.doneQuests.add(q.id);
  toast(`☆ Quest complete: ${q.title}`);
  sfx.quest();
  if (state.lit.size === 3 && state.mode === 'play') {
    state.mode = 'victory';
    burst(state.player.x, state.player.y - 60, '#ffd166', 60);
  }
  refreshQuest();
}
function checkCounterQuests() {
  for (const q of QUESTS) {
    if (q.counter && !state.doneQuests.has(q.id) && questProgress(q) >= q.goal) completeQuest(q);
  }
}

// ---- input --------------------------------------------------------------
addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  keys.add(k);
  initAudio();
  if (state.mode === 'title' && (k === 'enter' || k === ' ')) startPlay();
  else if (state.mode === 'victory' && k === 'r') location.hash = '', location.reload();
  else if (state.mode === 'victory' && k === 'enter') state.mode = 'play';
  if (k === 'm') state.mapOpen = !state.mapOpen;
  if (k === 'escape') { state.mapOpen = false; state.dialogue = null; }
  if (k === 'f' && state.mode === 'play') toggleMount();
  if (k === 'e' && state.mode === 'play') interact();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
});
addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
canvas.addEventListener('mousemove', e => {
  const r = canvas.getBoundingClientRect();
  mouse.x = (e.clientX - r.left) * (view.w / r.width);
  mouse.y = (e.clientY - r.top) * (view.h / r.height);
});
canvas.addEventListener('mousedown', () => {
  initAudio();
  if (state.mode === 'title') { startPlay(); return; }
  if (state.mode === 'play' && !state.player.mounted && state.player.swing <= 0) {
    state.player.swing = 0.28; sfx.swing();
    for (const w of state.wolves) {
      if (w.hp <= 0) continue;
      const d = Math.hypot(w.x - state.player.x, w.y - state.player.y);
      const ang = Math.atan2(w.y - state.player.y, w.x - state.player.x);
      let diff = Math.abs(ang - state.player.aim);
      if (diff > Math.PI) diff = Math.PI * 2 - diff;
      if (d < 92 && diff < 1.15) {
        w.hp--; sfx.hit(); burst(w.x, w.y - 24, '#cfd8ff', 10);
        w.x += Math.cos(ang) * 46; w.y += Math.sin(ang) * 46;
        if (w.hp <= 0) {
          state.wolvesDown++; burst(w.x, w.y - 20, '#ffb347', 26);
          toast(`Ash wolf driven off (${state.wolvesDown})`);
          checkCounterQuests();
        }
      }
    }
  }
});
function startPlay() { state.mode = 'play'; toast('Mira waits by the clocktower — press E to talk'); refreshQuest(); }
function toggleMount() {
  const p = state.player;
  p.mounted = !p.mounted; sfx.mount();
  toast(p.mounted ? '⛵ Sky-skiff away — cross lake and ridge' : 'On foot again');
  burst(p.x, p.y - 30, '#ffd166', 12);
}
function interact() {
  const p = state.player;
  if (state.dialogue) { state.dialogue = null; return; }
  for (const npc of NPCS) {
    if (Math.hypot(npc.x - p.x, npc.y - p.y) < 86) {
      state.dialogue = npc; sfx.talk(); return;
    }
  }
  for (const lm of LANDMARKS) {
    if (lm.kind === 'beacon' && !state.lit.has(lm.id) &&
        Math.hypot(lm.x - p.x, lm.y - p.y) < 120) {
      state.lit.add(lm.id); sfx.beacon();
      burst(lm.x, lm.y - 180, '#ffb347', 46);
      toast(`☀ ${lm.name} is lit! (${state.lit.size}/3)`);
      const q = QUESTS.find(q => q.target === lm.id);
      if (q) completeQuest(q); else refreshQuest();
      return;
    }
  }
}

// ---- simulation ---------------------------------------------------------
function inLake(x, y) {
  return LAKES.some(l => ((x - l.x) / l.rx) ** 2 + ((y - l.y) / l.ry) ** 2 < 0.92);
}
function update(dt) {
  state.time += dt * 1000;
  // A full day lasts four minutes; weather turns every ~30 seconds.
  state.dayT = (state.dayT + dt / 240) % 1;
  const sun = Math.sin(state.dayT * Math.PI * 2 - Math.PI / 2); // -1 night, 1 noon
  state.night = Math.max(0, Math.min(1, -sun * 1.6 + 0.25));
  state.dusk = Math.max(0, 1 - Math.abs(sun) * 3.2) * (state.night < 0.7 ? 1 : 0);
  state.weatherTimer -= dt;
  if (state.weatherTimer < 0) {
    state.weatherTimer = 26 + Math.random() * 22;
    state.rainTarget = state.rainTarget > 0 ? 0 : 1;
  }
  state.rain += (state.rainTarget - state.rain) * dt * 0.5;
  state.weatherLabel = state.rain > 0.4 ? '🌧 Rain over the vale'
    : state.night > 0.6 ? '🌙 Night — lanterns lit'
    : state.dusk > 0.4 ? '🌇 Golden dusk' : '☀ Clear day';
  ambientTick(state.night, state.rain > 0.4);

  const p = state.player;
  if (state.mode === 'play' || state.mode === 'victory') {
    let dx = (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0);
    let dy = (keys.has('s') || keys.has('arrowdown') ? 1 : 0) - (keys.has('w') || keys.has('arrowup') ? 1 : 0);
    const len = Math.hypot(dx, dy) || 1;
    const sprint = (keys.has('shift')) && p.stamina > 0.02 && !p.mounted;
    const speed = p.mounted ? 430 : sprint ? 330 : 215;
    if (sprint && (dx || dy)) p.stamina = Math.max(0, p.stamina - dt * 0.32);
    else p.stamina = Math.min(1, p.stamina + dt * 0.22);
    const accel = p.mounted ? 2.2 : 9;
    p.vx += ((dx / len) * (dx || dy ? speed : 0) - p.vx) * Math.min(1, accel * dt);
    p.vy += ((dy / len) * (dx || dy ? speed : 0) - p.vy) * Math.min(1, accel * dt);
    const nx = p.x + p.vx * dt, ny = p.y + p.vy * dt;
    if (p.mounted || !inLake(nx, p.y)) p.x = Math.max(40, Math.min(WORLD.w - 40, nx));
    if (p.mounted || !inLake(p.x, ny)) p.y = Math.max(60, Math.min(WORLD.h - 30, ny));
    p.moving = Math.hypot(p.vx, p.vy) > 24;
    p.tilt = Math.max(-0.16, Math.min(0.16, p.vx * 0.00035));
    p.swing = Math.max(0, p.swing - dt);
    p.hurtCd = Math.max(0, p.hurtCd - dt);
    p.aim = Math.atan2(mouse.y - view.h / 2, mouse.x - view.w / 2);
    if (p.moving && !p.mounted && Math.random() < dt * 6)
      state.particles.push({ x: p.x, y: p.y, vx: -p.vx * 0.15, vy: -14, life: 0.5, color: 'rgba(220,205,170,.8)' });

    // Discovery, shards, place quests.
    for (const lm of LANDMARKS) {
      if (!state.found.has(lm.id) && Math.hypot(lm.x - p.x, lm.y - p.y) < 190) {
        state.found.add(lm.id); sfx.discover();
        toast(`◆ Discovered: ${lm.name} (${state.found.size}/12)`);
        burst(lm.x, lm.y - 70, '#ffe9b8', 22);
        checkCounterQuests();
        const q = QUESTS.find(q => q.target === lm.id && !q.main);
        if (q && lm.id !== 'shrine') completeQuest(q);
        if (q && lm.id === 'shrine' && state.doneQuests.has('q-wolves')) completeQuest(q);
      }
    }
    for (const s of state.shards) {
      if (!s.taken && Math.hypot(s.x - p.x, s.y - p.y) < 44) {
        s.taken = true; state.shardsGot++; sfx.shard(state.shardsGot);
        burst(s.x, s.y - 18, '#ffb347', 14);
        toast(`✦ Ember shard ${state.shardsGot}/40`);
        checkCounterQuests(); refreshQuest();
      }
    }
    const dist = districtAt(p.x, p.y);
    if (dist && dist.name !== state.district) {
      state.district = dist.name; state.banner = 2.6;
    }
    // Wolves hunt at dusk and night, den by day.
    for (const w of state.wolves) {
      if (w.hp <= 0) continue;
      w.biteCd = Math.max(0, w.biteCd - dt);
      const d = Math.hypot(p.x - w.x, p.y - w.y);
      const hunting = !p.mounted && d < 330 && state.night > 0.25;
      const tx = hunting ? p.x : w.hx, ty = hunting ? p.y : w.hy;
      const td = Math.hypot(tx - w.x, ty - w.y);
      w.moving = td > (hunting ? 46 : 12);
      if (w.moving) {
        const sp = hunting ? 168 : 60;
        w.x += ((tx - w.x) / td) * sp * dt;
        w.y += ((ty - w.y) / td) * sp * dt;
        w.face = tx >= w.x ? 1 : -1;
      }
      if (hunting && d < 54 && w.biteCd <= 0 && p.hurtCd <= 0) {
        w.biteCd = 1.1; p.hurtCd = 0.9; p.hp -= 0.5; sfx.hurt();
        burst(p.x, p.y - 34, '#e4572e', 12);
        if (p.hp <= 0) {
          p.hp = 5; p.x = 1600; p.y = 1260; p.mounted = false;
          toast('The lamplight carries you home to Cinderford');
        } else toast('An ash wolf bites! Click to swing');
      }
    }
    refreshQuest();
  }
  state.banner = Math.max(0, state.banner - dt);
  state.toast = Math.max(0, state.toast - dt);
  for (const pt of state.particles) {
    pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 130 * dt; pt.life -= dt;
  }
  state.particles = state.particles.filter(pt => pt.life > 0);
  // Camera leads the traveller toward where she is heading.
  const p2 = state.player;
  const tx = Math.max(0, Math.min(WORLD.w - view.w, p2.x - view.w / 2 + p2.vx * 0.35));
  const ty = Math.max(0, Math.min(WORLD.h - view.h, p2.y - view.h / 2 + p2.vy * 0.35));
  state.cam.x += (tx - state.cam.x) * Math.min(1, dt * 4.5);
  state.cam.y += (ty - state.cam.y) * Math.min(1, dt * 4.5);
}

// ---- drawing ------------------------------------------------------------
function draw() {
  const cam = state.cam, t = state.time;
  ctx.save();
  ctx.translate(-Math.round(cam.x), -Math.round(cam.y));
  drawGround(ctx, cam, t);
  if (state.objective && state.mode !== 'title')
    drawRoute(ctx, state.player, state.objective, cam, t);
  for (const s of state.shards) drawShard(ctx, s, t);
  // Depth-sorted world: trees, houses, landmarks, NPCs, wolves, player.
  const drawables = [];
  for (const tr of TREES) {
    if (tr.x < cam.x - 90 || tr.x > cam.x + cam.w + 90 || tr.y < cam.y - 160 || tr.y > cam.y + cam.h + 60) continue;
    drawables.push({ y: tr.y, fn: () => drawTree(ctx, tr, t) });
  }
  for (const h of HOUSES) drawables.push({ y: h[1] + h[3], fn: () => drawHouse(ctx, h, state.night) });
  for (const lm of LANDMARKS) drawables.push({ y: lm.y, fn: () => drawLandmark(ctx, lm, state, t) });
  for (const npc of NPCS) drawables.push({ y: npc.y, fn: () => drawNpc(ctx, npc, t) });
  for (const w of state.wolves) if (w.hp > 0) drawables.push({ y: w.y, fn: () => drawWolf(ctx, w, t) });
  drawables.push({ y: state.player.y + (state.player.mounted ? 30 : 0),
                   fn: () => drawPlayer(ctx, state.player, t) });
  drawables.sort((a, b) => a.y - b.y);
  for (const d of drawables) d.fn();
  for (const pt of state.particles) {
    ctx.globalAlpha = Math.max(0, Math.min(1, pt.life));
    ctx.fillStyle = pt.color;
    ctx.beginPath(); ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
  drawAtmosphere(ctx, view, state, t);
  if (state.mode !== 'title') drawHud(ctx, view, state);
  drawDialogue(ctx, view, state);
  if (state.mapOpen) drawFullMap(ctx, view, state);
  if (state.mode === 'title') drawTitle(ctx, view, state, t);
  if (state.mode === 'victory') drawVictory(ctx, view, state);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}

// Screenshot scenes: #cover #map #night #quest stage real game states so
// the maker can photograph the vale (also handy for play-testing).
function stageScene(name) {
  const p = state.player;
  state.mode = 'play';
  if (name === 'cover') {
    p.x = 1552; p.y = 1508; state.dayT = 0.44; state.rainTarget = 0; state.rain = 0;
    state.found = new Set(['clocktower', 'stones', 'mill']);
    state.lit = new Set(['beacon-west']); state.shardsGot = 7;
    state.doneQuests = new Set(['q-beacon-west']);
    state.shards.slice(0, 7).forEach(s => s.taken = true);
    toast('◆ Discovered: Cinderford Clocktower (3/12)');
  } else if (name === 'map') {
    p.x = 1600; p.y = 1260; state.dayT = 0.5; state.mapOpen = true;
    state.found = new Set(['clocktower', 'stones', 'mill', 'arch', 'lighthouse']);
    state.lit = new Set(['beacon-west']); state.shardsGot = 12;
    state.doneQuests = new Set(['q-beacon-west', 'q-shards']);
  } else if (name === 'night') {
    p.x = 2330; p.y = 690; p.mounted = true; p.vx = 300; p.vy = -60;
    state.dayT = 0.93; state.rainTarget = 1; state.rain = 0.9;
    state.found = new Set(['clocktower', 'lighthouse', 'falls']);
    state.lit = new Set(['beacon-west', 'beacon-lake']); state.shardsGot = 18;
    state.doneQuests = new Set(['q-beacon-west', 'q-beacon-lake']);
    toast('⛵ Sky-skiff over Mirror Lake — rain coming in');
  } else if (name === 'quest') {
    p.x = 1668; p.y = 1246; state.dayT = 0.40;
    state.found = new Set(['clocktower']);
    state.dialogue = NPCS[0];
  }
  state.district = districtAt(p.x, p.y).name;
  state.cam.x = Math.max(0, Math.min(WORLD.w - view.w, p.x - view.w / 2));
  state.cam.y = Math.max(0, Math.min(WORLD.h - view.h, p.y - view.h / 2));
  refreshQuest();
  update(0.016); draw();
}
const scene = location.hash.replace('#', '');
if (['cover', 'map', 'night', 'quest'].includes(scene)) stageScene(scene);
else refreshQuest();
requestAnimationFrame(frame);
