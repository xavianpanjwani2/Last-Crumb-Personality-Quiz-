'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  COPY, COOKIES, shopLink, QUESTIONS, QUESTION_COUNT, RESULTS, TRIO_COPY, trioFor, type P,
} from '../lib/content';
import { cookieFor, winner } from '../lib/scoring';
import { track } from '../lib/events';
import { play, setSound } from '../lib/sound';
import { Intro, Reveal, Stamp, canVideo, clipSrc, CLIPS } from './Cinematic';
import { drawShareCard } from '../lib/shareCard';

type Step = 'boot' | 'intro' | 'landing' | 'q' | 'reveal' | 'result';
const KEY = 'lc_quiz_v2';
const NQ = QUESTION_COUNT;
const VALID: P[] = ['firstBite', 'connoisseur', 'showstopper', 'host'];

// Approved Xx artwork (identical to brand/site/images/mark-xx.svg). Never redraw or type it.
function XMark({ className = '' }: { className?: string }) {
  return <img className={`xmark ${className}`} src="/case/mark-xx.svg" alt="" width={55} height={36} />;
}

function Visual({ cookieId, label, tag, tear = false, dir = 1 }: { cookieId: string; label: string; tag: string; tear?: boolean; dir?: 1 | -1 }) {
  const ref = useRef<HTMLDivElement>(null);
  const shown = useRef(cookieId);
  const [out, setOut] = useState<{ id: string; key: number } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // The incoming cookie is already underneath; the outgoing paper tears away on top (~300 ms).
  useEffect(() => {
    if (cookieId === shown.current) return;
    const prev = shown.current;
    shown.current = cookieId;
    if (!tear) return;
    if (timer.current) clearTimeout(timer.current);
    setOut({ id: prev, key: Date.now() });
    timer.current = setTimeout(() => setOut(null), 330);
    return () => { if (timer.current) clearTimeout(timer.current); };
  }, [cookieId, tear]);
  const c = COOKIES[cookieId];
  const move = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width - 0.5) * 2;
    const y = ((e.clientY - r.top) / r.height - 0.5) * 2;
    el.style.setProperty('--ry', `${x * 9}deg`);
    el.style.setProperty('--rx', `${-y * 9}deg`);
  };
  const leave = () => {
    ref.current?.style.setProperty('--ry', '0deg');
    ref.current?.style.setProperty('--rx', '0deg');
  };
  return (
    <aside className="visual" aria-hidden="true">
      <div className="polaroid" ref={ref} onPointerMove={move} onPointerLeave={leave}>
        <span className="tape" />
        <div className="tile">
          <img className="cookie" src={c.img} alt="" width={768} height={768} />
          {Array.from({ length: 12 }).map((_, i) => (
            <i key={i} className="crumb" style={{ ['--i' as string]: i }} />
          ))}
          <span className="sweep" />
          {out && (
            <div className={`tear-out ${dir === 1 ? 'fwd' : 'rev'}`} key={out.key}>
              <img className="cookie still" src={COOKIES[out.id].img} alt="" width={768} height={768} />
            </div>
          )}
        </div>
        <p className="polaroid-label">{tag}</p>
        {label && <p className="polaroid-sub">{label}</p>}
      </div>
    </aside>
  );
}

