// SINGLE EDITABLE CONTENT FILE: questions, scoring weights, results, cookie grid.
// Kylie / Kostas: edit copy here without touching any component.

export type P = 'firstBite' | 'connoisseur' | 'showstopper' | 'host';
export const ORDER: P[] = ['firstBite', 'connoisseur', 'showstopper', 'host'];

export type Answer = { label: string; p: P };
export type Question = { id: string; text: string; answers: Answer[] };

export const QUESTIONS: Question[] = [
  {
    id: 'q1',
    text: 'It’s been a long day. What are you craving?',
    answers: [
      { label: 'Something familiar', p: 'connoisseur' },
      { label: 'Something I’ve never tried', p: 'firstBite' },
      { label: 'Something dramatic', p: 'showstopper' },
      { label: 'Something I can share', p: 'host' },
    ],
  },
  {
    id: 'q2',
    text: 'You pass a new dessert shop. What makes you stop?',
    answers: [
      { label: 'The line outside', p: 'connoisseur' },
      { label: 'A flavor I have never seen', p: 'firstBite' },
      { label: 'The visual presentation', p: 'showstopper' },
      { label: 'A recommendation from someone I trust', p: 'host' },
    ],
  },
  {
    id: 'q3',
    text: 'Pick your ideal treat setting.',
    answers: [
      { label: 'A solo reset after work', p: 'connoisseur' },
      { label: 'Exploring the city with friends', p: 'firstBite' },
      { label: 'A special night out', p: 'showstopper' },
      { label: 'Bringing something home', p: 'host' },
    ],
  },
  {
    id: 'q4',
    text: 'What makes a premium dessert feel worth it?',
    answers: [
      { label: 'Quality and craftsmanship', p: 'connoisseur' },
      { label: 'The experience of trying it first', p: 'firstBite' },
      { label: 'The surprise factor', p: 'showstopper' },
      { label: 'Making other people happy', p: 'host' },
    ],
  },
  {
    id: 'q5',
    text: 'Which clue would you investigate first?',
    answers: [
      { label: 'Three days of preparation', p: 'connoisseur' },
      { label: 'An unexpected flavor combination', p: 'firstBite' },
      { label: 'A cookie that does not feel like a cookie', p: 'showstopper' },
      { label: 'A box worth bringing to someone', p: 'host' },
    ],
  },
  {
    id: 'q6',
    text: 'Choose your final piece of evidence.',
    answers: [
      { label: '“I know what I like.”', p: 'connoisseur' },
      { label: '“I want something new.”', p: 'firstBite' },
      { label: '“Make it an occasion.”', p: 'showstopper' },
      { label: '“I’m getting enough for everyone.”', p: 'host' },
    ],
  },
];

// Optional bonus clue, shown after Q3 when one profile is clearly ahead.
// Set FOLLOW_UP_ENABLED = false to remove it entirely; the quiz still works.
export const FOLLOW_UP_ENABLED = true;
export const FOLLOW_UP_AFTER = 3; // number of answered questions before the bonus clue
export const FOLLOW_UP: Record<P, string> = {
  firstBite: 'How far would you go to try something no one else has discovered yet?',
  connoisseur: 'Which detail would convince you that the experience is worth the price?',
  showstopper: 'When does dessert become part of the occasion?',
  host: 'Who gets the first bite?',
};
export const FOLLOW_UP_OPTIONS = [
  { label: 'All the way', weight: 1 },
  { label: 'Somewhat', weight: 0.5 },
  { label: 'Not really', weight: 0 },
];

export type Result = {
  name: string;
  short: string;
  description: string;
  bestFor: string[];
  cta: string;
  why: string;
};

