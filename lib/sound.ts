// Mystery sound design, fully synthesized (no files, no network). Sound is OFF by default.
// Layers: a quiet ambient drone bed with sparse minor-key music-box notes, plus short cues.
let ctx: AudioContext | null = null;
let enabled = false;
let master: GainNode | null = null;
let verb: ConvolverNode | null = null;
let bed: { stop: () => void } | null = null;
let intensity = 0;

function ac(): AudioContext | null {
  if (!enabled) return null;
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!ctx) {
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.9;
      const comp = ctx.createDynamicsCompressor();
      master.connect(comp).connect(ctx.destination);
      // generated reverb tail (dark, 2.6s)
      const len = Math.floor(ctx.sampleRate * 2.6);
      const ir = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const d = ir.getChannelData(ch);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6) * (1 - 0.5 * (i / len));
      }
      verb = ctx.createConvolver();
      verb.buffer = ir;
      const wet = ctx.createGain();
      wet.gain.value = 0.55;
      verb.connect(wet).connect(master);
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

const out = (c: AudioContext, g: AudioNode, wet = 0.4) => {
  g.connect(master!);
  if (wet > 0 && verb) {
    const s = c.createGain();
    s.gain.value = wet;
    g.connect(s).connect(verb);
  }
};

function noise(c: AudioContext, dur: number, decay = true) {
  const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (decay ? 1 - i / d.length : 1);
  const s = c.createBufferSource();
  s.buffer = buf;
  return s;
}

// A soft music-box / celesta note: sine + octave partial, long bell decay, into the reverb.
function bell(c: AudioContext, freq: number, when: number, vol = 0.05, dur = 2.2) {
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, when);
  g.gain.exponentialRampToValueAtTime(vol, when + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  for (const [m, a] of [[1, 1], [2.01, 0.35], [3.99, 0.12]] as const) {
    const o = c.createOscillator();
    o.type = 'sine';
    o.frequency.value = freq * m;
    const og = c.createGain();
    og.gain.value = a;
    o.connect(og).connect(g);
    o.start(when);
    o.stop(when + dur + 0.1);
  }
  out(c, g, 0.9);
}

// D minor pentatonic-ish, low and sparse
const SCALE = [293.66, 349.23, 392.0, 440.0, 523.25, 587.33, 698.46];

export function setSound(on: boolean) {
  enabled = on;
  if (on) {
    const c = ac();
    if (c) startBed(c);
  } else {
    stopBed();
  }
}

function startBed(c: AudioContext) {
  if (bed) return;
  const g = c.createGain();
  g.gain.value = 0.0001;
  g.gain.exponentialRampToValueAtTime(0.05, c.currentTime + 3);
  const lp = c.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 380;
  lp.Q.value = 4;
  const lfo = c.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoG = c.createGain();
  lfoG.gain.value = 160;
  lfo.connect(lfoG).connect(lp.frequency);
  lfo.start();
  const oscs: OscillatorNode[] = [];
  for (const [f, det] of [[73.42, -6], [73.42, 7], [110.0, 3], [146.83, -4]] as const) {
    const o = c.createOscillator();
    o.type = 'sawtooth';
    o.frequency.value = f;
    o.detune.value = det;
    o.connect(lp);
    o.start();
    oscs.push(o);
  }
  lp.connect(g);
  out(c, g, 0.5);
  // sparse notes that drift in over the drone; more frequent as the case heats up
  let alive = true;
  let n = 0;
  const tick = () => {
    if (!alive || !ctx) return;
    const t = ctx.currentTime;
    const step = [0, 2, 4, 1, 5, 3, 6][n++ % 7];
    bell(ctx, SCALE[step], t, 0.025 + intensity * 0.012, 3);
    if (intensity > 2 && Math.random() < 0.5) bell(ctx, SCALE[(step + 2) % 7] * 0.5, t + 0.4, 0.02, 3);
    setTimeout(tick, (4200 - intensity * 450) + Math.random() * 1500);
  };
  const first = setTimeout(tick, 1800);
  bed = {
    stop: () => {
      alive = false;
      clearTimeout(first);
      const t = c.currentTime;
      g.gain.cancelScheduledValues(t);
      g.gain.setValueAtTime(g.gain.value, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.8);
      setTimeout(() => { oscs.forEach((o) => { try { o.stop(); } catch { /* */ } }); try { lfo.stop(); } catch { /* */ } }, 900);
    },
  };
}

