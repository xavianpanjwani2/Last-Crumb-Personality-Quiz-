'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  COPY, COOKIES, FOLLOW_UP, shopLink, FOLLOW_UP_OPTIONS, QUESTIONS, RESULTS, type P,
} from '../lib/content';
import { cookieFor, shouldFollowUp, winner, type Follow } from '../lib/scoring';
import { track } from '../lib/events';
import { play, setSound, setIntensity } from '../lib/sound';
import { drawShareCard } from '../lib/shareCard';

type Step = 'landing' | 'q' | 'follow' | 'analyzing' | 'result';
const KEY = 'lc_quiz_v1';
const VALID: P[] = ['firstBite', 'connoisseur', 'showstopper', 'host'];

function XMark({ draw = true }: { draw?: boolean }) {
  return (
    <svg className={`xmark ${draw ? 'draw' : ''}`} viewBox="0 0 220 120" role="img" aria-label="Xx mark">
      <g fill="none" stroke="#da2f20" strokeWidth="13" strokeLinecap="round">
        <path pathLength={1} d="M22 14 C 60 40, 92 70, 124 106" />
        <path pathLength={1} d="M118 12 C 90 40, 52 76, 16 108" />
        <path pathLength={1} strokeWidth="9" d="M150 52 C 170 66, 186 82, 202 98" />
        <path pathLength={1} strokeWidth="9" d="M196 48 C 180 66, 160 84, 144 100" />
      </g>
    </svg>
  );
}

function Visual({ cookieId, label, tag }: { cookieId: string; label: string; tag: string }) {
  const ref = useRef<HTMLDivElement>(null);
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
        </div>
        <p className="polaroid-label">{tag}</p>
        <p className="polaroid-sub">{label}</p>
      </div>
    </aside>
  );
}

