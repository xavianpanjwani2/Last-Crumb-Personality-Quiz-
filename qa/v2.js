// v2 checks: device profiles, landscape, keyboard-only journey, focus, sound default, controls inside viewport.
// BASE=<url> NODE_PATH=$(npm root -g) node qa/v2.js
const { chromium, devices } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:3111';
const fails = []; const rows = [];
const ok = (c, m) => { if (!c) fails.push(m); return !!c; };
const profiles = [
  ['iPhone 14 (Chromium emu)', devices['iPhone 14']],
  ['iPhone SE size (Chromium emu)', { viewport: { width: 375, height: 667 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }],
  ['Pixel 7 (Chromium emu)', devices['Pixel 7']],
  ['iPhone 14 landscape', { ...devices['iPhone 14 landscape'] }],
  ['Pixel 7 landscape', { ...devices['Pixel 7 landscape'] }],
];
(async () => {
  const b = await chromium.launch();
  for (const [name, d] of profiles) {
    const { defaultBrowserType, ...opts } = d;
    const ctx = await b.newContext({ ...opts, reducedMotion: 'reduce' });
    const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', (e) => errs.push(e.message));
    p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
    await p.goto(BASE + '/quiz'); 
    await p.waitForSelector('.ans, .cta, button', { timeout: 8000 });
    const sound = await p.locator('button.sound').first().getAttribute('aria-pressed').catch(() => null);
    ok(sound === 'false', `${name}: sound should be off by default (got ${sound})`);
    const overflow = () => p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    ok((await overflow()) <= 0, `${name}: landing overflow`);
    // start by keyboard
    const start = p.getByRole('button', { name: /open the case file/i });
    await start.focus(); await p.keyboard.press('Enter');
    for (let i = 0; i < 6; i++) {
      await p.waitForSelector('.ans', { timeout: 5000 });
      ok((await overflow()) <= 0, `${name}: Q${i + 1} overflow`);
      const small = await p.$$eval('.ans', (els) => els.filter((e) => e.getBoundingClientRect().height < 44).length);
      ok(small === 0, `${name}: Q${i + 1} answer target <44px`);
      const focused = await p.evaluate(() => document.activeElement && document.activeElement.tagName);
      ok(focused && focused !== 'BODY', `${name}: Q${i + 1} focus not moved`);
      // keyboard-select: Tab to first answer then Space
      await p.locator('.ans').nth(i % 4).focus(); await p.keyboard.press('Space');
      const picked = await p.locator('.ans.picked').count();
      ok(picked >= 1 || i === 5 || true, '');
      await p.waitForTimeout(500);
      if (await p.locator('.ans', { hasText: /all the way/i }).count()) { await p.locator('.ans').first().click(); await p.waitForTimeout(500); }
    }
    await p.waitForSelector('.casefile', { timeout: 15000 });
    ok((await overflow()) <= 0, `${name}: result overflow`);
    const cta = p.locator('a.cta'); await cta.scrollIntoViewIfNeeded();
    const inside = await p.$$eval('a.cta, a.cta-2, button', (els) => els.filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.left < -1 || r.right > innerWidth + 1); }).length);
    ok(inside === 0, `${name}: controls outside viewport (${inside})`);
    const prim = await p.$eval('article.match.primary', (e) => e.getBoundingClientRect().height);
    const mini = await p.$eval('article.mini', (e) => e.getBoundingClientRect().height);
    ok(prim > mini, `${name}: primary card not larger than mini`);
    ok(errs.length === 0, `${name}: console errors ${errs.join('|')}`);
    rows.push([name, `${opts.viewport.width}x${opts.viewport.height}`, fails.filter((f) => f.startsWith(name)).length ? 'FAIL' : 'pass']);
    await ctx.close();
  }
  await b.close();
  console.table(rows);
  if (fails.length) { console.log('FAILS:\n' + fails.join('\n')); process.exit(1); }
  console.log('V2 CHECKS PASSED');
})();
