import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)(process.env.PW_PATH);
const W=+process.env.SW,H=+process.env.SH,P=+process.env.SPW;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: W, height: H } });
await p.goto('file://' + process.cwd() + '/' + process.env.SF + '.html'); await p.evaluate(() => document.fonts.ready);
const bad = await p.evaluate(([W,H,P]) => { const out=[], S=24, cr=[P,2*P];
 for (const el of document.querySelectorAll('.page')) { const pr=el.getBoundingClientRect(); const wk=document.createTreeWalker(el,NodeFilter.SHOW_TEXT); let n;
  while((n=wk.nextNode())){ if(!n.textContent.trim()) continue; const r=document.createRange(); r.selectNodeContents(n);
   for(const q of r.getClientRects()){ const x0=q.left-pr.left,x1=q.right-pr.left,y0=q.top-pr.top,y1=q.bottom-pr.top;
    if(x0<S||x1>W-S||y0<S||y1>H-S||cr.some(c=>x1>c-S&&x0<c+S)) out.push([el.id,n.textContent.trim().slice(0,30),Math.round(x0),Math.round(x1),Math.round(y0),Math.round(y1)]); } } }
 return out; }, [W,H,P]);
console.log(bad.length?bad:'all text clear of creases (±0.25in) and trim (0.25in)'); await b.close();
