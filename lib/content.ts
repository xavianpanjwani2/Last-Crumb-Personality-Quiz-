// SINGLE EDITABLE CONTENT FILE: questions, scoring weights, results, cookie grid.
// Kylie / Kostas: edit copy here without touching any component.

export type P = 'firstBite' | 'connoisseur' | 'showstopper' | 'host';
export const ORDER: P[] = ['firstBite', 'connoisseur', 'showstopper', 'host'];

export type Answer = { label: string; p: P; img?: string; cookie?: string };
export type Question = { id: string; text: string; answers: Answer[]; visual?: boolean };

// Four scored clues. Answer meaning, not position, carries the score.
// Q4 is both a personality vote and the featured-cookie preference.
export const QUESTIONS: Question[] = [
  {
    id: 'q1',
    text: 'It’s been a long day. What are you craving?',
    answers: [
      { label: 'Something familiar', p: 'connoisseur' },
      { label: 'Something new', p: 'firstBite' },
      { label: 'Something over the top', p: 'showstopper' },
      { label: 'Something I can share', p: 'host' },
    ],
  },
  {
    id: 'q2',
    text: 'Your ideal indulgence moment is…',
    answers: [
      { label: 'Exploring the city with friends', p: 'firstBite' },
      { label: 'A special night out', p: 'showstopper' },
      { label: 'A solo treat after a long day', p: 'connoisseur' },
      { label: 'Grabbing something to bring home', p: 'host' },
    ],
  },
  {
    id: 'q3',
    text: 'Which clue would you investigate first?',
    answers: [
      { label: 'Three days of preparation', p: 'connoisseur' },
      { label: 'An unexpected flavor combination', p: 'firstBite' },
      { label: 'A cookie that does not feel like a cookie', p: 'showstopper' },
      { label: 'A box worth bringing to someone', p: 'host' },
    ],
  },
  {
    id: 'q4',
    text: 'Which EXxquisite are you reaching for?',
    visual: true,
    answers: [
      { label: 'A classic done right', p: 'connoisseur', cookie: 'og', img: '/cookies/thumb/og.webp' },
      { label: 'An unexpected flavor', p: 'firstBite', cookie: 'muffin', img: '/cookies/thumb/muffin.webp' },
      { label: 'The one that steals the show', p: 'showstopper', cookie: 'lava', img: '/cookies/thumb/lava.webp' },
      { label: 'A favorite to share', p: 'host', cookie: 'smores', img: '/cookies/thumb/smores.webp' },
    ],
  },
];
export const QUESTION_COUNT = QUESTIONS.length;

export type Result = {
  name: string;
  short: string;
  description: string;
  bestFor: string[];
  cta: string;
  why: string;
  line: string;
};

export const RESULTS: Record<P, Result> = {
  firstBite: {
    line: 'You are always looking for what comes next.',
    name: 'The First Bite',
    short: 'Always first to what’s next.',
    description:
      'You are always looking for what comes next. You want to discover the flavor, experience, or place everyone else will be talking about later.',
    bestFor: ['New or unexpected flavors', 'Limited creations', 'Discovery-led experiences'],
    cta: 'Find your next discovery',
    why: 'You chase the unexpected, so we matched you with a cookie that surprises from the first bite.',
  },
  connoisseur: {
    line: 'You notice the details.',
    name: 'The Connoisseur',
    short: 'You notice every detail.',
    description:
      'You notice the details. Texture, freshness, ingredients, and balance all matter to you. If you are spending more, the experience has to prove itself.',
    bestFor: ['Craftsmanship', 'Premium ingredients', 'Layered texture and flavor'],
    cta: 'Taste the difference',
    why: 'You judge on craft, so we matched you with a cookie where the details do the talking.',
  },
  showstopper: {
    line: 'You believe dessert should make an entrance.',
    name: 'The Showstopper',
    short: 'Dessert should make an entrance.',
    description:
      'You believe dessert should make an entrance. You want something memorable, visually striking, and worthy of turning an ordinary moment into an occasion.',
    bestFor: ['Dramatic creations', 'Visually distinctive products', 'Social and celebratory moments'],
    cta: 'Make it a moment',
    why: 'You want a moment, so we matched you with a cookie built to be seen, and remembered.',
  },
  host: {
    line: 'Your best indulgences are meant to be shared.',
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
  heading: 'Your EXxquisite match',
  headingPlural: 'Your EXxquisites',
  roles: ['Your signature match', 'Your next clue', 'Your wildcard'],
};

export const COPY = {
  title: 'The Xx Factor',
  tagline: 'Discover your Last Crumb match.',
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
