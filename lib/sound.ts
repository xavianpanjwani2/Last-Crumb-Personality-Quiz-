// Soft, optional sound cues. Off by default. Nothing here is required to use the quiz.
// Cues are limited to: paper movement, envelope opening, a subtle seal/stamp, and a gentle
// camera-shutter "evidence lock". No ambience, no loops, nothing loud.
export type Cue = 'tap' | 'paper' | 'open' | 'seal' | 'shutter' | 'stamp';

let ctx: AudioContext | null = null;
let on = false;
let noiseBuf: AudioBuffer | null = null;

export function setSound(v: boolean) {
  on = v;
  if (v) ensure();
}

function ensure(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    if (!ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') void ctx.resume();
    if (!noiseBuf) {
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    return ctx;
  } catch { return null; }
}

// a short burst of filtered noise with a soft attack and decay
function burst(c: AudioContext, at: number, dur: number, gain: number, type: BiquadFilterType, f0: number, f1 = f0) {
  const src = c.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
  const flt = c.createBiquadFilter(); flt.type = type; flt.frequency.setValueAtTime(f0, at); flt.frequency.linearRampToValueAtTime(f1, at + dur);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.linearRampToValueAtTime(gain, at + Math.min(0.02, dur / 3));
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  src.connect(flt).connect(g).connect(c.destination);
  src.start(at, Math.random() * 0.5); src.stop(at + dur + 0.05);
}

function thud(c: AudioContext, at: number, gain: number, f0: number, f1: number, dur: number) {
  const o = c.createOscillator(); o.type = 'sine';
  o.frequency.setValueAtTime(f0, at); o.frequency.exponentialRampToValueAtTime(f1, at + dur);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(gain, at + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  o.connect(g).connect(c.destination); o.start(at); o.stop(at + dur + 0.05);
}

export function play(kind: Cue) {
  if (!on) return;
  const c = ensure();
  if (!c) return;
  const t = c.currentTime + 0.01;
  switch (kind) {
    case 'tap': burst(c, t, 0.06, 0.05, 'lowpass', 2400); thud(c, t, 0.025, 240, 160, 0.06); break;
    case 'paper': burst(c, t, 0.18, 0.07, 'bandpass', 3200, 5200); break;
    case 'open': burst(c, t, 0.45, 0.07, 'bandpass', 2200, 4800); burst(c, t + 0.18, 0.22, 0.05, 'lowpass', 900); break;
    case 'seal': thud(c, t, 0.09, 120, 70, 0.16); burst(c, t, 0.05, 0.03, 'highpass', 4000); break;
    case 'stamp':
      // heavy rubber stamp on a wooden desk: sub thump, body knock, paper slap, short room tail
      thud(c, t, 0.55, 150, 38, 0.34);
      thud(c, t, 0.3, 320, 90, 0.12);
      burst(c, t, 0.05, 0.22, 'lowpass', 1800, 600);
      burst(c, t + 0.005, 0.09, 0.12, 'bandpass', 1400, 700);
      burst(c, t + 0.03, 0.28, 0.05, 'lowpass', 420, 160);
      break;
    case 'shutter': burst(c, t, 0.035, 0.05, 'bandpass', 2600); burst(c, t + 0.07, 0.05, 0.04, 'bandpass', 1800); break;
  }
}
