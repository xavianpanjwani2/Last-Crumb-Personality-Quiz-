'use client';

import { useEffect, useRef } from 'react';
import { play } from '../lib/sound';

// Static (still-image + CSS) versions of the intro and the final reveal.
// Both are optional theatre: tap, Enter, Space or Escape skips, a failsafe timer always
// finishes, and the base CSS already shows the end state, so if animation or images fail
// the user still lands on the page. Video can be layered on later without changing this contract.

const REF = '/reference/';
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

function useCine(onDone: () => void, total: number, cues: [number, () => void][]) {
  const done = useRef(false);
  const cb = useRef(onDone);
  cb.current = onDone;
  const finish = () => {
    if (done.current) return;
    done.current = true;
    cb.current();
  };
  useEffect(() => {
    const timers = cues.map(([ms, fn]) => setTimeout(fn, ms));
    timers.push(setTimeout(finish, total));
    const key = (e: KeyboardEvent) => { if (['Escape', 'Enter', ' '].includes(e.key)) { e.preventDefault(); finish(); } };
    window.addEventListener('keydown', key);
    return () => { timers.forEach(clearTimeout); window.removeEventListener('keydown', key); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return finish;
}

const isMobile = () => typeof window !== 'undefined' && window.innerWidth < 700;
const isReduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function Intro({ caseNumber, onDone }: { caseNumber: string; onDone: () => void }) {
  const reduce = isReduced();
  const T = reduce ? 1000 : isMobile() ? 2300 : 3600;
  const finish = useCine(onDone, T, reduce ? [] : [
    [T * 0.2, () => play('paper')],
    [T * 0.64, () => play('seal')],
    [T * 0.78, () => play('open')],
  ]);
  return (
    <div className="cine intro" style={{ ['--T' as string]: `${T}ms` }} onClick={finish} role="presentation">
      <div className="cine-frame">
        <Pic name="ny-night-plate" className="i-plate" />
        <Pic name="arrival-crumpled" className="i-arrive" />
        <Pic name="landing-sealed" className="i-land" />
        <span className="seal-pulse i-pulse" />
        <Pic name="case-file-unfolding" className="i-open" />
      </div>
      <p className="mono gold cine-text i-text">{caseNumber}</p>
      <button className="cine-skip" onClick={(e) => { e.stopPropagation(); finish(); }}>Skip</button>
    </div>
  );
}

export function Reveal({ onDone }: { onDone: () => void }) {
  const reduce = isReduced();
  const T = reduce ? 900 : isMobile() ? 1700 : 2000;
  const finish = useCine(onDone, T, reduce ? [] : [
    [T * 0.24, () => play('seal')],
    [T * 0.42, () => play('open')],
    [T * 0.6, () => play('shutter')],
  ]);
  return (
    <div className="cine reveal" style={{ ['--T' as string]: `${T}ms` }} onClick={finish} role="status" aria-label="Evidence verified. Case closed.">
      <div className="cine-prog" aria-hidden="true">{Array.from({ length: 6 }).map((_, i) => <i key={i} style={{ ['--k' as string]: i }} />)}</div>
      <p className="mono gold cine-text r-text">Evidence verified</p>
      <div className="cine-frame">
        <Pic name="landing-sealed" className="r-sealed" />
        <span className="seal-pulse r-pulse" />
        <Pic name="case-file-unfolding" className="r-open" />
        <span className="cine-stamp r-stamp">Case closed</span>
      </div>
      <button className="cine-skip" onClick={(e) => { e.stopPropagation(); finish(); }}>Skip</button>
    </div>
  );
}
