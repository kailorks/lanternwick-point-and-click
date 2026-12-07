// Every sound is synthesized with WebAudio at play time: footsteps, chimes, the bell, the fire,
// Mossy's purr and a slow music-box tune over lapping water. Nothing is loaded from a file.
let ctx = null;
let master = null;
let muted = false;
let musicTimer = 0;

export function startAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.7;
  master.connect(ctx.destination);
  startWater();
  scheduleMusic();
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.setTargetAtTime(muted ? 0 : 0.7, ctx.currentTime, 0.05);
  return muted;
}

export const isMuted = () => muted;

function tone(freq, start, dur, { type = 'sine', vol = 0.2, attack = 0.01, bend = 0 } = {}) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, start);
  if (bend) o.frequency.exponentialRampToValueAtTime(freq * bend, start + dur);
  g.gain.setValueAtTime(0, start);
  g.gain.linearRampToValueAtTime(vol, start + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  o.connect(g).connect(master);
  o.start(start);
  o.stop(start + dur + 0.05);
}

function noise(start, dur, { vol = 0.2, freq = 800, q = 1, type = 'bandpass' } = {}) {
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const f = ctx.createBiquadFilter();
  f.type = type; f.frequency.value = freq; f.Q.value = q;
  const g = ctx.createGain();
  g.gain.value = vol;
  src.connect(f).connect(g).connect(master);
  src.start(start);
}

const SFX = {
  step: (t) => noise(t, 0.08, { vol: 0.08, freq: 500 + Math.random() * 200, q: 2 }),
  pickup: (t) => { tone(880, t, 0.25, { vol: 0.12 }); tone(1320, t + 0.09, 0.35, { vol: 0.1 }); },
  click: (t) => { noise(t, 0.04, { vol: 0.3, freq: 2400, q: 6 }); tone(220, t + 0.03, 0.1, { type: 'square', vol: 0.05 }); },
  door: (t) => { tone(140, t, 0.5, { type: 'sawtooth', vol: 0.04, bend: 0.7 }); noise(t + 0.3, 0.2, { vol: 0.15, freq: 300 }); },
  splash: (t) => { noise(t, 0.5, { vol: 0.35, freq: 900, q: 0.7 }); noise(t + 0.15, 0.4, { vol: 0.2, freq: 1800, q: 1 }); },
  fire: (t) => { noise(t, 1.2, { vol: 0.3, freq: 400, q: 0.5, type: 'lowpass' }); tone(90, t, 1, { type: 'triangle', vol: 0.08 }); },
  purr: (t) => { for (let i = 0; i < 14; i += 1) noise(t + i * 0.09, 0.07, { vol: 0.12, freq: 120, q: 1, type: 'lowpass' }); },
  bell: (t) => { for (const [f, v, d] of [[196, 0.3, 4], [392.5, 0.15, 3], [466, 0.1, 2.5], [587, 0.08, 2], [988, 0.05, 1.2]]) tone(f, t, d, { vol: v, attack: 0.005 }); },
  shimmer: (t) => { [1047, 1319, 1568, 2093, 1568, 2637].forEach((f, i) => tone(f, t + i * 0.07, 0.6, { vol: 0.06 })); },
  success: (t) => { [523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * 0.16, 1.4, { type: 'triangle', vol: 0.12 })); },
  nope: (t) => tone(180, t, 0.18, { type: 'triangle', vol: 0.08, bend: 0.8 }),
  blip: (t) => tone(660, t, 0.06, { type: 'triangle', vol: 0.04 }),
};

export function playSfx(name) {
  if (!ctx || !SFX[name]) return;
  SFX[name](ctx.currentTime + 0.01);
}

/** Lapping water: filtered noise that swells and falls. */
function startWater() {
  const len = ctx.sampleRate * 4;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i += 1) { last = last * 0.985 + (Math.random() * 2 - 1) * 0.015; data[i] = last * 6; }
  const src = ctx.createBufferSource();
  src.buffer = buf; src.loop = true;
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 600;
  const g = ctx.createGain(); g.gain.value = 0.12;
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.18;
  const lg = ctx.createGain(); lg.gain.value = 0.06;
  lfo.connect(lg).connect(g.gain);
  src.connect(f).connect(g).connect(master);
  src.start(); lfo.start();
}

// A slow pentatonic music-box tune in D, with a soft low drone under every bar.
const TUNE = [62, 66, 69, 74, 73, 69, 66, 64, 62, 64, 66, 69, 71, 69, 66, null, 69, 71, 74, 76, 74, 71, 69, 66, 64, 66, 69, 66, 64, 62, null, null];
const midi = (n) => 440 * 2 ** ((n - 69) / 12);

function scheduleMusic() {
  const beat = 0.62;
  const bar = TUNE.length * beat;
  const play = () => {
    const t0 = ctx.currentTime + 0.1;
    TUNE.forEach((n, i) => {
      if (n === null) return;
      tone(midi(n + 12), t0 + i * beat, 1.6, { type: 'sine', vol: 0.045, attack: 0.005 });
      tone(midi(n + 24), t0 + i * beat, 0.5, { type: 'sine', vol: 0.012, attack: 0.005 });
    });
    for (let b = 0; b < TUNE.length; b += 8) tone(midi(b % 16 ? 45 : 38), t0 + b * beat, beat * 8, { type: 'triangle', vol: 0.03, attack: 0.6 });
  };
  play();
  clearInterval(musicTimer);
  musicTimer = setInterval(play, bar * 1000);
}
