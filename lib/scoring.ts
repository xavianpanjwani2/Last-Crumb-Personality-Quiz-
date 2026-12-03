import { COOKIE_GRID, FOLLOW_UP_ENABLED, FOLLOW_UP_AFTER, ORDER, QUESTIONS, type P } from './content';

export type Totals = Record<P, number>;
export type Follow = { p: P; weight: number } | null;

export function emptyTotals(): Totals {
  return { firstBite: 0, connoisseur: 0, showstopper: 0, host: 0 };
}

// answers[i] = chosen answer index for question i (undefined/-1 = unanswered)
export function tally(answers: number[], follow: Follow = null): Totals {
  const t = emptyTotals();
  answers.forEach((a, i) => {
    const q = QUESTIONS[i];
    if (q && a >= 0 && q.answers[a]) t[q.answers[a].p] += 1;
  });
  if (follow) t[follow.p] += follow.weight;
  return t;
}

// Returns the leading profile after N answers if clearly ahead (used for the optional bonus clue).
export function leader(answers: number[]): P | null {
  const t = tally(answers);
  const sorted = [...ORDER].sort((a, b) => t[b] - t[a]);
  return t[sorted[0]] > t[sorted[1]] && t[sorted[0]] >= 2 ? sorted[0] : null;
}

export function shouldFollowUp(answers: number[]): P | null {
  if (!FOLLOW_UP_ENABLED || answers.length !== FOLLOW_UP_AFTER) return null;
  return leader(answers);
}

// Highest total wins. Ties are broken by the Q6 answer, then the Q1 answer, then a fixed order.
export function winner(answers: number[], follow: Follow = null): P {
  const t = tally(answers, follow);
  const max = Math.max(...ORDER.map((p) => t[p]));
  const tied = ORDER.filter((p) => t[p] === max);
  if (tied.length === 1) return tied[0];
  for (const qi of [5, 0]) {
    const a = answers[qi];
    const p = QUESTIONS[qi]?.answers[a]?.p;
    if (p && tied.includes(p)) return p;
  }
  return tied[0];
}

export function cookieFor(p: P, answers: number[]): string {
  const q1 = Math.min(Math.max(answers[0] ?? 0, 0), 3);
  return COOKIE_GRID[p][q1];
}
