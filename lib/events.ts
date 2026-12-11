// Analytics-ready event model. Nothing is sent anywhere: events stay local
// (console + a small ring buffer in localStorage). Swap `sink` later to connect real analytics.

export type EventName =
  | 'quiz_started'
  | 'question_answered'
  | 'quiz_completed'
  | 'result_viewed'
  | 'result_shared'
  | 'result_link_copied'
  | 'store_cta_clicked'
  | 'offer_redeemed'
  | 'quiz_restarted';

export type EventProps = {
  result_type?: string;
  question_number?: number;
  answer_selected?: string;
  completed?: boolean;
  cookie?: string;
  where?: string;
};

type Ev = { name: EventName; ts: string; source: string } & EventProps;

function source(): string {
  try {
    return new URLSearchParams(window.location.search).get('src') || 'direct';
  } catch {
    return 'direct';
  }
}

export function track(name: EventName, props: EventProps = {}) {
  const ev: Ev = { name, ts: new Date().toISOString(), source: source(), ...props };
  try {
    // eslint-disable-next-line no-console
    console.debug('[lc-event]', ev);
    const w = window as unknown as { __lcEvents?: Ev[] };
    (w.__lcEvents ||= []).push(ev);
    const prev: Ev[] = JSON.parse(localStorage.getItem('lc_events') || '[]');
    localStorage.setItem('lc_events', JSON.stringify([...prev, ev].slice(-200)));
  } catch {
    /* storage unavailable: ignore */
  }
}
