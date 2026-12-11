// End-to-end QA. Usage: BASE=http://localhost:3111 node qa/qa.js   (needs playwright available)
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:3111';
const VIEWPORTS = [[320, 568], [360, 640], [375, 667], [390, 844], [393, 852], [414, 896], [430, 932], [768, 1024], [1440, 900]];
const NAMES = { firstBite: 'THE FIRST BITE', connoisseur: 'THE CONNOISSEUR', showstopper: 'THE SHOWSTOPPER', host: 'THE HOST' };
// answer index per personality (Q1..Q6 all use the same slot order for a pure path)
const PURE = { firstBite: 1, connoisseur: 0, showstopper: 2, host: 3 };
const fails = []; const log = (...a) => console.log(...a);
const check = (ok, msg) => { if (!ok) { fails.push(msg); log('FAIL', msg); } };

const inter = (a, b) => a && b && !(a.x + a.width <= b.x + 1 || b.x + b.width <= a.x + 1 || a.y + a.height <= b.y + 1 || b.y + b.height <= a.y + 1);

async function overlapCheck(p, tag) {
  // headings must not be overlapped by the visual, the stamp, or other blocks
  const boxes = await p.evaluate(() => {
    const r = (el) => { const b = el.getBoundingClientRect(); return { x: b.x + scrollX, y: b.y + scrollY, width: b.width, height: b.height }; };
    const out = {};
    const h = document.querySelector('h1');
    out.h = h && r(h);
    out.visual = [...document.querySelectorAll('.visual')].filter(e => getComputedStyle(e).display !== 'none').map(r);
    out.others = [...document.querySelectorAll('.panel > *')].filter(e => e !== h && !e.classList.contains('stamp') ).map(e => ({ cls: e.className, box: r(e) }));
    out.stamp = (document.querySelector('.stamp') ? r(document.querySelector('.stamp')) : null);
    out.top = r(document.querySelector('.top'));
    return out;
  });
  if (boxes.h) {
    for (const v of boxes.visual) check(!inter(boxes.h, v), `${tag}: heading overlaps visual`);
    if (boxes.stamp) check(!inter(boxes.h, boxes.stamp), `${tag}: heading overlaps stamp`);
    check(!inter(boxes.h, boxes.top), `${tag}: heading overlaps header`);
    for (const o of boxes.others) check(!inter(boxes.h, o.box), `${tag}: heading overlaps .${o.cls}`);
    if (boxes.stamp) check(!inter(boxes.stamp, boxes.top), `${tag}: stamp overlaps header`);
  }
  const clipped = await p.evaluate(() => { const h = document.querySelector('h1'); return h ? h.scrollWidth > h.clientWidth + 1 : false; });
  check(!clipped, `${tag}: heading word overflows/breaks mid-word`);
  for (const v of boxes.visual) for (const o of boxes.others) check(!inter(v, o.box), `${tag}: visual overlaps .${o.cls}`);
}

async function targets(p, tag) {
  const small = await p.evaluate(() => [...document.querySelectorAll('button, a')].filter(e => { const b = e.getBoundingClientRect(); return b.width && (b.height < 44 || b.width < 44) && getComputedStyle(e).visibility !== 'hidden'; }).map(e => e.textContent.trim().slice(0, 20)));
  check(small.length === 0, `${tag}: tap targets under 44px: ${small.join(', ')}`);
}

