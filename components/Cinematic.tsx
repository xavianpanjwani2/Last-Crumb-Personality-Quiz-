'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { play } from '../lib/sound';

// Intro + final reveal. Two layers:
//  1. Stills + CSS timeline (always works, also the reduced-motion / failure / poster version).
//  2. Short silent AI-generated clips played on top when they are ready in time.
// Tap, Enter, Space or Escape skips. Failsafe timers always finish. The base CSS shows the end state.
// Video never blocks: if a clip is not ready within a short window, the still version plays instead.

const REF = '/reference/';
export const CLIPS = { intro: 'intro', reveal: 'reveal', transition: 'transition' } as const;

const isMobile = () => typeof window !== 'undefined' && window.innerWidth < 700;
const isReduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const saveData = () => {
  try { return !!(navigator as unknown as { connection?: { saveData?: boolean } }).connection?.saveData; } catch { return false; }
};
export const canVideo = () => typeof window !== 'undefined' && !isReduced() && !saveData();
export const clipSrc = (name: string) => `/video/${name}-${isMobile() ? 'sm' : 'md'}-v1.mp4`;

function Pic({ name, className }: { name: string; className: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={`pic ${className}`}
      src={`${REF}${name}.webp`}
      srcSet={`${REF}${name}-sm.webp 640w, ${REF}${name}.webp 1400w`}
      sizes="(max-width: 700px) 128vw, 100vw"
      alt=""
      aria-hidden="true"
      decoding="async"
      draggable={false}
    />
  );
}

function Clip({ vref, name, on, poster }: { vref: React.RefObject<HTMLVideoElement | null>; name: string; on: boolean; poster: string }) {
  return (
    <video
      ref={vref}
      className={`pic clip ${on ? 'on' : ''}`}
      src={clipSrc(name)}
      poster={`${REF}${poster}-sm.webp`}
      muted
      playsInline
      preload="auto"
      aria-hidden="true"
      tabIndex={-1}
      disablePictureInPicture
    />
  );
}

// resolves true when a clip can play, false if it errors or takes too long
function useReady(vref: React.RefObject<HTMLVideoElement | null>, enabled: boolean, waitMs: number) {
  const [state, setState] = useState<'wait' | 'ready' | 'no'>(enabled ? 'wait' : 'no');
  useEffect(() => {
    if (!enabled) return;
    const v = vref.current;
    if (!v) { setState('no'); return; }
    v.muted = true;
    const ok = () => setState((s) => (s === 'wait' ? 'ready' : s));
    const bad = () => setState('no');
    if (v.readyState >= 3) ok();
    v.addEventListener('canplay', ok);
    v.addEventListener('error', bad);
    const t = setTimeout(() => setState((s) => (s === 'wait' ? 'no' : s)), waitMs);
    return () => { v.removeEventListener('canplay', ok); v.removeEventListener('error', bad); clearTimeout(t); };
  }, [vref, enabled, waitMs]);
  return state;
}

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

/* ------------------------------ INTRO ------------------------------ */
export function Intro({ caseNumber, onDone }: { caseNumber: string; onDone: () => void }) {
  const mobile = isMobile();
  const wantVideo = canVideo();
  const aRef = useRef<HTMLVideoElement>(null);
  const bRef = useRef<HTMLVideoElement>(null);
  const ready = useReady(aRef, wantVideo, 900);
  const { finish, leaving } = useFinish(onDone);
  const [seg, setSeg] = useState<'a' | 'tail' | 'b'>('a');
  const useVid = ready === 'ready';
  const useStatic = ready === 'no';

  // video path
  useEffect(() => {
    if (!useVid) return;
    const a = aRef.current;
    if (!a) return;
    a.playbackRate = mobile ? 2 : 2.2;
    a.play().catch(() => setSeg('tail'));
    play('paper');
    const onEnd = () => { play('seal'); setSeg('tail'); };
    a.addEventListener('ended', onEnd);
    const fail = setTimeout(() => finish(), 9000);
    return () => { a.removeEventListener('ended', onEnd); clearTimeout(fail); };
  }, [useVid, mobile, finish]);

  useEffect(() => {
    if (!useVid || seg !== 'tail') return;
    play('open');
    const b = bRef.current;
    const goB = !mobile && b && b.readyState >= 3;
    const t = setTimeout(() => (goB ? setSeg('b') : finish()), goB ? 300 : 600);
    return () => clearTimeout(t);
  }, [useVid, seg, mobile, finish]);

  useEffect(() => {
    if (!useVid || seg !== 'b') return;
    const b = bRef.current;
    if (!b) { finish(); return; }
    b.playbackRate = 2.4;
    b.play().catch(() => finish());
    let t2: ReturnType<typeof setTimeout>;
    const onEnd = () => { t2 = setTimeout(() => finish(), 250); };
    b.addEventListener('ended', onEnd);
    const t = setTimeout(() => finish(), 3200);
    return () => { b.removeEventListener('ended', onEnd); clearTimeout(t); if (t2) clearTimeout(t2); };
  }, [useVid, seg, finish]);

  // still path
  const T = mobile ? 2300 : 3600;
  const reduce = isReduced();
  const sT = reduce ? 1000 : T;
  useTimers(useStatic ? [
    ...(reduce ? [] : [[sT * 0.2, () => play('paper')], [sT * 0.64, () => play('seal')], [sT * 0.78, () => play('open')]] as [number, () => void][]),
    [sT, () => finish(false)],
  ] : [], [useStatic]);

  return (
    <div className={`cine intro ${useStatic ? 'still' : ''} ${leaving ? 'leaving' : ''}`} style={{ ['--T' as string]: `${sT}ms` }} onClick={() => finish(false)} role="presentation">
      <div className="cine-frame">
        {useStatic ? (
          <>
            <Pic name="ny-night-plate" className="i-plate" />
            <Pic name="arrival-crumpled" className="i-arrive" />
            <Pic name="landing-sealed" className="i-land" />
            <span className="seal-pulse i-pulse" />
            <Pic name="case-file-unfolding" className="i-open" />
          </>
        ) : (
          <>
            <Pic name="ny-night-plate" className={`w-plate ${useVid ? 'gone' : ''}`} />
            {wantVideo && <Clip vref={aRef} name={CLIPS.intro} on={useVid && seg === 'a'} poster="arrival-crumpled" />}
            <Pic name="case-file-unfolding" className={`v-open ${seg === 'tail' ? 'on' : ''}`} />
            {wantVideo && !mobile && <Clip vref={bRef} name={CLIPS.transition} on={seg === 'b'} poster="case-file-unfolding" />}
          </>
        )}
      </div>
      <p className={`mono gold cine-text ${useStatic ? 'i-text' : `v-text ${seg !== 'a' ? 'on' : ''}`}`}>{caseNumber}</p>
      <button className="cine-skip" onClick={(e) => { e.stopPropagation(); finish(false); }}>Skip</button>
    </div>
  );
}

