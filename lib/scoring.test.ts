import { describe, expect, it } from 'vitest';
import { COOKIES, COOKIE_GRID, ORDER, QUESTIONS, trioFor } from './content';
import { cookieFor, leader, shouldFollowUp, tally, winner } from './scoring';

const pIdx = (p: string) => (qi: number) => QUESTIONS[qi].answers.findIndex((a) => a.p === p);
const all = (p: string) => [0, 1, 2, 3, 4, 5].map(pIdx(p));

describe('scoring', () => {
  it('every question has 4 answers covering each profile exactly once', () => {
    for (const q of QUESTIONS) {
      expect(q.answers.map((a) => a.p).sort()).toEqual([...ORDER].sort());
    }
  });

  it('pure answer paths reach each profile', () => {
    for (const p of ORDER) expect(winner(all(p))).toBe(p);
  });

  it('every one of the 4^6 answer combos returns a valid result and cookie', () => {
    for (let n = 0; n < 4 ** 6; n++) {
      const a = Array.from({ length: 6 }, (_, i) => Math.floor(n / 4 ** i) % 4);
      const w = winner(a);
      expect(ORDER).toContain(w);
      expect(COOKIES[cookieFor(w, a)]).toBeTruthy();
    }
  });

  it('all 12 cookies are reachable', () => {
    const seen = new Set<string>();
    for (let n = 0; n < 4 ** 6; n++) {
      const a = Array.from({ length: 6 }, (_, i) => Math.floor(n / 4 ** i) % 4);
      seen.add(cookieFor(winner(a), a));
    }
    expect([...seen].sort()).toEqual(Object.keys(COOKIES).sort());
  });

  it('every grid entry is a real cookie', () => {
    for (const p of ORDER) for (const id of COOKIE_GRID[p]) expect(COOKIES[id]).toBeTruthy();
  });

  it('every cookie has a valid, distinct three-cookie case file', () => {
    for (const id of Object.keys(COOKIES)) {
      const trio = trioFor(id);
      expect(trio[0]).toBe(id);
      expect(new Set(trio).size).toBe(3);
      for (const c of trio) expect(COOKIES[c]).toBeTruthy();
    }
  });

  it('ties break by Q6 then Q1', () => {
    // 3 firstBite vs 3 host, Q6 = host
    const a = [pIdx('firstBite')(0), pIdx('firstBite')(1), pIdx('firstBite')(2), pIdx('host')(3), pIdx('host')(4), pIdx('host')(5)];
    expect(winner(a)).toBe('host');
    const b = [pIdx('host')(0), pIdx('host')(1), pIdx('host')(2), pIdx('firstBite')(3), pIdx('firstBite')(4), pIdx('firstBite')(5)];
    expect(winner(b)).toBe('firstBite');
  });

  it('follow-up only appears when clearly ahead, and is optional', () => {
    expect(shouldFollowUp([pIdx('host')(0), pIdx('host')(1), pIdx('host')(2)])).toBe('host');
    expect(shouldFollowUp([pIdx('host')(0), pIdx('firstBite')(1), pIdx('showstopper')(2)])).toBeNull();
    expect(leader([pIdx('host')(0)])).toBeNull();
    // the follow-up can nudge but never breaks scoring
    expect(tally(all('host'), { p: 'host', weight: 1 }).host).toBe(7);
  });
});
