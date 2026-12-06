import { createRequire } from 'node:module';
import path from 'node:path'; import { fileURLToPath } from 'node:url'; import fs from 'node:fs';
const require = createRequire((process.env.NODE_PATH||'/opt/node22/lib/node_modules').split(':')[0]+'/_.js');
const { chromium } = require('playwright');
const here = path.dirname(fileURLToPath(import.meta.url));
const url = 'file://'+here+'/index.html';
const b = await chromium.launch();
let fail=0; const log=(ok,msg)=>{ if(!ok) fail++; console.log((ok?'PASS ':'FAIL ')+msg); };
const lum=c=>{const a=c.map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*a[0]+.7152*a[1]+.0722*a[2]};
const cr=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const sizes=[['desktop',1440,900,1],['desktop-z125',1440,900,1.25],['desktop-z150',1440,900,1.5],['wide',1920,1080,1],['tablet',1024,768,1],['mobile',390,844,1]];
for(const view of ['investment','measurement']) for(const [name,w,h,z] of sizes){
  const ctx=await b.newContext({viewport:{width:Math.round(w/z),height:Math.round(h/z)}});   // browser zoom == smaller CSS viewport
  const p=await ctx.newPage(); await p.goto(url+'#'+view); await p.evaluate(()=>document.fonts.ready); await p.waitForTimeout(600);
  const r=await p.evaluate(()=>{
    const board=document.querySelector('.board.on'); const out={issues:[]};
    out.hscroll=document.documentElement.scrollWidth>document.documentElement.clientWidth;
    const br=board.getBoundingClientRect(); out.bh=br.height; out.bw=br.width;
    const leaves=[...board.querySelectorAll('*')].filter(e=>[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()));
    let min=99; const rects=[];
    for(const e of leaves){
      const cs=getComputedStyle(e); const fs=parseFloat(cs.fontSize);
      if(e.closest('.swap .b')) continue;  // hover-only layer
      if(fs<min) min=fs;
      if(cs.letterSpacing!=='normal' && parseFloat(cs.letterSpacing)!==0 && !e.matches('h1')) out.issues.push('letterspacing '+e.textContent.slice(0,20)+' '+cs.letterSpacing);
      if(cs.textTransform!=='none') out.issues.push('transform '+e.textContent.slice(0,20));
      if(cs.textAlign==='justify') out.issues.push('justify');
      if(e.scrollWidth>e.clientWidth+1 && cs.overflow!=='visible' ) out.issues.push('clipped '+e.textContent.slice(0,20));
      const rr=document.createRange(); rr.selectNodeContents(e); const q=rr.getBoundingClientRect();
      if(q.right>br.right+1||q.left<br.left-1) out.issues.push('outside board '+e.textContent.slice(0,20));
      rects.push([e,q]);
    }
    for(let i=0;i<rects.length;i++)for(let j=i+1;j<rects.length;j++){
      const [a,A]=rects[i],[c,B]=rects[j]; if(a.contains(c)||c.contains(a))continue;
      const ox=Math.min(A.right,B.right)-Math.max(A.left,B.left), oy=Math.min(A.bottom,B.bottom)-Math.max(A.top,B.top);
      if(ox>2&&oy>2) out.issues.push('overlap '+a.textContent.slice(0,18)+' / '+c.textContent.slice(0,18));
    }
    // cards clipped?
    for(const c of board.querySelectorAll('.card,.stg')){ if(c.scrollHeight>c.clientHeight+1) out.issues.push('card overflow'); }
    out.min=min; return out; });
  const okh=!r.hscroll; log(okh,`${view} ${name}: no horizontal scroll`);
  log(r.min>=13.9,`${view} ${name}: min text ${r.min.toFixed(1)}px`);
  log(r.issues.length===0,`${view} ${name}: layout issues ${JSON.stringify(r.issues.slice(0,4))}`);
  if(name==='wide'||name==='desktop') console.log(`   board ${r.bw.toFixed(0)}x${r.bh.toFixed(0)} ratio ${(r.bw/r.bh).toFixed(3)}`);
  await ctx.close();
}
// contrast of the main text/background pairs
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
for(const [n,f,bg,min] of [['cream on black','#F5F1EA','#0A0A0A',7],['dim on black','#B8B2A8','#0A0A0A',7],['gold on black','#C8A15B','#0A0A0A',4.5],['dim on card','#B8B2A8','#141210',4.5],['gold on card','#C8A15B','#141210',4.5],['black on cream','#0A0A0A','#F5F1EA',7],['dark gold on cream','#6B5326','#F5F1EA',4.5],['cream on red','#F5F1EA','#DA2F20',3],['black on gold','#0A0A0A','#C8A15B',4.5],['cream on dim gold','#F5F1EA','#8A7040',3]]){
  const c=cr(hex(f),hex(bg)); log(c>=min,`contrast ${n}: ${c.toFixed(2)}:1 (need ${min})`);
}
await b.close(); console.log(fail?`\n${fail} FAIL`:'\nALL PASS'); process.exit(fail?1:0);
