// Browser-only fart engine. Builds each fart from puffs of turbulent air through a flapping
// valve. If a fart has a real recording ("file" in catalog.js) that plays instead.
import { findFart, findTune, SYMPHONY } from "./catalog";

let ctx;
const cache = new Map();

export function audio() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function rng(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function renderFart(c, p, seed = 7) {
  // Model: a fart is air forced through a flapping valve. Each flap releases a puff of
  // TURBULENT air (noise), not a clean tone. Pitch follows the pressure (it sags as it
  // runs out), every flap is a bit different in timing and strength, the valve sometimes
  // double-flaps (that "rattle"), and it sputters out at the end. Then a body cavity
  // colours it and we keep it in the range phone speakers can actually play.
  const sr = c.sampleRate, n = Math.floor(sr * (p.dur + 0.15)), r = rng(seed);
  const buf = c.createBuffer(1, n, sr), d = buf.getChannelData(0);
  const g = () => (r() + r() + r() - 1.5) / 1.5; // roughly gaussian, -1..1
  const bq = (type, f, q) => { const w = 2 * Math.PI * Math.min(f, sr * 0.45) / sr, a = Math.sin(w) / (2 * q), cs = Math.cos(w);
    let b0, b1, b2, a0 = 1 + a, a1 = -2 * cs, a2 = 1 - a;
    if (type === "bp") { b0 = a; b1 = 0; b2 = -a; } else if (type === "lp") { b0 = (1 - cs) / 2; b1 = 1 - cs; b2 = b0; } else { b0 = (1 + cs) / 2; b1 = -(1 + cs); b2 = b0; }
    b0 /= a0; b1 /= a0; b2 /= a0; a1 /= a0; a2 /= a0; let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    return (x) => { const y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; return y; }; };

  // pressure envelope: quick push, a slow sag, a wobble, then it runs out
  const press = (t) => {
    const x = t / p.dur;
    if (x >= 1) return 0;
    const atk = Math.min(1, t / 0.02);
    const sag = p.steady ? 1 : 1 - 0.35 * x;
    const tail = x > 0.7 ? Math.pow(1 - (x - 0.7) / 0.3, 1.2) : 1;
    return atk * sag * tail * (1 + 0.08 * Math.sin(2 * Math.PI * 5.3 * t));
  };

  const src = new Float32Array(n);
  let t = 0.004, hold = 0;
  while (t < p.dur) {
    const P = press(t);
    // pitch follows pressure, plus per-flap jitter
    let f = p.f0 * (p.steady ? 1 : 0.7 + 0.45 * P) * (1 + (p.end - 1) * (t / p.dur)); // symphony notes stay in tune
    let period = (1 / f) * (1 + p.jitter * (p.steady ? 0.3 : 0.9) * g());
    // sputter: low pressure or bad luck = a gap
    if (hold > 0) { hold -= period; t += period; continue; }
    if (r() < p.sputter * 0.18 + (P < 0.25 ? 0.25 : 0)) { hold = 0.015 + r() * 0.07 * (1 + p.sputter); }
    const start = Math.floor(t * sr), len = Math.max(8, Math.floor(period * sr));
    const amp = P * (1 + (0.35 + p.wet * 0.3) * g());          // shimmer: each flap differs
    const width = Math.min(0.8, 0.35 + 0.15 * g() + p.wet * 0.15); // how long the valve stays open
    const rattle = r() < 0.12 + p.wet * 0.2;                       // double flap
    for (let k = 0; k < len && start + k < n; k++) {
      const ph = k / len;
      let open = ph < width ? Math.sin(Math.PI * ph / width) : 0;
      if (rattle && ph > 0.55 && ph < 0.8) open += 0.5 * Math.sin(Math.PI * (ph - 0.55) / 0.25);
      const air = (r() * 2 - 1) * open;                 // turbulent puff
      const pop = open * open;                           // the "flap" itself
      src[start + k] += amp * (air * (0.6 + p.wet * 0.25) + pop * 0.6);
    }
    t += period;
  }

  // wet: little bubbly splats on top
  const splats = Math.floor(p.wet * 45 * p.dur);
  for (let b = 0; b < splats; b++) {
    const bt = r() * p.dur * 0.95, L = Math.floor(sr * (0.004 + r() * 0.012)), st = Math.floor(bt * sr), A = press(bt) * (0.4 + r() * 0.6);
    for (let k = 0; k < L && st + k < n; k++) src[st + k] += A * (r() * 2 - 1) * Math.sin(Math.PI * k / L);
  }

  // body cavity + phone-friendly band
  const r1 = bq("bp", p.res, 1.6), r2 = bq("bp", p.res * 2.1, 2.5), r3 = bq("bp", p.res * 0.55, 1.2),
        lp1 = bq("lp", 1500 + p.wet * 1500, 0.7), lp2 = bq("lp", 2600 + p.wet * 1200, 0.6),
        hp1 = bq("hp", Math.max(150, Math.min(190, p.f0 * 2)), 0.8), hp2 = bq("hp", Math.max(150, Math.min(190, p.f0 * 2)), 0.8);
  for (let i = 0; i < n; i++) {
    const x = src[i];
    let y = r1(x) * 1.4 + r2(x) * 0.7 + r3(x) * 0.9 + x * 0.25;
    d[i] = hp2(hp1(lp2(lp1(y))));
  }
  // a little room so it sounds like it happened somewhere
  const taps = [[0.009, 0.2], [0.021, 0.12], [0.034, 0.07]];
  for (let i = n - 1; i >= 0; i--) for (const [dt, gn] of taps) { const k = i - Math.floor(dt * sr); if (k >= 0) d[i] += d[k] * gn; }
  let peak = 0;
  for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(d[i]));
  for (let i = 0; i < n; i++) d[i] = Math.tanh((d[i] / (peak || 1)) * 1.5) * 0.9;
  return buf;
}