export default function Quiz() {
  const [step, setStep] = useState<Step>('landing');
  const [answers, setAnswers] = useState<number[]>([]);
  const [follow, setFollow] = useState<Follow>(null);
  const [followShown, setFollowShown] = useState(false);
  const [followFor, setFollowFor] = useState<P | null>(null);
  const [res, setRes] = useState<{ p: P; cookie: string } | null>(null);
  const [soundOn, setSoundOn] = useState(false);
  const [toast, setToast] = useState('');
  const [card, setCard] = useState<string | null>(null);
  const [typed, setTyped] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const stageRef = useRef<HTMLElement>(null);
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
        if (saved && Array.isArray(saved.answers) && saved.answers.length > 0 && saved.answers.length < 6) {
          setAnswers(saved.answers);
          setFollow(saved.follow ?? null);
          setFollowShown(!!saved.followShown);
          setStep(saved.step === 'follow' ? 'follow' : 'q');
          if (saved.step === 'follow') setFollowFor(saved.followFor ?? null);
        }
      }
    } catch { /* ignore */ }
    hydrated.current = true;
  }, []);

  useEffect(() => {
    if (!hydrated.current) return;
    try {
      if (step === 'q' || step === 'follow') sessionStorage.setItem(KEY, JSON.stringify({ answers, follow, followShown, step, followFor }));
      else sessionStorage.removeItem(KEY);
    } catch { /* ignore */ }
  }, [step, answers, follow, followShown, followFor]);

  useEffect(() => { headRef.current?.focus({ preventScroll: true }); }, [step, answers.length]);

  const flash = useCallback((m: string) => {
    setToast(m);
    setTimeout(() => setToast(''), 2200);
  }, []);

  const start = () => {
    play('paper');
    track('quiz_started');
    setAnswers([]); setFollow(null); setFollowShown(false); setFollowFor(null);
    setStep('q');
  };

  const finish = useCallback((a: number[], f: Follow) => {
    const p = winner(a, f);
    const cookie = cookieFor(p, a);
    setRes({ p, cookie });
    setTyped(0);
    setStep('analyzing');
    play('tension');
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
    const qi = answers.length;
    track('question_answered', { question_number: qi + 1, answer_selected: QUESTIONS[qi].answers[i].label });
    const next = [...answers, i];
    setAnswers(next);
    const fu = !followShown ? shouldFollowUp(next) : null;
    if (fu) { setFollowFor(fu); setFollowShown(true); setStep('follow'); play('paper'); return; }
    if (next.length === 6) finish(next, follow);
    else play('paper');
  };

  const answerFollow = (weight: number) => {
    play('tap');
    const f = followFor ? { p: followFor, weight } : null;
    setFollow(f);
    track('question_answered', { question_number: 0, answer_selected: 'follow_up' });
    setStep('q');
  };

  const back = () => {
    play('paper');
    if (step === 'follow') { setAnswers((a) => a.slice(0, -1)); setFollowShown(false); setFollow(null); setStep('q'); return; }
    if (answers.length === 0) { setStep('landing'); return; }
    if (answers.length === 3 && followShown) { setStep('follow'); return; }
    setAnswers((a) => a.slice(0, -1));
  };

  const reset = useCallback((evt = true) => {
    if (evt) track('quiz_restarted', { result_type: res?.p });
    setAnswers([]); setFollow(null); setFollowShown(false); setFollowFor(null); setRes(null); setCard(null);
    try { window.history.replaceState(null, '', window.location.pathname); sessionStorage.removeItem(KEY); } catch { /* ignore */ }
    setStep('landing');
  }, [res]);

  // analyzing beat -> result
  useEffect(() => {
    if (step !== 'analyzing') return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t1 = setInterval(() => { setTyped((n) => n + 1); play('key'); }, reduce ? 200 : 900);
    const t2 = setTimeout(() => {
      setStep('result');
      play('reveal');
      if (res) {
        track('result_viewed', { result_type: res.p });
        try { window.history.replaceState(null, '', `?r=${res.p}&c=${res.cookie}`); } catch { /* ignore */ }
      }
    }, reduce ? 800 : 3200);
    return () => { clearInterval(t1); clearTimeout(t2); };
  }, [step, res]);

  const shareUrl = () => (typeof window === 'undefined' ? '' : `${window.location.origin}/quiz${res ? `?r=${res.p}&c=${res.cookie}` : ''}`);

  const copy = async () => {
    const url = shareUrl();
    try { await navigator.clipboard.writeText(url); }
    catch {
      const ta = document.createElement('textarea');
      ta.value = url; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch { /* ignore */ }
      ta.remove();
    }
    track('result_link_copied', { result_type: res?.p });
    flash('Link copied');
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

  const qi = answers.length;
  useEffect(() => { setIntensity(step === 'analyzing' || step === 'result' ? 6 : answers.length); }, [step, answers.length]);
  const onMove = (e: React.PointerEvent) => {
    const el = stageRef.current;
    if (!el) return;
    el.style.setProperty('--mx', `${e.clientX}px`);
    el.style.setProperty('--my', `${e.clientY}px`);
  };
  const q = QUESTIONS[Math.min(qi, 5)];
  const R = res ? RESULTS[res.p] : null;
  const C = res ? COOKIES[res.cookie] : null;
  const visualCookie = (step === 'result' || step === 'analyzing') && C ? C.id : step === 'q' ? Object.keys(COOKIES)[(qi * 2 + 1) % 12] : 'og';
  const lines = ['Cross-referencing the clues…', 'Checking the flavor files…', 'Match found.'];

  return (
    <main className="stage" data-step={step} ref={stageRef} onPointerMove={onMove}>
      <div className="bg" aria-hidden="true" />
      <div className="fog" aria-hidden="true"><i /><i /><i /></div>
      <div className="lamp" aria-hidden="true" />
      <div className="dust" aria-hidden="true">{Array.from({ length: 14 }).map((_, i) => <i key={i} style={{ ['--i' as string]: i }} />)}</div>
      {step === 'result' && <div className="flash" aria-hidden="true" />}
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
        <button className={`sound ${!soundOn && step === 'landing' ? 'nudge' : ''}`} aria-pressed={soundOn} onClick={toggleSound}>
          Sound: {soundOn ? 'on' : 'off'}
        </button>
      </header>

      <div className="frame">
        <section className="panel" key={`${step}-${qi}`} aria-live="polite">
          {step === 'landing' && (
            <>
              <XMark />
              <p className="mono gold">Case file · 60-second quiz</p>
              <h1 className="h1" ref={headRef} tabIndex={-1}>{COPY.title}</h1>
              <p className="serif lead">{COPY.tagline}</p>
              <p className="body">{COPY.intro}</p>
              <button className="cta" onClick={start}>{COPY.start} <span aria-hidden="true">→</span></button>
              <p className="fine">{COPY.noWrong}</p>
              <p className="serif hook">The final clue is the <em>first bite.</em></p>
            </>
          )}

          {step === 'q' && (
            <>
              <div className="progress" role="progressbar" aria-valuemin={1} aria-valuemax={6} aria-valuenow={qi + 1} aria-label={`Clue ${qi + 1} of 6`}>
                {QUESTIONS.map((_, i) => <i key={i} className={i < qi ? 'done' : i === qi ? 'now' : ''} />)}
              </div>
              <p className="mono gold">Clue {qi + 1} of 6</p>
              <h1 className="h2" ref={headRef} tabIndex={-1}>{q.text}</h1>
              <div className="answers" role="group" aria-label="Answers">
                {q.answers.map((a, i) => (
                  <button key={a.label} className={`ans ${picked === i ? 'picked' : ''}`} style={{ ['--d' as string]: `${i * 70}ms` }} disabled={picked !== null && picked !== i} onClick={() => pick(i)}>
                    <span className="mono letter">{'ABCD'[i]}</span>
                    <span>{a.label}</span>
                  </button>
                ))}
              </div>
              <button className="back" onClick={back}>← Back</button>
            </>
          )}

          {step === 'follow' && followFor && (
            <>
              <div className="progress" aria-hidden="true">{QUESTIONS.map((_, i) => <i key={i} className={i < 3 ? 'done' : ''} />)}</div>
              <p className="mono gold">Bonus clue · optional</p>
              <h1 className="h2" ref={headRef} tabIndex={-1}>{FOLLOW_UP[followFor]}</h1>
              <div className="answers" role="group" aria-label="Answers">
                {FOLLOW_UP_OPTIONS.map((o, i) => (
                  <button key={o.label} className="ans" style={{ ['--d' as string]: `${i * 70}ms` }} onClick={() => answerFollow(o.weight)}>
                    <span className="mono letter">{'ABC'[i]}</span><span>{o.label}</span>
                  </button>
                ))}
              </div>
              <button className="back" onClick={back}>← Back</button>
            </>
          )}

          {step === 'analyzing' && (
            <>
              <XMark />
              <p className="mono gold">Evidence under review</p>
              <h1 className="h2" ref={headRef} tabIndex={-1}>Analyzing the evidence…</h1>
              <ul className="typed" aria-live="polite">
                {lines.map((l, i) => <li key={l} className={typed > i ? 'on' : ''}>{l}</li>)}
              </ul>
            </>
          )}

          {step === 'result' && R && C && res && (
            <>
              <div className="stamp" aria-hidden="true">Case closed</div>
              <p className="mono gold">You are</p>
              <h1 className="h1" ref={headRef} tabIndex={-1}>{R.name}</h1>
              <p className="body desc">{R.description}</p>
              <div className="match">
                <p className="mono gold">Your match</p>
                <h2 className="match-name">{C.name}</h2>
                <p className="serif flavor">{C.flavor}</p>
                <p className="body why"><strong>Why this fits you.</strong> {R.why}</p>
                <p className="proof"><span className="mono gold">The proof</span> {C.notes}</p>
              </div>
              <ul className="tags" aria-label="Best for">
                {R.bestFor.map((b) => <li key={b}>{b}</li>)}
              </ul>
              <a className="cta" href={shopLink(res.cookie)} target="_blank" rel="noopener noreferrer" onClick={() => track('store_cta_clicked', { result_type: res.p, cookie: res.cookie })}>
                {R.cta} <span aria-hidden="true">→</span>
              </a>
              <a className="text-link" href={COPY.storeUrl} target="_blank" rel="noopener noreferrer" onClick={() => track('store_cta_clicked', { result_type: res.p, where: 'store_locator' })}>
                {COPY.storeCta}
              </a>
              <div className="row">
                <button className="ghost" onClick={share}>Share my result</button>
                <button className="ghost" onClick={copy}>Copy link</button>
              </div>
              <p className="offer"><span className="mono gold">Offer</span> {COPY.offerPlaceholder}</p>
              <button className="back" onClick={() => reset()}>↺ Retake quiz</button>
            </>
          )}
        </section>

        {step !== 'q' && step !== 'follow' ? (
          <Visual
            cookieId={visualCookie}
            tag={step === 'result' && C ? `EXHIBIT A · ${C.name.toUpperCase()}` : step === 'analyzing' ? 'EXHIBIT A · CLASSIFIED' : 'EXHIBIT A'}
            label={step === 'result' && C ? C.flavor : step === 'analyzing' ? 'Developing the evidence…' : 'The final clue is the first bite'}
          />
        ) : (
          <Visual cookieId={visualCookie} tag={`CLUE ${Math.min(qi + 1, 6)}`} label="Every indulgence leaves a clue" />
        )}
      </div>

      {card && (
        <div className="modal" role="dialog" aria-modal="true" aria-label="Share card preview" onClick={() => setCard(null)}>
          <div className="modal-in" onClick={(e) => e.stopPropagation()}>
            <img src={card} alt={`Share card: ${R?.name}, matched with ${C?.name}`} />
            <div className="row">
              <a className="cta small" href={card} download={`which-crumb-${res?.p}.png`}>Download card</a>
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
