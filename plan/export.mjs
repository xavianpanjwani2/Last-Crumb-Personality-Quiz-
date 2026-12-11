import { createRequire } from 'node:module';
import path from 'node:path'; import { fileURLToPath } from 'node:url';
const require = createRequire((process.env.NODE_PATH||'/opt/node22/lib/node_modules').split(':')[0]+'/_.js');
const { chromium } = require('playwright');
const here = path.dirname(fileURLToPath(import.meta.url));
const url = 'file://'+here+'/index.html';
const b = await chromium.launch();
for (const [v,name] of [['investment','1-investment-strategy'],['measurement','2-measurement-strategy']]) {
  const ctx = await b.newContext({ viewport:{width:1920,height:1080}, deviceScaleFactor:2 });
  const p = await ctx.newPage(); await p.goto(url+'#'+v+'&present');
  await p.evaluate(()=>document.fonts.ready); await p.waitForTimeout(800);
  await p.screenshot({ path: here+'/exports/'+name+'.png' });
  await ctx.close();
  const c2 = await b.newContext({ viewport:{width:1920,height:1080} });
  const q = await c2.newPage(); await q.goto(url+'#'+v+'&present');
  await q.evaluate(()=>document.fonts.ready); await q.waitForTimeout(800);
  await q.pdf({ path: here+'/exports/'+name+'.pdf', width:'1920px', height:'1080px', printBackground:true, pageRanges:'1' });
  if (v==='investment') {   // hover + tap interaction checks, light mode (not present)
    const c3 = await b.newContext({ viewport:{width:1440,height:900} }); const r = await c3.newPage();
    await r.goto(url); await r.waitForTimeout(600);
    await r.hover('.card[data-b="2"]'); await r.waitForTimeout(500);
    const o = await r.evaluate(()=>({b:getComputedStyle(document.querySelector('.card[data-b="2"] .swap .b')).opacity, a:getComputedStyle(document.querySelector('.card[data-b="2"] .swap .a')).opacity, hot:document.querySelector('.seg.hot')?.dataset.b}));
    console.log('hover reveal', JSON.stringify(o));
    await r.screenshot({path:'/tmp/hover.png'});
    await r.click('.tab[data-view=measurement]'); await r.waitForTimeout(500);
    await r.click('.stg[data-s="4"]'); await r.waitForTimeout(400);
    console.log('tap sel', await r.evaluate(()=>document.querySelector('.stg.sel')?.dataset.s));
    await r.click('#presentBtn'); await r.waitForTimeout(400);
    console.log('present controls hidden', await r.evaluate(()=>getComputedStyle(document.querySelector('.controls')).display));
    await r.keyboard.press('Escape'); await r.waitForTimeout(300);
    console.log('esc exits', await r.evaluate(()=>!document.body.classList.contains('present')));
    await c3.close();
  }
  await c2.close();
}
await b.close();
