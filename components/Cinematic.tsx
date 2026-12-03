'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { play } from '../lib/sound';

// Intro + final reveal. Two layers:
//  1. Stills + CSS timeline (always works, also the reduced-motion / failure / poster version).
//  2. Two short silent clips (Arrival, Opening) played on top when they are ready in time.
//     Landscape viewports get 16:9 clips, portrait phones get dedicated 9:16 clips.
// Tap, Enter, Space or Escape skips. Failsafe timers always finish. The base CSS shows the end state.
// Video never blocks: if a clip is not ready within a short window, the still version plays instead.

const REF = '/reference/';
export const CLIPS = { arrival: 'arrival', open: 'open' } as const;

const isPortrait = () => typeof window !== 'undefined' && window.innerHeight > window.innerWidth;
const isReduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const saveData = () => {
  try { return !!(navigator as unknown as { connection?: { saveData?: boolean } }).connection?.saveData; } catch { return false; }
};
export const canVideo = () => typeof window !== 'undefined' && !isReduced() && !saveData();
export const clipSrc = (name: string) => `/video/${name}-${isPortrait() ? 'p' : 'md'}-v2.mp4`;

// still names per orientation
const still = (portrait: boolean) => ({
  surface: portrait ? 'surface-p' : 'surface',
  sealed: portrait ? 'sealed-p' : 'landing-sealed',
  card: portrait ? 'card-p' : 'card',
});

function Pic({ name, className }: { name: string; className: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img className={`pic ${className}`} src={`${REF}${name}.webp`} alt="" aria-hidden="true" decoding="async" draggable={false} />
  );
}

function Clip({ vref, name, on, poster }: { vref: React.RefObject<HTMLVideoElement | null>; name: string; on: boolean; poster: string }) {
  return (
    <video
      ref={vref}
      className={`pic clip ${on ? 'on' : ''}`}
      src={clipSrc(name)}
      poster={`${REF}${poster}.webp`}
      muted
      playsInline
      autoPlay={false}
      preload="auto"
      aria-hidden="true"
      tabIndex={-1}
      disablePictureInPicture
    />
  );
}

function useStart(vref: React.RefObject<HTMLVideoElement | null>, enabled: boolean, waitMs: number, rate: number) {
  const [state, setState] = useState<'wait' | 'playing' | 'no'>(enabled ? 'wait' : 'no');
  useEffect(() => {
    if (!enabled) return;
    const v = vref.current;
    if (!v) { setState('no'); return; }
    v.muted = true;
    v.defaultMuted = true;
    v.setAttribute('muted', '');
    v.setAttribute('playsinline', '');
    v.setAttribute('webkit-playsinline', '');
    v.playbackRate = rate;
    const yes = () => setState((s) => (s === 'wait' ? 'playing' : s));
    const no = () => setState((s) => { if (s === 'wait') { try { v.pause(); } catch { /* ignore */ } return 'no'; } return s; });
    v.addEventListener('playing', yes);
    v.addEventListener('error', no);
    const pr = v.play();
    if (pr && typeof pr.catch === 'function') pr.catch(no);
    const t = setTimeout(no, waitMs);
    return () => { v.removeEventListener('playing', yes); v.removeEventListener('error', no); clearTimeout(t); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vref, enabled, waitMs]);
  return state;
}

const useDebug = () => typeof window !== 'undefined' && /[?&]debug=1/.test(window.location.search);

function useFinish(onDone: () => void) {
  const done = useRef(false);
  const cb = useRef(onDone);
  cb.current = onDone;
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [leaving, setLeaving] = useState(false);
  const finish = useCallback((fade = true) => {
    if (done.current) return;
    done.current = true;
    if (fade) { setLeaving(true); timer.current = setTimeout(() => cb.current(), 200); }
    else cb.current();
  }, []);
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (['Escape', 'Enter', ' '].includes(e.key)) { e.preventDefault(); finish(false); } };
    window.addEventListener('keydown', key);
    return () => { window.removeEventListener('keydown', key); if (timer.current) clearTimeout(timer.current); };
  }, [finish]);
  return { finish, leaving };
}

