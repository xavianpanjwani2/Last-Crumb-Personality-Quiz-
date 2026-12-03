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

/* ------------------------------ INTRO ------------------------------ */
// Start on the NY night plate (fades in), Arrival clip slides the envelope in, a short hold on the landed
// seal, Opening clip lifts the flap and raises a blank card, then a crossfade into the homepage.
export function Intro({ caseNumber, onDone }: { caseNumber: string; onDone: () => void }) {
  const portrait = isPortrait();
  const S = still(portrait);
  const wantVideo = canVideo();
  const aRef = useRef<HTMLVideoElement>(null);
  const bRef = useRef<HTMLVideoElement>(null);
  const dbg = useDebug();
  const ready = useStart(aRef, wantVideo, 1500, 1.3);
  const { finish, leaving } = useFinish(onDone);
  const [seg, setSeg] = useState<'a' | 'b' | 'end'>('a');
  const useVid = ready === 'playing';
  const useStatic = ready === 'no';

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

  // still path
  const T = portrait ? 2800 : 3600;
  const reduce = isReduced();
  const sT = reduce ? 1000 : T;
  useTimers(useStatic ? [
    ...(reduce ? [] : [[sT * 0.3, () => play('paper')], [sT * 0.6, () => play('seal')], [sT * 0.78, () => play('open')]] as [number, () => void][]),
    [sT, () => finish(false)],
  ] : [], [useStatic]);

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
            <Pic name="ny-night-plate" className={`w-plate ${useVid ? 'gone' : ''}`} />
            {wantVideo && <Clip vref={aRef} name={CLIPS.arrival} on={useVid && seg === 'a'} poster={S.surface} />}
            {wantVideo && <Clip vref={bRef} name={CLIPS.open} on={seg !== 'a'} poster={S.sealed} />}
          </>
        )}
      </div>
      <p className={`mono gold cine-text ${useStatic ? 'i-text' : `v-text ${seg !== 'a' ? 'on' : ''}`}`}>{caseNumber}</p>
      {dbg && <p className="dbg">intro: {useVid ? `video (${seg})` : useStatic ? 'still fallback' : 'starting…'} · video wanted: {String(wantVideo)} · {portrait ? '9:16' : '16:9'}</p>}
      <button className="cine-skip" onClick={(e) => { e.stopPropagation(); finish(false); }}>Skip</button>
    </div>
  );
}

/* ------------------------------ REVEAL ------------------------------ */
// Landed envelope -> Opening clip (flap lifts, card rises) -> CASE CLOSED stamp -> result. Usable in ~2s.
export function Reveal({ onDone }: { onDone: () => void }) {
  const portrait = isPortrait();
  const S = still(portrait);
  const wantVideo = canVideo();
  const rRef = useRef<HTMLVideoElement>(null);
  const dbg = useDebug();
  const ready = useStart(rRef, wantVideo, 1200, 2.8);
  const { finish, leaving } = useFinish(onDone);
  const [stamped, setStamped] = useState(false);
  const useVid = ready === 'playing';
  const useStatic = ready === 'no';

  useEffect(() => {
    if (!useVid) return;
    const v = rRef.current;
    if (!v) return;
    const s1 = setTimeout(() => play('seal'), 150);
    const s2 = setTimeout(() => play('open'), 400);
    const onEnd = () => { setStamped(true); play('shutter'); };
    v.addEventListener('ended', onEnd);
    const fail = setTimeout(() => finish(), 5000);
    return () => { v.removeEventListener('ended', onEnd); clearTimeout(s1); clearTimeout(s2); clearTimeout(fail); };
  }, [useVid, finish]);

  useEffect(() => {
    if (!stamped || !useVid) return;
    const t = setTimeout(() => finish(), 250);
    return () => clearTimeout(t);
  }, [stamped, useVid, finish]);

  const reduce = isReduced();
  const T = reduce ? 900 : 2000;
  useTimers(useStatic ? [
    ...(reduce ? [] : [[T * 0.24, () => play('seal')], [T * 0.42, () => play('open')], [T * 0.6, () => play('shutter')]] as [number, () => void][]),
    [T, () => finish(false)],
  ] : [], [useStatic]);

  return (
    <div className={`cine reveal ${useStatic ? 'still' : ''} ${leaving ? 'leaving' : ''}`} style={{ ['--T' as string]: `${T}ms` }} onClick={() => finish(false)} role="status" aria-label="Evidence verified. Case closed.">
      <div className="cine-prog" aria-hidden="true">{Array.from({ length: 6 }).map((_, i) => <i key={i} style={{ ['--k' as string]: i }} />)}</div>
      <p className={`mono gold cine-text ${useStatic ? 'r-text' : `v-vtext ${stamped ? 'off' : 'on'}`}`}>Evidence verified</p>
      <div className={`cine-frame ${portrait ? 'p' : ''}`}>
        {useStatic ? (
          <>
            <Pic name={S.sealed} className="r-sealed" />
            <span className="seal-pulse r-pulse" />
            <Pic name={S.card} className="r-open" />
            <span className="cine-stamp r-stamp">Case closed</span>
          </>
        ) : (
          <>
            <Pic name={S.sealed} className="w-still" />
            {wantVideo && <Clip vref={rRef} name={CLIPS.open} on={useVid} poster={S.sealed} />}
            <span className={`cine-stamp v-stamp ${stamped ? 'on' : ''}`}>Case closed</span>
          </>
        )}
      </div>
      {dbg && <p className="dbg">reveal: {useVid ? 'video' : useStatic ? 'still fallback' : 'starting…'} · {portrait ? '9:16' : '16:9'}</p>}
      <button className="cine-skip" onClick={(e) => { e.stopPropagation(); finish(false); }}>Skip</button>
    </div>
  );
}
