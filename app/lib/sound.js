// Browser-only fart engine. Builds each fart sample by modelling what actually happens:
// irregular "flaps" (pulses) with wandering pitch, a body resonance, wet bubbles and breath noise.
import { findFart, findTune } from "./catalog";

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
  // Model: a smooth "flapping" source (like lips buzzing), shaped by two soft body
  // resonances, heavily low-passed, with wobbling pitch, flutter, sputter gaps and
  // wet splatter. No hard clicks, so it sounds round rather than buzzy.
  const sr = c.sampleRate, n = Math.floor(sr * (p.dur + 0.12)), r = rng(seed);
  const buf = c.createBuffer(1, n, sr), d = buf.getChannelData(0);
  const smooth = (rate) => { let v = 0, tgt = 0, k = 0; const step = Math.max(1, Math.floor(sr / rate));
    return () => { if (k++ % step === 0) tgt = r() * 2 - 1; v += (tgt - v) * (rate * 2 / sr); return v; }; };
  const wander = smooth(9), flutter = smooth(18), widthWob = smooth(25);
  const v1 = 4 + r() * 3, v2 = 7 + r() * 4;
  // biquad helpers
  const bq = (type, f, q) => { const w = 2 * Math.PI * f / sr, a = Math.sin(w) / (2 * q), cs = Math.cos(w);
    let b0, b1, b2, a0 = 1 + a, a1 = -2 * cs, a2 = 1 - a;
    if (type === "bp") { b0 = a; b1 = 0; b2 = -a; } else if (type === "lp") { b0 = (1 - cs) / 2; b1 = 1 - cs; b2 = b0; } else { b0 = (1 + cs) / 2; b1 = -(1 + cs); b2 = b0; }
    b0 /= a0; b1 /= a0; b2 /= a0; a1 /= a0; a2 /= a0; let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    return (x) => { const y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; return y; }; };
  const f1 = bq("bp", p.res, 2.2), f2 = bq("bp", p.res * 2.4, 3), lp1 = bq("lp", 1700 + p.wet * 1200, 0.7), lp2 = bq("lp", 2300 + p.wet * 1200, 0.7),
        hp = bq("hp", Math.min(150, p.f0 * 1.6), 0.9), hp2 = bq("hp", Math.min(150, p.f0 * 1.6), 0.9), nb = bq("bp", 420 + r() * 300, 1.2), br = bq("lp", 500, 0.7);
  // sputter gate: smooth on/off
  let gate = 1, gateTarget = 1, gateHold = 0;
  let phase = 0, width = 0.5, splat = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr, x = Math.min(1, t / p.dur);
    let env = Math.min(1, t / 0.03) * (x > 0.65 ? Math.pow(Math.max(0, 1 - (x - 0.65) / 0.35), 1.4) : 1);
    if (t > p.dur) env = 0;
    if (--gateHold <= 0) { gateTarget = r() < p.sputter * 0.6 ? 0 : 1; gateHold = Math.floor(sr * (gateTarget ? 0.04 + r() * 0.12 : 0.02 + r() * 0.06)); }
    gate += (gateTarget - gate) * 0.004;
    const vib = p.jitter * (0.5 * wander() + 0.18 * Math.sin(2 * Math.PI * v1 * t) + 0.12 * Math.sin(2 * Math.PI * v2 * t));
    const f = p.f0 * (1 + (p.end - 1) * x) * (1 + vib);
    phase += f / sr;
    if (phase >= 1) { phase -= 1; width = 0.3 + 0.1 * widthWob() + p.wet * 0.1 * (r() - 0.5); }
    const src = phase < width ? 0.5 - 0.5 * Math.cos(2 * Math.PI * phase / width) : 0;
    const amp = env * gate * (0.82 + 0.18 * flutter());
    let s = (src - 0.3) * amp;
    s = f1(s) * 1.5 + f2(s) * 1.2 + s * 0.15;
    // wet splatter: short soft noise bursts
    if (splat <= 0 && r() < p.wet * 22 / sr * 10) splat = Math.floor(sr * (0.006 + r() * 0.02));
    if (splat > 0) { s += nb(r() * 2 - 1) * 0.9 * amp * p.wet; splat--; } else nb(0);
    s += br(r() * 2 - 1) * 0.25 * amp * (0.3 + p.wet);
    d[i] = hp2(hp(lp2(lp1(s))));
  }
  // tiny room: a few soft reflections so it sounds like it happened somewhere
  const taps = [[0.011, 0.22], [0.023, 0.14], [0.037, 0.09], [0.053, 0.05]];
  for (let i = n - 1; i >= 0; i--) for (const [dt, g] of taps) { const k = i - Math.floor(dt * sr); if (k >= 0) d[i] += d[k] * g; }
  let peak = 0;
  for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(d[i]));
  for (let i = 0; i < n; i++) d[i] = Math.tanh((d[i] / (peak || 1)) * 1.3) * 0.88;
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
  const leadBase = 131, bassBase = 55;
  const lead = cache.get("lead") || renderFart(c, { f0: leadBase, dur: 1.6, jitter: 0.04, wet: 0.05, res: 650, end: 1, sputter: 0 }, 11);
  const bass = cache.get("bass") || renderFart(c, { f0: bassBase, dur: 2.2, jitter: 0.06, wet: 0.1, res: 360, end: 1, sputter: 0 }, 23);
  cache.set("lead", lead); cache.set("bass", bass);
  const finale = await sample(c, findFart("thunder"));
  const beat = 60 / tune.bpm, bus = out(c, 0.9), notes = tune.notes.slice(0, maxNotes || tune.notes.length);
  const play = (buf, rate, at, len, vol) => {
    const s = c.createBufferSource(), g = c.createGain();
    s.buffer = buf; s.playbackRate.value = rate;
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + 0.015);
    g.gain.setValueAtTime(vol, at + Math.max(0.02, len - 0.05)); g.gain.linearRampToValueAtTime(0, at + len);
    s.connect(g); g.connect(bus); s.start(at); s.stop(at + len + 0.02);
  };
  const t0 = c.currentTime + 0.1;
  let t = t0, beats = 0;
  notes.forEach(([n, b], i) => {
    const len = b * beat;
    play(lead, hz(n) / (leadBase * 2), t, len * 0.92, 0.8); // lead is written an octave up from the sample
    const bar = Math.floor(beats / 4);
    if (!maxNotes && beats % 4 === 0 && tune.bass[bar]) play(bass, hz(tune.bass[bar]) / bassBase, t, beat * 2, 0.7);
    if (onNote) setTimeout(() => onNote(i, notes.length), (t - c.currentTime) * 1000);
    t += len; beats += b;
  });
  if (!maxNotes) {
    const s = c.createBufferSource(); s.buffer = finale; s.connect(bus); s.start(t + beat);
    t += beat + finale.duration;
  }
  return t - t0;
}