/* ------------------------------ REVEAL ------------------------------ */
export function Reveal({ onDone }: { onDone: () => void }) {
  const mobile = isMobile();
  const wantVideo = canVideo();
  const rRef = useRef<HTMLVideoElement>(null);
  const ready = useReady(rRef, wantVideo, 700);
  const { finish, leaving } = useFinish(onDone);
  const [stamped, setStamped] = useState(false);
  const useVid = ready === 'ready';
  const useStatic = ready === 'no';

  useEffect(() => {
    if (!useVid) return;
    const v = rRef.current;
    if (!v) return;
    v.playbackRate = mobile ? 2.7 : 2.5;
    v.play().catch(() => { setStamped(true); });
    const s1 = setTimeout(() => play('seal'), 350);
    const s2 = setTimeout(() => play('open'), 700);
    const onEnd = () => { setStamped(true); play('shutter'); };
    v.addEventListener('ended', onEnd);
    const fail = setTimeout(() => finish(), 5000);
    return () => { v.removeEventListener('ended', onEnd); clearTimeout(s1); clearTimeout(s2); clearTimeout(fail); };
  }, [useVid, mobile, finish]);

  useEffect(() => {
    if (!stamped || !useVid) return;
    const t = setTimeout(() => finish(), 350);
    return () => clearTimeout(t);
  }, [stamped, useVid, finish]);

  const reduce = isReduced();
  const T = reduce ? 900 : mobile ? 1700 : 2000;
  useTimers(useStatic ? [
    ...(reduce ? [] : [[T * 0.24, () => play('seal')], [T * 0.42, () => play('open')], [T * 0.6, () => play('shutter')]] as [number, () => void][]),
    [T, () => finish(false)],
  ] : [], [useStatic]);

  return (
    <div className={`cine reveal ${useStatic ? 'still' : ''} ${leaving ? 'leaving' : ''}`} style={{ ['--T' as string]: `${T}ms` }} onClick={() => finish(false)} role="status" aria-label="Evidence verified. Case closed.">
      <div className="cine-prog" aria-hidden="true">{Array.from({ length: 6 }).map((_, i) => <i key={i} style={{ ['--k' as string]: i }} />)}</div>
      <p className={`mono gold cine-text ${useStatic ? 'r-text' : `v-vtext ${stamped ? 'off' : 'on'}`}`}>Evidence verified</p>
      <div className="cine-frame">
        {useStatic ? (
          <>
            <Pic name="landing-sealed" className="r-sealed" />
            <span className="seal-pulse r-pulse" />
            <Pic name="case-file-unfolding" className="r-open" />
            <span className="cine-stamp r-stamp">Case closed</span>
          </>
        ) : (
          <>
            <Pic name="landing-sealed" className={`w-plate ${useVid ? 'gone' : ''}`} />
            {wantVideo && <Clip vref={rRef} name={CLIPS.reveal} on={useVid} poster="landing-sealed" />}
            <span className={`cine-stamp v-stamp ${stamped ? 'on' : ''}`}>Case closed</span>
          </>
        )}
      </div>
      <button className="cine-skip" onClick={(e) => { e.stopPropagation(); finish(false); }}>Skip</button>
    </div>
  );
}