export const RESULTS: Record<P, Result> = {
  firstBite: {
    name: 'The First Bite',
    short: 'Always first to what’s next.',
    description:
      'You are always looking for what comes next. You want to discover the flavor, experience, or place everyone else will be talking about later.',
    bestFor: ['New or unexpected flavors', 'Limited creations', 'Discovery-led experiences'],
    cta: 'Find your next discovery',
    why: 'You chase the unexpected, so we matched you with a cookie that surprises from the first bite.',
  },
  connoisseur: {
    name: 'The Connoisseur',
    short: 'You notice every detail.',
    description:
      'You notice the details. Texture, freshness, ingredients, and balance all matter to you. If you are spending more, the experience has to prove itself.',
    bestFor: ['Craftsmanship', 'Premium ingredients', 'Layered texture and flavor'],
    cta: 'Taste the difference',
    why: 'You judge on craft, so we matched you with a cookie where the details do the talking.',
  },
  showstopper: {
    name: 'The Showstopper',
    short: 'Dessert should make an entrance.',
    description:
      'You believe dessert should make an entrance. You want something memorable, visually striking, and worthy of turning an ordinary moment into an occasion.',
    bestFor: ['Dramatic creations', 'Visually distinctive products', 'Social and celebratory moments'],
    cta: 'Make it a moment',
    why: 'You want a moment, so we matched you with a cookie built to be seen, and remembered.',
  },
  host: {
    name: 'The Host',
    short: 'Made to be shared.',
    description:
      'Your best indulgences are meant to be shared. You bring people into the experience and make the treat feel like a reason to gather.',
    bestFor: ['Sharing', 'Gifting', 'Bringing something home'],
    cta: 'Bring something worth sharing',
    why: 'You make gathering the point, so we matched you with a cookie worth putting in the middle of the table.',
  },
};

export type Cookie = { id: string; name: string; flavor: string; notes: string; img: string; status: "current-menu" | "limited" | "retired" };

export const COOKIES: Record<string, Cookie> = {
  og: { id: 'og', name: 'The O.G.', flavor: 'Chocolate Chip', img: '/cookies/og.webp', status: 'current-menu', notes: 'Dark, milk, and rich chocolate folded into caramelized-butter dough, finished with Maldon sea salt.' },
  birthday: { id: 'birthday', name: 'Everything But The Candles', flavor: 'Birthday Cake', img: '/cookies/birthday.webp', status: 'current-menu', notes: 'Cake-batter dough, vanilla frosting, confetti, and sprinkles. The party is already inside the box.' },
  madonna: { id: 'madonna', name: 'The Madonna', flavor: 'Peanut Butter', img: '/cookies/madonna.webp', status: 'current-menu', notes: 'Natural peanut butter, peanut butter cups, milk chocolate, and a deliberate hit of sea salt.' },
  lemon: { id: 'lemon', name: 'When Life Gives You Lemons', flavor: 'Lemon Bar', img: '/cookies/lemon.webp', status: 'current-menu', notes: 'Bright lemon zest, silky lemon filling, and vanilla bean in a powdered-sugar crinkle cookie.' },
  lava: { id: 'lava', name: 'The Floor Is Lava', flavor: 'Chocolate Lava', img: '/cookies/lava.webp', status: 'current-menu', notes: 'Three kinds of chocolate surround a molten ganache center, with just enough espresso to deepen the finish.' },
  macadamia: { id: 'macadamia', name: 'Maca Damn Ia', flavor: 'Salted Caramel Macadamia', img: '/cookies/macadamia.webp', status: 'current-menu', notes: 'Toasted macadamias, caramelized butter, salted caramel, and thick white-chocolate pieces.' },
  'james-dean': { id: 'james-dean', name: 'The James Dean', flavor: 'Cookies & Cream Milkshake', img: '/cookies/james-dean.webp', status: 'current-menu', notes: 'Malted milk, cocoa, white and semisweet chocolate, plus unapologetically large cookie pieces.' },
  velvet: { id: 'velvet', name: 'What The Velvet', flavor: 'Red Velvet', img: '/cookies/velvet.webp', status: 'current-menu', notes: 'A tangy cocoa base with buttermilk and an extra-smooth house-made cream cheese frosting.' },
  muffin: { id: 'muffin', name: 'Not Today Mr. Muffin Man', flavor: 'Blueberry Muffin', img: '/cookies/muffin.webp', status: 'current-menu', notes: 'Wild blueberries, blueberry purée, and a generous streusel crown, far from an ordinary muffin top.' },
  netflix: { id: 'netflix', name: 'Netflix And Crunch', flavor: 'Cinnamon Toast Crunch', img: '/cookies/netflix.webp', status: 'current-menu', notes: 'Cinnamon streusel, graham crunch, vanilla-milk swirl, and a soft cinnamon-bun center.' },
  smores: { id: 'smores', name: 'S’mores Sans Campfire', flavor: 'S’mores', img: '/cookies/smores.webp', status: 'current-menu', notes: 'Graham-cookie dough, soft milk chocolate, toasted marshmallow, and no firewood required.' },
  donkey: { id: 'donkey', name: 'Donkey Kong', flavor: 'Banana Cream Pie', img: '/cookies/donkey.webp', status: 'current-menu', notes: 'Real banana, vanilla wafers, marshmallow, pudding, and white chocolate in one extravagant bite.' },
};

