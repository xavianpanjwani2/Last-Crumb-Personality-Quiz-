// Tiny synthesized sound set (no files, no network). Sound is OFF by default.
let ctx: AudioContext | null = null;
let enabled = false;

function ac(): AudioContext | null {
  if (!enabled) return null;
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx ||= new AC();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

export function setSound(on: boolean) {
  enabled = on;
  if (on) ac();
}

function noise(c: AudioContext, dur: number) {
  const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const s = c.createBufferSource();
  s.buffer = buf;
  return s;
}

export function play(kind: 'tap' | 'stamp' | 'paper' | 'key') {
  const c = ac();
  if (!c) return;
  const t = c.currentTime;
  const g = c.createGain();
  g.connect(c.destination);
  if (kind === 'tap' || kind === 'key') {
    const o = c.createOscillator();
    o.type = kind === 'tap' ? 'sine' : 'square';
    o.frequency.value = kind === 'tap' ? 520 : 1400;
    g.gain.setValueAtTime(kind === 'tap' ? 0.08 : 0.03, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + (kind === 'tap' ? 0.09 : 0.03));
    o.connect(g);
    o.start(t);
    o.stop(t + 0.1);
  } else if (kind === 'stamp') {
    const o = c.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(140, t);
    o.frequency.exponentialRampToValueAtTime(45, t + 0.18);
    g.gain.setValueAtTime(0.35, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
    o.connect(g);
    o.start(t);
    o.stop(t + 0.26);
    const n = noise(c, 0.12);
    const ng = c.createGain();
    ng.gain.value = 0.12;
    n.connect(ng).connect(c.destination);
    n.start(t);
  } else {
    const n = noise(c, 0.18);
    const f = c.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 2400;
    g.gain.value = 0.05;
    n.connect(f).connect(g);
    n.start(t);
  }
}
