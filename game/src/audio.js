// Emberfall Vale — tiny WebAudio synth: no audio files, every sound is
// made here. A soft pentatonic pad under birdsong by day, crickets and a
// low bell by night, chimes for shards and a chord for a lit beacon.
let ctx = null, master = null, padTimer = 0;

export function initAudio() {
  if (ctx) { ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
  } catch { ctx = null; }
}

function tone(freq, dur, type = 'sine', vol = 0.16, slide = 0) {
  if (!ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.value = freq;
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), ctx.currentTime + dur);
  g.gain.setValueAtTime(vol, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
  o.connect(g); g.connect(master); o.start(); o.stop(ctx.currentTime + dur);
}

const SCALE = [261.6, 293.7, 329.6, 392.0, 440.0, 523.3, 587.3];
export function ambientTick(night, raining) {
  if (!ctx || ctx.currentTime < padTimer) return;
  padTimer = ctx.currentTime + 2.4 + Math.random() * 2.2;
  const note = SCALE[Math.floor(Math.random() * SCALE.length)] / (night > 0.5 ? 2 : 1);
  tone(note, 3.4, 'triangle', 0.045);
  tone(note * 1.5, 3.0, 'sine', 0.03);
  if (night < 0.4 && Math.random() < 0.6) {           // birdsong chirp
    tone(2200 + Math.random() * 900, 0.14, 'sine', 0.035, 700);
    setTimeout(() => tone(2600 + Math.random() * 700, 0.11, 'sine', 0.03, -500), 170);
  }
  if (night > 0.6 && Math.random() < 0.5) tone(4200, 0.5, 'sine', 0.012); // cricket
  if (raining) tone(180 + Math.random() * 60, 1.8, 'sine', 0.02);         // rain hush
}

export const sfx = {
  shard: n => { tone(880 + n * 30, 0.35, 'sine', 0.14); tone(1320 + n * 30, 0.4, 'sine', 0.08); },
  discover: () => [523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, 0.7, 'triangle', 0.13), i * 130)),
  beacon: () => [262, 330, 392, 523, 659].forEach((f, i) => setTimeout(() => tone(f, 1.6, 'triangle', 0.15), i * 160)),
  swing: () => tone(700, 0.16, 'sawtooth', 0.05, -520),
  hit: () => tone(160, 0.22, 'square', 0.1, -70),
  hurt: () => tone(220, 0.3, 'sawtooth', 0.12, -120),
  mount: () => { tone(392, 0.4, 'triangle', 0.12); setTimeout(() => tone(587, 0.5, 'triangle', 0.12), 140); },
  quest: () => [659, 784, 988].forEach((f, i) => setTimeout(() => tone(f, 0.8, 'triangle', 0.13), i * 150)),
  talk: () => tone(540, 0.18, 'sine', 0.08, 120),
};
