/* Aurelion Wilds — procedural WebAudio: sword, fireball, relic chime,
   boss roar, beacon fanfare and a soft wind-and-strings ambience. */

let ctx = null, master = null, ambienceOn = false;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
  } catch (e) { ctx = null; }
  return ctx;
}

function tone(freq, dur, type, vol, slideTo) {
  if (!ensureAudio()) return;
  const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
}

function noiseBurst(dur, vol, lowpass) {
  if (!ensureAudio()) return;
  const t = ctx.currentTime, len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lowpass;
  const g = ctx.createGain(); g.gain.value = vol;
  src.connect(f); f.connect(g); g.connect(master); src.start(t);
}

export const sfx = {
  swing()   { noiseBurst(0.12, 0.16, 3200); tone(720, 0.1, 'sine', 0.05, 240); },
  hit()     { noiseBurst(0.08, 0.22, 900); tone(150, 0.09, 'square', 0.08, 70); },
  fireball(){ noiseBurst(0.35, 0.2, 1400); tone(320, 0.3, 'sawtooth', 0.05, 90); },
  dash()    { noiseBurst(0.18, 0.12, 2400); },
  shard()   { tone(1318, 0.14, 'sine', 0.12); setTimeout(() => tone(1760, 0.18, 'sine', 0.1), 60); },
  relic()   { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.35, 'triangle', 0.14), i * 90)); },
  quest()   { [392, 523, 659].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.13), i * 110)); },
  beacon()  { [262, 392, 523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.7, 'triangle', 0.15), i * 130)); },
  roar()    { tone(82, 0.9, 'sawtooth', 0.22, 48); noiseBurst(0.8, 0.18, 500); },
  hurt()    { tone(220, 0.15, 'square', 0.1, 110); },
  potion()  { tone(440, 0.2, 'sine', 0.1, 880); },
  mount()   { tone(196, 0.25, 'triangle', 0.12, 392); noiseBurst(0.3, 0.08, 1800); },
  levelup() { [523, 659, 784, 1046, 1318].forEach((f, i) => setTimeout(() => tone(f, 0.42, 'triangle', 0.15), i * 85)); },
};

export function startAmbience() {
  if (ambienceOn || !ensureAudio()) return;
  ambienceOn = true;
  const notes = [262, 330, 392, 494, 587, 494, 392, 330];
  let step = 0;
  const tick = () => {
    if (!ctx) return;
    tone(notes[step % notes.length] / 2, 2.4, 'triangle', 0.035);
    if (step % 4 === 0) tone(notes[step % notes.length], 1.8, 'sine', 0.02);
    step++;
    setTimeout(tick, 1900);
  };
  tick();
}
