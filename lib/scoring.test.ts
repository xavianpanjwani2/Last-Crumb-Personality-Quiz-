import { describe, expect, it } from 'vitest';
import { COOKIES, COOKIE_GRID, ORDER, QUESTIONS, QUESTION_COUNT, trioFor } from './content';
import { cookieFor, tally, winner } from './scoring';

const N = QUESTION_COUNT;
const idx = (p: string, qi: number) => QUESTIONS[qi].answers.findIndex((a) => a.p === p);
const all = (p: string) => Array.from({ length: N }, (_, i) => idx(p, i));
const combos = function* () {
  for (let n = 0; n < 4 ** N; n++) yield Array.from({ length: N }, (_, i) => Math.floor(n / 4 ** i) % 4);
};

describe('scoring', () => {
  it('has exactly four clues, each covering every profile once', () => {
    expect(N).toBe(4);
    for (const q of QUESTIONS) expect(q.answers.map((a) => a.p).sort()).toEqual([...ORDER].sort());
  });

  it('pure answer paths reach each of the four profiles', () => {
    for (const p of ORDER) expect(winner(all(p))).toBe(p);
  });

  it('every answer combo returns a valid result and cookie', () => {
    for (const a of combos()) {
      const w = winner(a);
      expect(ORDER).toContain(w);
      expect(COOKIES[cookieFor(w, a)]).toBeTruthy();
    }
  });

  it('all 12 cookies are reachable', () => {
    const seen = new Set<string>();
    for (const a of combos()) seen.add(cookieFor(winner(a), a));
    expect([...seen].sort()).toEqual(Object.keys(COOKIES).sort());
  });

  it('every grid entry and Q4 card points at a real cookie with an image', () => {
    for (const p of ORDER) for (const id of COOKIE_GRID[p]) expect(COOKIES[id]).toBeTruthy();
    for (const a of QUESTIONS[3].answers) { expect(COOKIES[a.cookie!]).toBeTruthy(); expect(a.img).toBeTruthy(); }
  });

  it('every cookie has a valid, distinct three-cookie case file', () => {
    for (const id of Object.keys(COOKIES)) {
      const trio = trioFor(id);
      expect(trio[0]).toBe(id);
      expect(new Set(trio).size).toBe(3);
    }
  });

  it('Q4 is both a personality vote and the featured cookie', () => {
    const a = [idx('host', 0), idx('host', 1), idx('connoisseur', 2), idx('host', 3)];
    expect(winner(a)).toBe('host');
    expect(cookieFor('host', a)).toBe('smores');
    // Q4 pick that does not match the winner falls back to the Q1 grid
    const b = [idx('host', 0), idx('host', 1), idx('host', 2), idx('firstBite', 3)];
    expect(winner(b)).toBe('host');
    expect(cookieFor('host', b)).toBe(COOKIE_GRID.host[idx('host', 0)]);
  });

  it('ties break by Q3, then Q1, then fixed order', () => {
    // 2-2 between host and firstBite; Q3 = host
    expect(winner([idx('firstBite', 0), idx('firstBite', 1), idx('host', 2), idx('host', 3)])).toBe('host');
    // Q3 not in the tie -> Q1 decides
    expect(winner([idx('host', 0), idx('host', 1), idx('showstopper', 2), idx('firstBite', 3)])).toBe('host');
    // 1-1-1-1: Q3 decides
    expect(winner([idx('host', 0), idx('firstBite', 1), idx('showstopper', 2), idx('connoisseur', 3)])).toBe('showstopper');
    // tie not containing Q3 or Q1 answers -> fixed order
    expect(winner([idx('showstopper', 0), idx('host', 1), idx('firstBite', 2), idx('connoisseur', 3)])).toBe('firstBite');
  });

  it('only the current selection counts (Back-and-change)', () => {
    const a = all('host');
    const t1 = tally(a);
    a[1] = idx('firstBite', 1);
    const t2 = tally(a);
    expect(t1.host - t2.host).toBe(1);
    expect(t2.firstBite).toBe(1);
  });
});