async function run() {
  const b = await chromium.launch();
  for (const [w, h] of VIEWPORTS) {
    const tag0 = `${w}x${h}`;
    for (const [pers, idx] of Object.entries(PURE)) {
      const ctx = await b.newContext({ viewport: { width: w, height: h }, permissions: ['clipboard-read', 'clipboard-write'], acceptDownloads: true });
      const p = await ctx.newPage();
      const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
      const tag = `${tag0} ${pers}`;
      await p.goto(BASE + '/quiz'); await p.waitForSelector('.cine-skip'); await p.click('.cine-skip'); await p.waitForSelector('text=Open the case file'); await p.waitForTimeout(900);
      check(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${tag}: horizontal overflow on landing`);
      await overlapCheck(p, tag + ' landing'); await targets(p, tag + ' landing');
      if (pers === 'firstBite') await p.screenshot({ path: `qa/out/${tag0}-landing.png` });
      await p.click('text=Open the case file');
      for (let i = 0; i < 6; i++) {
        await p.waitForSelector('.ans'); 
        if (i === 0) await overlapCheck(p, tag + ' q1');
        if (i === 0 && pers === 'firstBite') await p.screenshot({ path: `qa/out/${tag0}-q1.png` });
        await p.locator('.ans').nth(idx).click(); await p.waitForTimeout(700);
        if (await p.locator('text=Bonus clue').count()) { check(i === 2, `${tag}: follow-up after wrong question`); await overlapCheck(p, tag + ' follow'); await p.locator('.ans').first().click(); await p.waitForTimeout(700); }
      }
      await p.waitForSelector('.stamp', { timeout: 12000 }); check((await p.locator('.cine').count()) === 0, `${tag}: reveal overlay still present`);
      const title = (await p.locator('h1').innerText()).toUpperCase();
      check(title.includes(NAMES[pers]), `${tag}: expected ${NAMES[pers]} got ${title}`);
      await p.waitForTimeout(1200);
      check(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${tag}: horizontal overflow on result`);
      check((await p.locator('.match.primary').count()) === 1 && (await p.locator('.mini').count()) === 2, `${tag}: three-cookie case file`);
      const names = await p.evaluate(() => [...document.querySelectorAll('.match-name, .mini-name')].map(e => e.textContent));
      check(new Set(names).size === 3, `${tag}: trio not distinct ${names}`);
      const ctas = await p.evaluate(() => { const a = document.querySelector('a.cta'), b = document.querySelector('a.cta-2'); return { a: a.textContent, b: b.textContent, ah: a.getBoundingClientRect().height, bh: b.getBoundingClientRect().height, ay: a.getBoundingClientRect().y, by: b.getBoundingClientRect().y, ahref: a.href, bhref: b.href }; });
      check(/Find a Last Crumb store/.test(ctas.a) && /lastcrumb\.com/.test(ctas.ahref), `${tag}: store CTA not primary`);
      check(/goldbelly/.test(ctas.bhref) && ctas.ay < ctas.by && ctas.ah >= ctas.bh, `${tag}: online CTA must be secondary`);
      check(await p.evaluate(() => !document.querySelector('.fog, .lamp, .dust, .flash')), `${tag}: fog layers still present`);
      await overlapCheck(p, tag + ' result'); await targets(p, tag + ' result');
      const img = await p.evaluate(() => { const i = document.querySelector('.cookie'); return i && i.complete && i.naturalWidth; });
      check(img >= 1500, `${tag}: cookie image width ${img}`);
      await p.screenshot({ path: `qa/out/${tag0}-${pers}-result.png`, fullPage: true });
      // share card + copy link (once per viewport)
      if (pers === 'host') {
        await p.click('text=Share my result'); await p.waitForSelector('.modal img');
        const [dl] = await Promise.all([p.waitForEvent('download'), p.click('text=Download card')]);
        check(/which-crumb-host\.png/.test(dl.suggestedFilename()), `${tag}: download name`);
        await p.screenshot({ path: `qa/out/${tag0}-sharecard.png` });
        await p.click('.modal-in >> text=Close');
        await p.click('text=Copy link'); await p.waitForSelector('.toast.show');
        const clip = await p.evaluate(() => navigator.clipboard.readText());
        check(/\?r=host&c=/.test(clip), `${tag}: clipboard url ${clip}`);
        // shared link opens result directly
        await p.goto(clip); await p.waitForSelector('.stamp'); check((await p.locator('h1').innerText()).toUpperCase().includes('THE HOST'), `${tag}: shared link result`);
        // retake
        await p.click('text=Retake quiz'); await p.waitForSelector('text=Open the case file');
      }
      check(errs.filter(e => !/400|favicon/.test(e)).length === 0, `${tag}: console errors ${errs.slice(0, 2)}`);
      await ctx.close();
    }
  }
  // back button + demo reset + no-follow path (mixed answers) at phone size
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  const p = await ctx.newPage(); await p.goto(BASE + '/quiz'); await p.waitForSelector('.cine-skip'); await p.click('.cine-skip'); await p.click('text=Open the case file');
  for (const n of [0, 1, 2]) { await p.locator('.ans').nth(n).click(); await p.waitForTimeout(700); }
  check(!(await p.locator('text=Bonus clue').count()), 'mixed answers should skip follow-up');
  check((await p.locator('text=Clue 4 of 6').count()) === 1, 'reaches Q4 without follow-up');
  await p.click('text=← Back'); check((await p.locator('text=Clue 3 of 6').count()) === 1, 'back goes to Q3');
  await p.reload(); await p.waitForSelector('.ans'); check((await p.locator('text=Clue 3 of 6').count()) === 1, 'progress resumes after reload');
  // demo reset by long press
  const logo = p.locator('.logo-btn'); const bb = await logo.boundingBox();
  await p.mouse.move(bb.x + 20, bb.y + 15); await p.mouse.down(); await p.waitForTimeout(1100); await p.mouse.up();
  await p.waitForSelector('text=Open the case file'); log('demo reset ok');
  // reduced motion
  const rctx = await b.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  const rp = await rctx.newPage(); await rp.goto(BASE + '/quiz'); await rp.waitForSelector('text=Open the case file', { timeout: 6000 }); await rp.click('text=Open the case file');
  for (let i = 0; i < 6; i++) { await rp.waitForSelector('.ans'); await rp.locator('.ans').nth(1).click(); await rp.waitForTimeout(200); if (await rp.locator('text=Bonus clue').count()) await rp.locator('.ans').first().click(); }
  await rp.waitForSelector('.stamp', { timeout: 5000 }); log('reduced-motion path ok');
  // intro: unskipped durations, both <= ~7s (skippable); then homepage works
  for (const [w, h, max] of [[390, 844, 7000], [1440, 900, 7000]]) {
    const c = await b.newContext({ viewport: { width: w, height: h } }); const q = await c.newPage();
    const t0 = Date.now(); await q.goto(BASE + '/quiz'); await q.waitForSelector('.cine.intro'); check(!!(await q.waitForSelector('video.clip.on', { timeout: 3000 }).catch(() => null)), `intro video did not play at ${w}px`);
    await q.waitForSelector('text=Open the case file', { timeout: 8000 }); const dt = Date.now() - t0;
    check(dt <= max + 1200, `intro ${w}px took ${dt}ms`); log(`intro ${w}px ~${dt}ms incl. load`);
    await q.screenshot({ path: `qa/out/${w}-after-intro.png` });
    await q.reload(); await q.waitForTimeout(500); check((await q.locator('.cine.intro').count()) === 1, `intro should play on every fresh load (${w})`);
    await c.close();
  }
  // reveal plays the clip, then lands on the result
  { const c = await b.newContext({ viewport: { width: 390, height: 844 } }); const q = await c.newPage(); await q.goto(BASE + '/quiz');
    await q.waitForSelector('.cine-skip'); await q.click('.cine-skip'); await q.click('text=Open the case file');
    for (let i = 0; i < 6; i++) { await q.waitForSelector('.ans'); await q.locator('.ans').nth(1).click(); await q.waitForTimeout(700); if (await q.locator('text=Bonus clue').count()) { await q.locator('.ans').first().click(); await q.waitForTimeout(500); } }
    check(!!(await q.waitForSelector('.cine.reveal video.clip.on', { timeout: 3000 }).catch(() => null)), 'reveal video did not play');
    const t1 = Date.now(); await q.waitForSelector('.stamp', { timeout: 6000 }); const rt = Date.now() - t1; check(rt <= 3000, `reveal took ${rt}ms`); log(`reveal ~${rt}ms after video start`); await c.close(); }
  // iPhone Low Power Mode style: play() rejects -> portrait gets the canvas IMAGE SEQUENCE (real motion), landscape the still timeline
  { const c = await b.newContext({ viewport: { width: 390, height: 844 } }); const q = await c.newPage();
    await q.addInitScript(() => { HTMLMediaElement.prototype.play = () => Promise.reject(new DOMException('blocked', 'NotAllowedError')); });
    const t0 = Date.now(); await q.goto(BASE + '/quiz?debug=1');
    check(!!(await q.waitForSelector('canvas.seqc.on', { timeout: 5000 }).catch(() => null)), 'autoplay-blocked portrait: image sequence did not start');
    const s1 = await q.evaluate(() => { const c = document.querySelector('canvas.seqc.on'); return c.toDataURL().length; }); await q.waitForTimeout(900);
    const s2 = await q.evaluate(() => { const c = document.querySelector('canvas.seqc.on'); return c ? c.toDataURL().length : 0; });
    check(s1 !== s2, 'sequence canvas is not changing between frames');
    await q.waitForSelector('text=Open the case file', { timeout: 10000 }); const dt = Date.now() - t0;
    check(dt >= 4000, `blocked-portrait intro too short (${dt}ms)`); log(`autoplay-blocked portrait sequence ran ${dt}ms`); await c.close(); }
  { const c = await b.newContext({ viewport: { width: 1280, height: 720 } }); const q = await c.newPage();
    await q.addInitScript(() => { HTMLMediaElement.prototype.play = () => Promise.reject(new DOMException('blocked', 'NotAllowedError')); });
    const t0 = Date.now(); await q.goto(BASE + '/quiz?debug=1'); await q.waitForSelector('.cine.still', { timeout: 4000 });
    await q.waitForSelector('text=Open the case file', { timeout: 9000 }); const dt = Date.now() - t0;
    check(dt >= 2200, `autoplay-blocked landscape too short (${dt}ms)`); log(`autoplay-blocked landscape still ran ${dt}ms`); await c.close(); }
  // sequence frames blocked too -> falls back to the still timeline, never stuck
  { const c = await b.newContext({ viewport: { width: 390, height: 844 } }); const q = await c.newPage();
    await q.addInitScript(() => { HTMLMediaElement.prototype.play = () => Promise.reject(new DOMException('blocked', 'NotAllowedError')); });
    await q.route('**/seq/**', r => r.abort()); await q.goto(BASE + '/quiz?debug=1');
    check(!!(await q.waitForSelector('.cine.still', { timeout: 4000 }).catch(() => null)), 'seq failure did not fall back to still');
    await q.waitForSelector('text=Open the case file', { timeout: 9000 }); log('seq blocked -> still fallback ok'); await c.close(); }
  // reveal in blocked mode: sequence then ink stamp then result
  { const c = await b.newContext({ viewport: { width: 390, height: 844 } }); const q = await c.newPage();
    await q.addInitScript(() => { HTMLMediaElement.prototype.play = () => Promise.reject(new DOMException('blocked', 'NotAllowedError')); });
    await q.goto(BASE + '/quiz'); await q.waitForSelector('.cine-skip'); await q.click('.cine-skip'); await q.click('text=Open the case file');
    for (let i = 0; i < 6; i++) { await q.waitForSelector('.ans'); await q.locator('.ans').nth(1).click(); await q.waitForTimeout(700); if (await q.locator('text=Bonus clue').count()) { await q.locator('.ans').first().click(); await q.waitForTimeout(500); } }
    check(!!(await q.waitForSelector('.cine.reveal canvas.seqc.on', { timeout: 4000 }).catch(() => null)), 'blocked reveal: sequence did not play');
    await q.waitForSelector('svg.ink.card.on', { timeout: 4000 }); await q.waitForSelector('h1', { timeout: 5000 }); log('blocked reveal: seq + ink stamp + result ok'); await c.close(); }
  // intro failure: reference images blocked -> homepage still reachable
  { const c = await b.newContext({ viewport: { width: 390, height: 844 } }); const q = await c.newPage();
    await q.route('**/reference/**', r => r.abort()); await q.route('**/video/**', r => r.abort()); await q.goto(BASE + '/quiz');
    await q.waitForSelector('text=Open the case file', { timeout: 8000 }); log('intro failure fallback ok'); await c.close(); }
  // tap-through skip
  { const c = await b.newContext({ viewport: { width: 390, height: 844 } }); const q = await c.newPage(); await q.goto(BASE + '/quiz');
    await q.waitForSelector('.cine.intro'); await q.mouse.click(200, 400); await q.waitForSelector('text=Open the case file', { timeout: 1500 }); log('tap-through skip ok'); await c.close(); }
  await b.close();
  log(fails.length ? `\n${fails.length} FAILURES` : '\nALL CHECKS PASSED');
  process.exit(fails.length ? 1 : 0);
}
run().catch(e => { console.error(e); process.exit(2); });