async function sample(c, fart) {
  if (cache.has(fart.id)) return cache.get(fart.id);
  let buf;
  if (fart.file) {
    try { buf = await c.decodeAudioData(await (await fetch(fart.file)).arrayBuffer()); } catch {}
  }
  buf = buf || renderFart(c, fart.synth, fart.id.length * 977);
  cache.set(fart.id, buf);
  return buf;
}

function out(c, vol = 1) {
  const g = c.createGain(); g.gain.value = vol;
  const comp = c.createDynamicsCompressor();
  g.connect(comp); comp.connect(c.destination);
  return g;
}

export async function playFart(id) {
  const c = audio(), f = findFart(id); if (!f) return 0;
  const s = c.createBufferSource(); s.buffer = await sample(c, f); s.connect(out(c)); s.start();
  return s.buffer.duration;
}

const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const hz = (name) => {
  const m = /^([A-G])(b|#)?(\d)$/.exec(name);
  const midi = 12 * (+m[3] + 1) + NOTE[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0);
  return 440 * Math.pow(2, (midi - 69) / 12);
};

// Plays a tune on pitched farts. onNote(index, total) fires in time with each note for visuals.
// Returns total length in seconds.
export async function playSymphony(id, { onNote, maxNotes } = {}) {
  const c = audio(), tune = findTune(id); if (!tune) return 0;
  const leadFart = findFart(SYMPHONY.lead), bassFart = findFart(SYMPHONY.bass);
  const real = !!(leadFart?.file && bassFart?.file);
  // Real recordings: each note is a short pitched pop from the recording, and long notes
  // become a quick roll of pops (farts don't sustain). Otherwise fall back to generated ones.
  let lead, bass, leadBase, bassBase;
  if (real) {
    lead = await sample(c, leadFart); bass = await sample(c, bassFart);
    leadBase = SYMPHONY.leadHz; bassBase = SYMPHONY.bassHz;
  } else {
    leadBase = 131; bassBase = 55;
    lead = cache.get("lead") || renderFart(c, { f0: leadBase, dur: 2.4, jitter: 0.04, wet: 0.05, res: 650, end: 1, sputter: 0, steady: true }, 11);
    bass = cache.get("bass") || renderFart(c, { f0: bassBase, dur: 2.4, jitter: 0.06, wet: 0.1, res: 360, end: 1, sputter: 0, steady: true }, 23);
    cache.set("lead", lead); cache.set("bass", bass);
  }
  const finale = await sample(c, findFart("thunder"));
  const beat = 60 / tune.bpm, bus = out(c, 0.9), notes = tune.notes.slice(0, maxNotes || tune.notes.length);
  const play = (buf, rate, at, len, vol, offset = 0) => {
    const s = c.createBufferSource(), g = c.createGain();
    s.buffer = buf; s.playbackRate.value = rate;
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + 0.01);
    g.gain.setValueAtTime(vol, at + Math.max(0.02, len - 0.04)); g.gain.linearRampToValueAtTime(0, at + len);
    s.connect(g); g.connect(bus); s.start(at, offset); s.stop(at + len + 0.02);
  };
  const POP = 0.2; // seconds of the recording used per lead pop
  const t0 = c.currentTime + 0.1;
  let t = t0, beats = 0;
  notes.forEach(([n, b], i) => {
    const len = b * beat, rate = hz(n) / (leadBase * 2); // tunes are written an octave above the fart
    if (real) {
      const step = Math.max(POP * 0.9, beat * 0.5);
      for (let k = 0; k === 0 || k * step < len - 0.05; k++) play(lead, rate, t + k * step, Math.min(POP / rate, len - k * step) * 0.95, k ? 0.7 : 0.9);
    } else play(lead, rate, t, len * 0.92, 0.8);
    const bar = Math.floor(beats / 4);
    if (!maxNotes && beats % 4 === 0 && tune.bass[bar])
      play(bass, hz(tune.bass[bar]) / bassBase, t, real ? 0.45 : beat * 2, real ? 0.55 : 0.7, real ? 0.05 : 0);
    if (onNote) setTimeout(() => onNote(i, notes.length), (t - c.currentTime) * 1000);
    t += len; beats += b;
  });
  if (!maxNotes) {
    const s = c.createBufferSource(); s.buffer = finale; s.connect(bus); s.start(t + beat);
    t += beat + finale.duration;
  }
  return t - t0;
}
