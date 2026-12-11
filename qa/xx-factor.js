// Xx Factor (4-clue) journey QA. Usage: npx next start -p 3111 & node qa/xx-factor.js <screenshot-dir>
const { chromium } = require('playwright');
const S = process.argv[2];
(async () => {
  const b = await chromium.launch();
  for (const [name, vp] of [['phone', {width:390,height:844}], ['desk', {width:967,height:768}]]) {
    const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: 1 });
    const pg = await ctx.newPage();
    const errs = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.goto('http://localhost:3111/quiz');
    // skip intro if present
    await pg.waitForTimeout(800);
    const skip = pg.getByRole('button', { name: /skip/i }); if (await skip.count()) await skip.first().click().catch(()=>{});
    await pg.getByRole('button', { name: /Open the case file/ }).waitFor({ timeout: 15000 });
    await pg.screenshot({ path: `${S}/${name}-1-entry.png` });
    console.log(name, 'title', await pg.locator('h1').innerText(), '| text has Xx typed?', (await pg.locator('main').innerText()).includes('XX'));
    await pg.getByRole('button', { name: /Open the case file/ }).click();
    // Q1 pick B, Q2 pick A, then Back, verify restored
    const ans = async (i) => { await pg.locator('.ans').nth(i).click(); await pg.waitForTimeout(500); };
    await ans(1); await ans(0);
    console.log(name, 'progress', await pg.locator('.mono.gold').first().innerText());
    await pg.getByRole('button', { name: /Back/ }).click(); await pg.waitForTimeout(300);
    console.log(name, 'after back, selected:', await pg.locator('.ans[aria-pressed=true]').innerText());
    await ans(0); // change Q2 to a different answer
    await ans(1); // Q3
    await pg.screenshot({ path: `${S}/${name}-2-q4.png` });
    console.log(name, 'q4 text', await pg.locator('h1').innerText(), 'removed prompts present?', /dessert shop|premium dessert|first bite\?/i.test(await pg.locator('main').innerText()));
    await ans(1);
    await pg.locator('.casefile').waitFor({ timeout: 25000 });
    await pg.waitForTimeout(1200);
    await pg.screenshot({ path: `${S}/${name}-3-result.png` });
    const cta = await pg.getByRole('link', { name: /Find a Last Crumb store/ }).boundingBox();
    console.log(name, 'store CTA y', Math.round(cta.y), 'bottom', Math.round(cta.y+cta.height), 'vp h', vp.height);
    const url0 = pg.url();
    const next = pg.getByRole('button', { name: 'Next EXxquisite' }), prev = pg.getByRole('button', { name: 'Previous EXxquisite' });
    console.log(name, 'prev disabled at start', await prev.isDisabled());
    await next.click(); await pg.waitForTimeout(120); await pg.screenshot({ path: `${S}/${name}-4-tear-mid.png` });
    await pg.waitForTimeout(500);
    console.log(name, 'role', await pg.locator('.role').innerText());
    await next.click(); await next.click({ force: true }).catch(()=>{}); await pg.waitForTimeout(500);
    console.log(name, 'next disabled at end', await next.isDisabled(), '| role', await pg.locator('.role').innerText(), '| url unchanged', pg.url() === url0);
    await prev.click(); await prev.click(); await pg.waitForTimeout(500);
    console.log(name, 'back at', await pg.locator('.role').innerText(), '| tear nodes left', await pg.locator('.tear-out').count());
    await pg.getByRole('button', { name: 'Share', exact: true }).click(); await pg.waitForSelector('.modal img');
    await pg.waitForTimeout(500); if (name==='phone') await pg.locator('.modal img').screenshot({ path: `${S}/sharecard.png` });
    console.log(name, 'errors', errs);
    await ctx.close();
  }
  // reduced motion + legacy link
  const ctx = await b.newContext({ viewport: {width:390,height:844}, reducedMotion: 'reduce' });
  const pg = await ctx.newPage();
  await pg.goto('http://localhost:3111/quiz?r=host&c=lemon'); await pg.locator('.casefile').waitFor();
  console.log('legacy link:', await pg.locator('h1').innerText(), '|', await pg.locator('.match-name').innerText());
  await pg.getByRole('button', { name: 'Next EXxquisite' }).click(); await pg.waitForTimeout(250);
  console.log('reduced-motion tear nodes after 250ms', await pg.locator('.tear-out').count(), 'url', pg.url());
  await b.close();
})();