export default function Quiz() {
  const [step, setStep] = useState<Step>('boot');
  const [arrive, setArrive] = useState(false);
  const [answers, setAnswers] = useState<number[]>([]);
  const [qi, setQi] = useState(0); // current clue; answers keep their values when you go Back
  const [res, setRes] = useState<{ p: P; cookie: string } | null>(null);
  const [view, setView] = useState(0); // which of the three EXxquisites is showing
  const [dir, setDir] = useState<1 | -1>(1);
  const [announce, setAnnounce] = useState('');
  const [soundOn, setSoundOn] = useState(false);
  const [toast, setToast] = useState('');
  const [card, setCard] = useState<string | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const press = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hydrated = useRef(false);
  const headRef = useRef<HTMLHeadingElement>(null);

  // hydrate: shared link (?r=&c=) wins, otherwise resume saved progress
  useEffect(() => {
    try {
      const sp = new URLSearchParams(window.location.search);
      const r = sp.get('r') as P | null;
      const c = sp.get('c');
      if (r && VALID.includes(r) && c && COOKIES[c]) {
        setRes({ p: r, cookie: c });
        setStep('result');
        track('result_viewed', { result_type: r });
      } else {
        const saved = JSON.parse(sessionStorage.getItem(KEY) || 'null');
        if (saved && Array.isArray(saved.answers) && typeof saved.qi === 'number' && saved.qi > 0 && saved.qi < NQ) {
          setAnswers(saved.answers);
          setQi(saved.qi);
          setStep('q');
        } else {
          setStep('intro');
        }
      }
    } catch { setStep((s0) => (s0 === 'boot' ? 'landing' : s0)); }
    setStep((s0) => (s0 === 'boot' ? 'landing' : s0));
    hydrated.current = true;
  }, []);

  useEffect(() => {
    if (!hydrated.current) return;
    try {
      if (step === 'q') sessionStorage.setItem(KEY, JSON.stringify({ answers, qi }));
      else sessionStorage.removeItem(KEY);
    } catch { /* ignore */ }
  }, [step, answers, qi]);

  useEffect(() => { headRef.current?.focus({ preventScroll: true }); }, [step, qi]);

  const flash = useCallback((m: string) => {
    setToast(m);
    setTimeout(() => setToast(''), 2200);
  }, []);

  const start = () => {
    play('paper');
    track('quiz_started');
    setAnswers([]); setQi(0);
    setStep('q');
  };

  const finish = useCallback((a: number[]) => {
    const p = winner(a);
    const cookie = cookieFor(p, a);
    setRes({ p, cookie });
    setView(0);
    setStep('reveal');
    track('quiz_completed', { result_type: p, completed: true });
  }, []);

  const pick = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    play('tap');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(() => { setPicked(null); answer(i); }, reduce ? 0 : 340);
  };

  const answer = (i: number) => {
    track('question_answered', { question_number: qi + 1, answer_selected: QUESTIONS[qi].answers[i].label });
    const next = [...answers];
    next[qi] = i;
    setAnswers(next);
    if (qi === NQ - 1) { finish(next); return; }
    play('paper');
    setQi(qi + 1);
  };

  const back = () => {
    play('paper');
    if (qi === 0) { setStep('landing'); return; }
    setQi(qi - 1);
  };

  const reset = useCallback((evt = true) => {
    if (evt) track('quiz_restarted', { result_type: res?.p });
    setAnswers([]); setQi(0); setRes(null); setCard(null); setView(0);
    try { window.history.replaceState(null, '', window.location.pathname); sessionStorage.removeItem(KEY); } catch { /* ignore */ }
    setArrive(false);
    setStep('landing');
  }, [res]);

  const revealDone = useCallback(() => {
    setStep('result');
    if (res) {
      track('result_viewed', { result_type: res.p });
      try { window.history.replaceState(null, '', `?r=${res.p}&c=${res.cookie}`); } catch { /* ignore */ }
    }
  }, [res]);

  const introDone = useCallback(() => {
    setArrive(true);
    setStep('landing');
  }, []);

  // Canonical share link = personality + the original top match. Browsing the other EXxquisites never changes it.
  const shareUrl = () => (typeof window === 'undefined' ? '' : `${window.location.origin}/quiz${res ? `?r=${res.p}&c=${res.cookie}` : ''}`);

  const copy = async () => {
    const url = shareUrl();
    let ok = false;
    try { await navigator.clipboard.writeText(url); ok = true; }
    catch {
      const ta = document.createElement('textarea');
      ta.value = url; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
      document.body.appendChild(ta); ta.select();
      try { ok = document.execCommand('copy'); } catch { ok = false; }
      ta.remove();
    }
    if (ok) { track('result_link_copied', { result_type: res?.p }); flash('Link copied'); return; }
    if (typeof navigator.share === 'function') {
      try { await navigator.share({ title: `${COPY.title} | Last Crumb`, url }); return; } catch { /* cancelled */ }
    }
    try { window.prompt('Copy this link', url); } catch { /* ignore */ }
    flash('Couldn’t copy. Long-press the link to copy it.');
  };

  const share = async () => {
    if (!res) return;
    track('result_shared', { result_type: res.p });
    const cv = await drawShareCard(RESULTS[res.p], COOKIES[res.cookie]);
    setCard(cv.toDataURL('image/png'));
  };

  const longStart = () => { press.current = setTimeout(() => { reset(false); flash('Demo reset'); }, 900); };
  const longEnd = () => { if (press.current) clearTimeout(press.current); };

  const toggleSound = () => { const n = !soundOn; setSoundOn(n); setSound(n); if (n) play('tap'); };

  // warm the HTTP cache with the reveal clip while the visitor answers (iOS ignores video preload)
  const warmed = useRef(false);
  useEffect(() => {
    if (step === 'q' && qi >= 1 && !warmed.current && canVideo()) {
      warmed.current = true;
      fetch(clipSrc(CLIPS.open), { cache: 'force-cache' }).catch(() => { /* ignore */ });
    }
  }, [step, qi]);

  const q = QUESTIONS[Math.min(qi, NQ - 1)];
  const R = res ? RESULTS[res.p] : null;
  const trio = res ? trioFor(res.cookie) : [];
  const shownId = res ? trio[view] : 'og';
  const C = COOKIES[shownId];

  const go = (d: 1 | -1) => {
    const n = view + d;
    if (n < 0 || n > 2) return;
    setDir(d);
    setView(n);
    play('paper');
    const m = COOKIES[trio[n]];
    setAnnounce(`${TRIO_COPY.roles[n]}: ${m.name}, ${m.flavor}. ${n + 1} of 3.`);
  };
  const visualCookie = step === 'result' ? shownId : step === 'q' ? Object.keys(COOKIES)[(qi * 3 + 1) % 12] : 'og';

  return (
    <main className={`stage ${step === 'boot' ? 'boot' : ''} ${arrive ? 'arrive' : ''}`} data-step={step} data-visual={step === 'q' && q.visual ? 'cards' : undefined}>
      <div className="bg" aria-hidden="true" />
      {step === 'intro' && <Intro caseNumber={COPY.caseNumber} onDone={introDone} />}
      {step === 'reveal' && <Reveal onDone={revealDone} />}
      <header className="top">
        <button
          className="logo-btn"
          aria-label="Last Crumb. Press and hold to reset the demo."
          onPointerDown={longStart} onPointerUp={longEnd} onPointerLeave={longEnd}
          onContextMenu={(e) => e.preventDefault()}
        >
          <img src="/case/logo.webp" alt="Last Crumb" width={140} height={31} />
        </button>
        <span className="mono case-no">{COPY.caseNumber}</span>
        <button className={`sound ${!soundOn && step === 'landing' && !arrive ? 'nudge' : ''}`} aria-pressed={soundOn} onClick={toggleSound}>
          Sound: {soundOn ? 'on' : 'off'}
        </button>
      </header>

      <div className="frame">
        <section className="panel" key={`${step}-${qi}`} hidden={step === 'boot' || step === 'intro' || step === 'reveal'}>
          {step === 'landing' && (
            <>
              <h1 className="h1 title-xx" ref={headRef} tabIndex={-1} aria-label="The Xx Factor">
                <span aria-hidden="true">THE</span><XMark className="inline" /><span aria-hidden="true">FACTOR</span>
              </h1>
              <p className="serif lead">{COPY.tagline}</p>
              <button className="cta" onClick={start}>{COPY.start} <span aria-hidden="true">→</span></button>
            </>
          )}

          {step === 'q' && (
            <>
              <div className="progress" role="progressbar" aria-valuemin={1} aria-valuemax={NQ} aria-valuenow={qi + 1} aria-valuetext={`Clue ${qi + 1} of ${NQ}`} aria-label="Progress" style={{ ['--n' as string]: NQ }}>
                {QUESTIONS.map((_, i) => <i key={i} className={i < qi ? 'done' : i === qi ? 'now' : ''} />)}
              </div>
              <p className="mono gold">Clue {qi + 1} of {NQ}</p>
              <h1 className="h2" ref={headRef} tabIndex={-1}>{q.text}</h1>
              <div className={`answers ${q.visual ? 'cards' : ''}`} role="group" aria-label="Answers">
                {q.answers.map((a, i) => (
                  <button
                    key={a.label}
                    className={`ans ${q.visual ? 'card' : ''} ${picked === i || (picked === null && answers[qi] === i) ? 'picked' : ''}`}
                    aria-pressed={answers[qi] === i}
                    style={{ ['--d' as string]: `${i * 70}ms` }}
                    disabled={picked !== null && picked !== i}
                    onClick={() => pick(i)}
                  >
                    {q.visual && a.img ? <img src={a.img} alt="" width={160} height={160} /> : <span className="mono letter">{'ABCD'[i]}</span>}
                    <span>{a.label}</span>
                  </button>
                ))}
              </div>
              <button className="back" onClick={back}>← Back</button>
            </>
          )}

          {step === 'result' && R && res && (
            <>
              <Stamp mode="inline" fid="ink-q" />
              <h1 className="h1" ref={headRef} tabIndex={-1}>{R.name}</h1>
              <p className="body desc">{R.line}</p>
              <section className="casefile" aria-label={TRIO_COPY.heading}>
                <p className="mono gold">{TRIO_COPY.heading}</p>
                <article className="match primary" key={shownId}>
                  <p className="mono role">{TRIO_COPY.roles[view]} · {view + 1} of 3</p>
                  <h2 className="match-name">{C.name}</h2>
                  <p className="serif flavor">{C.flavor}</p>
                  <p className="proof">{C.notes}</p>
                </article>
                <div className="pager">
                  <button className="ghost" onClick={() => go(-1)} disabled={view === 0} aria-label="Previous EXxquisite">←</button>
                  <button className="ghost" onClick={() => go(1)} disabled={view === 2} aria-label="Next EXxquisite">→</button>
                </div>
                <p className="sr" role="status" aria-live="polite">{announce}</p>
              </section>
              <a className="cta" href={COPY.storeUrl} target="_blank" rel="noopener noreferrer" onClick={() => track('store_cta_clicked', { result_type: res.p, where: 'store_locator' })}>
                {COPY.storeCta} <span aria-hidden="true">→</span>
              </a>
              <a className="cta-2" href={shopLink(shownId)} target="_blank" rel="noopener noreferrer" onClick={() => track('store_cta_clicked', { result_type: res.p, cookie: shownId, where: 'shop_online' })}>
                <b>{R.cta} →</b>
              </a>
              <div className="row">
                <button className="ghost" onClick={share}>Share</button>
              </div>
              <button className="back" onClick={() => reset()}>↺ Retake quiz</button>
            </>
          )}
        </section>

        {step !== 'boot' && step !== 'intro' && step !== 'reveal' && (
          step === 'q' ? (
            <Visual cookieId={visualCookie} tag={`CLUE ${qi + 1}`} label="" />
          ) : step === 'result' ? (
            <Visual cookieId={visualCookie} tear dir={dir} tag="EXxquisite" label="" />
          ) : (
            <Visual cookieId={visualCookie} tag="EXHIBIT A" label="" />
          )
        )}
      </div>

      {card && (
        <div className="modal" role="dialog" aria-modal="true" aria-label="Share card preview" onClick={() => setCard(null)}>
          <div className="modal-in" onClick={(e) => e.stopPropagation()}>
            <img src={card} alt={`Share card: ${R?.name}, matched with ${COOKIES[res?.cookie ?? 'og'].name}`} />
            <div className="row">
              <a className="cta small" href={card} download={`xx-factor-${res?.p}.png`}>Download card</a>
              <button className="ghost" onClick={copy}>Copy link</button>
              <button className="ghost" onClick={() => setCard(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
      <div className={`toast ${toast ? 'show' : ''}`} role="status">{toast}</div>
    </main>
  );
}
