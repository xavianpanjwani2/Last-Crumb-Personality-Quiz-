// THE XX ROUTE — single source of truth for copy, colors, geometry.
// Units: 1 unit = 0.01 in. Everything below is in these units.
// Edit station copy / coordinates here; layout code reads only this file.

export const SHEET = {
  panels: 6,
  panelW: 425,          // 4.25 in
  panelH: 850,          // 8.5 in
  bleed: 12.5,          // 0.125 in
  safe: 25,             // 0.25 in clear of every fold and edge
};
SHEET.W = SHEET.panels * SHEET.panelW; // 2550 = 25.5 in
SHEET.folds = Array.from({ length: SHEET.panels - 1 }, (_, i) => (i + 1) * SHEET.panelW);

export const COLORS = {
  ground: '#0A0A0A',
  surface: '#141210',
  land: '#1A1714',
  landEdge: '#6B5835',
  ink: '#F5F1EA',        // cream
  dim: '#B8B2A8',
  gold: '#C8A15B',       // restrained golden brown
  red: '#DA2F20',
  redBright: '#E8503A',  // small red text only (contrast)
  sage: '#7E9A74',       // accent route, subordinate
};

export const FONTS = {
  sans: "'Neue Montreal', 'Helvetica Neue', Arial, sans-serif",
  serif: "'Schotis', Georgia, serif",
};

export const COPY = {
  title: 'THE XX ROUTE',
  subtitle: 'A ROUTE TO THE FIRST BITE',
  cover: {
    tagline: 'Follow the XX. Find the first bite.',
  },
  closing: 'The final clue is the first bite.',
  note: 'A campaign journey, not an official transit map.',
  howTo: {
    heading: 'HOW TO READ THIS MAP',
    body: 'Start at the first double-X and follow the cream line. Each double-X is a moment where curiosity moves one step closer to a first bite.',
  },
  legend: [
    { key: 'xx', label: 'Brand moment / destination' },
    { key: 'gold', label: 'Strategic bridge' },
    { key: 'cream', label: 'Core customer journey' },
    { key: 'accent', label: 'Campaign activations' },
    { key: 'dotted', label: 'Repeat visit / advocacy' },
  ],
  glance: {
    heading: 'THE ROUTE AT A GLANCE',
    steps: ['Attention', 'Discovery', 'Direction', 'Experience', 'Trial', 'Store visit', 'Advocacy'],
  },
  qr: {
    label: 'PROTOTYPE LINK',
    sub: 'Placeholder until the destination URL is approved.',
  },
};

// Seven stations (dossier section 14). `at` = node centre on the inside spread.
// `label`: where the text block sits relative to the node.
export const STATIONS = [
  { n: 1, kind: 'DISCOVERY', name: 'THE X-FILES', line: 'Curiosity starts the search.', tag: 'MYSTERY CONTENT',
    at: [500, 160], label: { side: 'right', dx: 56, dy: -6 } },
  { n: 2, kind: 'DIRECTION', name: 'FOLLOW THE XX', line: 'The double-X turns discovery into a destination.', tag: 'TRANSIT + LOCAL SEARCH',
    at: [500, 420], label: { side: 'right', dx: 56, dy: -6 } },
  { n: 3, kind: 'EXPERIENCE', name: 'THE XXCLUSIVE', line: 'Mystery becomes something you can taste.', tag: 'SOIRÉES · SAMPLING · POP-UPS',
    at: [925, 640], label: { side: 'right', dx: 56, dy: -6 } },
  { n: 4, kind: 'EXPRESSION', name: 'THE XX FACTOR', line: 'A personal result makes the experience shareable.', tag: 'WHICH CRUMB ARE YOU? QUIZ',
    at: [925, 380], label: { side: 'right', dx: 56, dy: -6 } },
  { n: 5, kind: 'COMMUNITY', name: 'ACCOMPLICES IN EXCESS', line: 'The story travels through people.', tag: 'REFERRALS · CREATORS · SOCIAL',
    at: [1360, 250], label: { side: 'right', dx: 56, dy: -6 } },
  { n: 6, kind: 'TRIAL', name: 'THE FIRST BITE', line: 'The product proves the premium.', sub: 'Curiosity becomes conviction.', tag: 'STORE VISIT', seal: true,
    at: [1912, 520], label: { side: 'above', dx: 0, dy: -166 } },
  { n: 7, kind: 'RETURN', name: 'THE NEXT DROP', line: 'One visit becomes the next reason to come back.', tag: 'REPEAT · NEW CREATIONS · ADVOCACY', ret: true,
    at: [1770, 690], label: { side: 'below', dx: -26, dy: 44 } },
];

// Order in which the outside index panels list the stations (2 per panel).
export const INDEX_PANELS = [[1, 2], [3, 4], [5, 6], [7]];

// Main route (cream) — a serpentine down / up / down / across, in inside-spread units.
export const ROUTE = {
  main: 'M500,110 L500,700 Q500,780 580,780 L845,780 Q925,780 925,700 L925,175 Q925,95 1005,95 L1280,95 Q1360,95 1360,175 L1360,440 Q1360,520 1440,520 L1830,520',
  bridge: 'M1060,95 L1300,95',            // gold segment: the East River crossing
  returnDotted: 'M1912,632 C1912,690 1880,690 1822,690 L1450,690',
  accentCoral: 'M478,150 L478,700 Q478,802 580,802 L845,802',        // runs beside the cream line on the Manhattan legs
  accentSage: 'M947,640 L947,175 Q947,117 1005,117 L1060,117',
};