// Which cookie each personality gets, chosen by the answer to Q1 (index 0..3):
// 0 = Something familiar, 1 = Something I’ve never tried, 2 = Something dramatic, 3 = Something I can share
export const COOKIE_GRID: Record<P, [string, string, string, string]> = {
  firstBite: ['netflix', 'donkey', 'muffin', 'netflix'],
  connoisseur: ['og', 'macadamia', 'madonna', 'og'],
  showstopper: ['birthday', 'velvet', 'lava', 'birthday'],
  host: ['lemon', 'james-dean', 'smores', 'smores'],
};

// Three-cookie case file. Keyed by the signature (primary) cookie.
// [next clue, wildcard]. Edit freely: ids must exist in COOKIES, differ from each other
// and from the signature cookie. Only confirmed menu flavors belong here.
export const TRIO: Record<string, [string, string]> = {
  netflix: ['muffin', 'lava'],
  donkey: ['netflix', 'madonna'],
  muffin: ['donkey', 'smores'],
  og: ['macadamia', 'velvet'],
  macadamia: ['madonna', 'birthday'],
  madonna: ['og', 'james-dean'],
  birthday: ['velvet', 'netflix'],
  velvet: ['lava', 'og'],
  lava: ['velvet', 'lemon'],
  lemon: ['james-dean', 'muffin'],
  'james-dean': ['smores', 'lava'],
  smores: ['james-dean', 'macadamia'],
};
export const trioFor = (signature: string): [string, string, string] => {
  const [next, wild] = TRIO[signature] ?? ['og', 'lava'];
  return [signature, next, wild];
};
export const TRIO_COPY = {
  heading: 'Your three-cookie case file',
  roles: ['Your signature match', 'Your next clue', 'Your wildcard'],
  why: [
    'Our top pick for your instincts.',
    'Same instincts, a different flavor.',
    'A curveball you didn’t see coming.',
  ],
  framing: [
    { t: 'Try one', d: 'Start with your signature match.' },
    { t: 'Build a trio', d: 'Add your next clue and wildcard.' },
    { t: 'Take home the box', d: 'Or bring a box to share.' },
  ],
};

export const COPY = {
  title: 'Which Crumb Are You?',
  tagline: 'Every indulgence leaves a clue.',
  intro: 'Answer six quick questions to reveal your Last Crumb personality.',
  hook: 'The final clue is the first bite.',
  noWrong: 'No wrong answers. Just different kinds of indulgence.',
  start: 'Open the case file',
  storeCta: 'Find a Last Crumb store',
  storeUrl: 'https://lastcrumb.com/pages/stores',
  // Last Crumb has no per-flavor pages. All 12 matched flavors live on the Core Collection page.
  // To deep-link a flavor later, add its URL to SHOP_URL below.
  shopUrl: 'https://lastcrumb.goldbelly.com/the-core-collection-12-pack',
  offerPlaceholder: 'Offer placeholder: in-store perk to be confirmed by Last Crumb.',
  caseNumber: 'CASE FILE Nº 0001',
};

export const SHOP_URL: Record<string, string> = {};
export const shopLink = (cookieId: string) => SHOP_URL[cookieId] || COPY.shopUrl;
