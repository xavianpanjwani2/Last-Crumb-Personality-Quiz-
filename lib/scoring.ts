import { COOKIE_GRID, ORDER, QUESTIONS, type P } from './content';

export type Totals = Record<P, number>;

export function emptyTotals(): Totals {
  return { firstBite: 0, connoisseur: 0, showstopper: 0, host: 0 };
}

// answers[i] = chosen answer index for question i (undefined/-1 = unanswered).
// Only the current selection per question counts.
export function tally(answers: number[]): Totals {
  const t = emptyTotals();
  QUESTIONS.forEach((q, i) => {
    const a = answers[i];
    if (a !== undefined && a >= 0 && q.answers[a]) t[q.answers[a].p] += 1;
  });
  return t;
}

// Highest total wins. Ties resolve deterministically:
//   1) the Q3 "which clue would you investigate" answer (the strongest case-file signal),
//   2) then the Q1 craving answer,
//   3) then the fixed ORDER (First Bite, Connoisseur, Showstopper, Host).
export const TIE_BREAK_QUESTIONS = [2, 0];
export function winner(answers: number[]): P {
  const t = tally(answers);
  const max = Math.max(...ORDER.map((p) => t[p]));
  const tied = ORDER.filter((p) => t[p] === max);
  if (tied.length === 1) return tied[0];
  for (const qi of TIE_BREAK_QUESTIONS) {
    const p = QUESTIONS[qi]?.answers[answers[qi]]?.p;
    if (p && tied.includes(p)) return p;
  }
  return tied[0];
}

// Featured cookie: the Q4 product pick when it matches the winning personality,
// otherwise the personality's cookie chosen by the Q1 craving (index 0..3).
export function cookieFor(p: P, answers: number[]): string {
  const pick = QUESTIONS[3]?.answers[answers[3]];
  if (pick && pick.p === p && pick.cookie) return pick.cookie;
  const q1 = Math.min(Math.max(answers[0] ?? 0, 0), 3);
  return COOKIE_GRID[p][q1];
}