function useTimers(list: [number, () => void][], deps: unknown[]) {
  useEffect(() => {
    const ts = list.map(([ms, fn]) => setTimeout(fn, ms));
    return () => ts.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/* ------------------------------ INK STAMP ------------------------------ */
// A rubber stamp pressed into the card: brand sans, brand red, double rule, rough edges, uneven ink and
// speckle dropout (SVG turbulence), multiplied into the paper so it reads as ink, not an overlay.
export function Stamp({ on = true, portrait = false, mode = 'card', fid = 'ink' }: { on?: boolean; portrait?: boolean; mode?: 'card' | 'static' | 'inline'; fid?: string }) {
  return (
    <svg className={`ink ${mode} ${mode === "inline" ? "stamp" : ""} ${portrait ? 'p' : ''} ${on ? 'on' : ''}`} viewBox="0 0 400 156" aria-hidden="true" focusable="false">
      <defs>
        <filter id={fid} x="-6%" y="-10%" width="112%" height="120%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="7" result="warp" />
          <feDisplacementMap in="SourceGraphic" in2="warp" scale="4.5" xChannelSelector="R" yChannelSelector="G" result="rough" />
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="3" result="grain" />
          <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -4.2 0 0 0 3.3" result="holes" />
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.02" numOctaves="2" seed="11" result="press" />
          <feColorMatrix in="press" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -1.6 0 0 0 1.75" result="uneven" />
          <feComposite in="rough" in2="holes" operator="in" result="a" />
          <feComposite in="a" in2="uneven" operator="in" />
        </filter>
      </defs>
      <g filter={`url(#${fid})`} fill="none" stroke="currentColor">
        <rect x="8" y="8" width="384" height="140" rx="10" strokeWidth="7" />
        <rect x="21" y="21" width="358" height="114" rx="5" strokeWidth="2.5" />
        <text x="200" y="53" textAnchor="middle" fill="currentColor" stroke="none" className="ink-small" textLength="196" lengthAdjust="spacing">LAST CRUMB</text>
        <text x="200" y="113" textAnchor="middle" fill="currentColor" stroke="none" className="ink-big" textLength="326" lengthAdjust="spacingAndGlyphs">CASE CLOSED</text>
      </g>
    </svg>
  );
}

/* ------------------------------ IMAGE SEQUENCE ------------------------------ */
// Portrait fallback when the browser will not autoplay video (iOS Low Power Mode etc.): 48 small stills
// drawn to a canvas on a timer. No <video> involved, so no autoplay policy applies.
const SEQ_FRAMES = 48;
function useSeq(cv: React.RefObject<HTMLCanvasElement | null>, dir: string, rate: number, load: boolean, run: boolean,
  cb: { onStart?: () => void; onEnd: () => void; onFail: () => void }) {
  const imgs = useRef<HTMLImageElement[]>([]);
  const ok = useRef<boolean[]>([]);
  const cbs = useRef(cb);
  cbs.current = cb;
  useEffect(() => {
    if (!load) return;
    ok.current = [];
    imgs.current = Array.from({ length: SEQ_FRAMES }, (_, i) => {
      const im = new Image();
      im.onload = () => { ok.current[i] = true; };
      im.onerror = () => { if (i === 0) cbs.current.onFail(); };
      im.src = `/seq/${dir}/${String(i).padStart(2, '0')}.webp`;
      return im;
    });
  }, [load, dir]);
  useEffect(() => {
    if (!run) return;
    let raf = 0, t0 = 0, done = false;
    const fm = 4000 / SEQ_FRAMES / rate;
    const failT = setTimeout(() => { if (!t0 && !done) { done = true; cbs.current.onFail(); } }, 2500);
    const paint = (n: number) => {
      const c = cv.current; const ctx = c?.getContext('2d');
      if (!c || !ctx) return;
      for (let k = Math.min(n, SEQ_FRAMES - 1); k >= 0; k--) if (ok.current[k]) { ctx.drawImage(imgs.current[k], 0, 0, c.width, c.height); return; }
    };
    const tick = (now: number) => {
      if (done) return;
      if (!t0) {
        if (!ok.current[0]) { raf = requestAnimationFrame(tick); return; }
        t0 = now; clearTimeout(failT); cbs.current.onStart?.();
      }
      const n = Math.floor((now - t0) / fm);
      paint(n);
      if (n >= SEQ_FRAMES) { done = true; cbs.current.onEnd(); return; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { done = true; cancelAnimationFrame(raf); clearTimeout(failT); };
  }, [cv, run, rate, dir]);
}

function SeqCanvas({ cref, on }: { cref: React.RefObject<HTMLCanvasElement | null>; on: boolean }) {
  return <canvas ref={cref} className={`pic clip seqc ${on ? 'on' : ''}`} width={432} height={768} aria-hidden="true" />;
}

/* ------------------------------ INTRO ------------------------------ */
// Start on the NY night plate (fades in), Arrival clip slides the envelope in, a short hold on the landed
// seal, Opening clip lifts the flap and raises a blank card, then a crossfade into the homepage.
export function Intro({ caseNumber, onDone }: { caseNumber: string; onDone: () => void }) {
  const portrait = isPortrait();
  const S = still(portrait);
  const wantVideo = canVideo();
  const aRef = useRef<HTMLVideoElement>(null);
  const bRef = useRef<HTMLVideoElement>(null);
  const caRef = useRef<HTMLCanvasElement>(null);
  const cbRef = useRef<HTMLCanvasElement>(null);
  const dbg = useDebug();
  const ready = useStart(aRef, wantVideo, 1500, 1.3);
  const { finish, leaving } = useFinish(onDone);
  const [seg, setSeg] = useState<'a' | 'b' | 'end'>('a');
  const [seqFail, setSeqFail] = useState(false);
  const [seqGo, setSeqGo] = useState(false);
  const useVid = ready === 'playing';
  const useSeqMode = ready === 'no' && wantVideo && portrait && !seqFail;
  const useStatic = ready === 'no' && !useSeqMode;

  useEffect(() => {
    if (!useVid) return;
    const a = aRef.current;
    if (!a) return;
    play('paper');
    const onEnd = () => {
      play('seal');
      const b = bRef.current;
      if (!b) { finish(); return; }
      let started = false;
      const onPlaying = () => { started = true; setSeg('b'); play('open'); };
      b.muted = true;
      b.playbackRate = 1.6;
      b.currentTime = 0;
      b.addEventListener('playing', onPlaying);
      b.addEventListener('ended', () => { setSeg('end'); setTimeout(() => finish(), 300); });
      setTimeout(() => {
        const pr = b.play();
        if (pr && typeof pr.catch === 'function') pr.catch(() => finish());
      }, 200);
      setTimeout(() => { if (!started) { setSeg('end'); finish(); } }, 1800);
    };
    a.addEventListener('ended', onEnd);
    const fail = setTimeout(() => finish(), 10000);
    return () => { a.removeEventListener('ended', onEnd); clearTimeout(fail); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [useVid, finish]);

  // image-sequence path (autoplay blocked)
  useSeq(caRef, 'arrival-p', 1.3, useSeqMode, useSeqMode && seg === 'a', {
    onStart: () => { setSeqGo(true); play('paper'); },
    onEnd: () => { play('seal'); setTimeout(() => setSeg('b'), 200); },
    onFail: () => setSeqFail(true),
  });
  useSeq(cbRef, 'open-p', 1.6, useSeqMode, useSeqMode && seg === 'b', {
    onStart: () => play('open'),
    onEnd: () => { setSeg('end'); setTimeout(() => finish(), 300); },
    onFail: () => finish(),
  });
  useEffect(() => {
    if (!useSeqMode) return;
    const t = setTimeout(() => finish(), 12000);
    return () => clearTimeout(t);
  }, [useSeqMode, finish]);

  // still path
  const T = portrait ? 2800 : 3600;
  const reduce = isReduced();
  const sT = reduce ? 2600 : T;
  useTimers(useStatic ? [
    ...(reduce ? [] : [[sT * 0.3, () => play('paper')], [sT * 0.6, () => play('seal')], [sT * 0.78, () => play('open')]] as [number, () => void][]),
    [sT, () => finish(false)],
  ] : [], [useStatic]);

  const label = useVid ? `video (${seg})` : useSeqMode ? `sequence (${seg})` : useStatic ? 'still fallback' : 'starting…';
  return (
    <div className={`cine intro ${useStatic ? 'still' : ''} ${leaving ? 'leaving' : ''}`} style={{ ['--T' as string]: `${sT}ms` }} onClick={() => finish(false)} role="presentation">
      <div className={`cine-frame ${portrait ? 'p' : ''}`}>
        {useStatic ? (
          <>
            <Pic name="ny-night-plate" className="i-plate" />
            <Pic name={S.sealed} className="i-land" />
            <span className="seal-pulse i-pulse" />
            <Pic name={S.card} className="i-open" />
          </>
        ) : (
          <>
            <Pic name="ny-night-plate" className={`w-plate ${useVid || seqGo ? 'gone' : ''}`} />
            {wantVideo && <Clip vref={aRef} name={CLIPS.arrival} on={useVid && seg === 'a'} poster={S.surface} />}
            {wantVideo && <Clip vref={bRef} name={CLIPS.open} on={useVid && seg !== 'a'} poster={S.sealed} />}
            {useSeqMode && <SeqCanvas cref={caRef} on={seqGo} />}
            {useSeqMode && <SeqCanvas cref={cbRef} on={seg !== 'a'} />}
          </>
        )}
      </div>
      <p className={`mono gold cine-text ${useStatic ? 'i-text' : `v-text ${seg !== 'a' ? 'on' : ''}`}`}>{caseNumber}</p>
      {dbg && <p className="dbg">intro: {label} · video wanted: {String(wantVideo)} · {portrait ? '9:16' : '16:9'}</p>}
      <button className="cine-skip" onClick={(e) => { e.stopPropagation(); finish(false); }}>Skip</button>
    </div>
  );
}

/* ------------------------------ REVEAL ------------------------------ */
// Landed envelope -> Opening clip (flap lifts, card rises) -> ink stamp pressed on the card -> result.
export function Reveal({ onDone }: { onDone: () => void }) {
  const portrait = isPortrait();
  const S = still(portrait);
  const wantVideo = canVideo();
  const rRef = useRef<HTMLVideoElement>(null);
  const cvRef = useRef<HTMLCanvasElement>(null);
  const dbg = useDebug();
  const ready = useStart(rRef, wantVideo, 1200, 2.8);
  const { finish, leaving } = useFinish(onDone);
  const [stamped, setStamped] = useState(false);
  const [seqFail, setSeqFail] = useState(false);
  const [seqGo, setSeqGo] = useState(false);
  const useVid = ready === 'playing';
  const useSeqMode = ready === 'no' && wantVideo && portrait && !seqFail;
  const useStatic = ready === 'no' && !useSeqMode;
  const stampIt = useCallback(() => { setStamped(true); play('stamp'); }, []);

  useEffect(() => {
    if (!useVid) return;
    const v = rRef.current;
    if (!v) return;
    const s1 = setTimeout(() => play('seal'), 150);
    const s2 = setTimeout(() => play('open'), 400);
    v.addEventListener('ended', stampIt);
    const fail = setTimeout(() => finish(), 5000);
    return () => { v.removeEventListener('ended', stampIt); clearTimeout(s1); clearTimeout(s2); clearTimeout(fail); };
  }, [useVid, finish, stampIt]);

  useSeq(cvRef, 'open-p', 2.8, useSeqMode, useSeqMode, {
    onStart: () => { setSeqGo(true); play('seal'); setTimeout(() => play('open'), 250); },
    onEnd: stampIt,
    onFail: () => setSeqFail(true),
  });
  useEffect(() => {
    if (!useSeqMode) return;
    const t = setTimeout(() => finish(), 6000);
    return () => clearTimeout(t);
  }, [useSeqMode, finish]);

  useEffect(() => {
    if (!stamped || useStatic) return;
    const t = setTimeout(() => finish(), 850);
    return () => clearTimeout(t);
  }, [stamped, useStatic, finish]);

  const reduce = isReduced();
  const T = reduce ? 2000 : 2300;
  useTimers(useStatic ? [
    ...(reduce ? [] : [[T * 0.24, () => play('seal')], [T * 0.42, () => play('open')], [T * 0.62, () => play('stamp')]] as [number, () => void][]),
    [T, () => finish(false)],
  ] : [], [useStatic]);

  const label = useVid ? 'video' : useSeqMode ? 'sequence' : useStatic ? 'still fallback' : 'starting…';
  return (
    <div className={`cine reveal ${useStatic ? 'still' : ''} ${leaving ? 'leaving' : ''}`} style={{ ['--T' as string]: `${T}ms` }} onClick={() => finish(false)} role="status" aria-label="Evidence verified. Case closed.">
      <div className="cine-prog" aria-hidden="true">{Array.from({ length: 6 }).map((_, i) => <i key={i} style={{ ['--k' as string]: i }} />)}</div>
      <p className={`mono gold cine-text ${useStatic ? 'r-text' : `v-vtext ${stamped ? 'off' : 'on'}`}`}>Evidence verified</p>
      <div className={`cine-frame ${portrait ? 'p' : ''} ${stamped ? 'thump' : ''}`}>
        {useStatic ? (
          <>
            <Pic name={S.sealed} className="r-sealed" />
            <span className="seal-pulse r-pulse" />
            <Pic name={S.card} className="r-open" />
            <Stamp mode="static" portrait={portrait} fid="ink-r" />
          </>
        ) : (
          <>
            <Pic name={S.sealed} className="w-still" />
            {wantVideo && <Clip vref={rRef} name={CLIPS.open} on={useVid} poster={S.sealed} />}
            {useSeqMode && <SeqCanvas cref={cvRef} on={seqGo} />}
            <Pic name={S.card} className={`w-card ${stamped ? 'on' : ''}`} />
            <Stamp on={stamped} portrait={portrait} fid="ink-r" />
          </>
        )}
      </div>
      {dbg && <p className="dbg">reveal: {label} · {portrait ? '9:16' : '16:9'}</p>}
      <button className="cine-skip" onClick={(e) => { e.stopPropagation(); finish(false); }}>Skip</button>
    </div>
  );
}