function stopBed() {
  bed?.stop();
  bed = null;
}

// How deep into the quiz we are (0..6): the bed gets busier
export function setIntensity(n: number) { intensity = Math.max(0, Math.min(6, n)); }

export type Cue = 'tap' | 'stamp' | 'paper' | 'key' | 'whoosh' | 'reveal' | 'tension';

export function play(kind: Cue) {
  const c = ac();
  if (!c || !master) return;
  if (!bed) startBed(c);
  const t = c.currentTime;
  if (kind === 'tap') {
    // dull wooden knock + faint low interval
    const o = c.createOscillator();
    o.type = 'triangle';
    o.frequency.setValueAtTime(190, t);
    o.frequency.exponentialRampToValueAtTime(95, t + 0.09);
    const g = c.createGain();
    g.gain.setValueAtTime(0.16, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
    o.connect(g);
    out(c, g, 0.25);
    o.start(t);
    o.stop(t + 0.16);
    bell(c, SCALE[Math.floor(Math.random() * 4)] * 0.5, t + 0.03, 0.035, 1.6);
  } else if (kind === 'key') {
    // typewriter tick
    const n = noise(c, 0.05);
    const f = c.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 3200;
    f.Q.value = 1.2;
    const g = c.createGain();
    g.gain.value = 0.12;
    n.connect(f).connect(g);
    out(c, g, 0.1);
    n.start(t);
  } else if (kind === 'paper' || kind === 'whoosh') {
    // dark paper slide / cloth whoosh
    const n = noise(c, kind === 'paper' ? 0.28 : 0.7, false);
    const f = c.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = 0.8;
    const dur = kind === 'paper' ? 0.28 : 0.7;
    f.frequency.setValueAtTime(kind === 'paper' ? 900 : 300, t);
    f.frequency.exponentialRampToValueAtTime(kind === 'paper' ? 2600 : 1800, t + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(kind === 'paper' ? 0.07 : 0.1, t + dur * 0.4);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    n.connect(f).connect(g);
    out(c, g, 0.3);
    n.start(t);
    n.stop(t + dur);
  } else if (kind === 'tension') {
    // rising sub swell + heartbeat
    const o = c.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(55, t);
    o.frequency.exponentialRampToValueAtTime(130, t + 2.3);
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(200, t);
    lp.frequency.exponentialRampToValueAtTime(1400, t + 2.3);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.13, t + 2.2);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 2.5);
    o.connect(lp).connect(g);
    out(c, g, 0.5);
    o.start(t);
    o.stop(t + 2.6);
    for (let i = 0; i < 4; i++) {
      for (const [dt, v] of [[0, 0.22], [0.16, 0.14]] as const) {
        const h = c.createOscillator();
        h.frequency.value = 52;
        const hg = c.createGain();
        const w = t + 0.1 + i * 0.6 + dt;
        hg.gain.setValueAtTime(v, w);
        hg.gain.exponentialRampToValueAtTime(0.0001, w + 0.18);
        h.connect(hg);
        out(c, hg, 0.15);
        h.start(w);
        h.stop(w + 0.2);
      }
    }
  } else if (kind === 'stamp' || kind === 'reveal') {
    // heavy impact + long reverb tail, then a rising minor bell figure
    const o = c.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(120, t);
    o.frequency.exponentialRampToValueAtTime(38, t + 0.35);
    const g = c.createGain();
    g.gain.setValueAtTime(0.5, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
    o.connect(g);
    out(c, g, 0.7);
    o.start(t);
    o.stop(t + 1);
    const n = noise(c, 0.2);
    const f = c.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 1800;
    const ng = c.createGain();
    ng.gain.value = 0.25;
    n.connect(f).connect(ng);
    out(c, ng, 0.6);
    n.start(t);
    [0, 2, 4, 5, 6].forEach((s, i) => bell(c, SCALE[s] * (i > 2 ? 2 : 1), t + 0.35 + i * 0.16, 0.06, 3.2));
  }
}
