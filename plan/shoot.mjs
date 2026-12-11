import { createRequire } from 'node:module';
import path from 'node:path'; import { fileURLToPath } from 'node:url';
const require = createRequire((process.env.NODE_PATH||'/opt/node22/lib/node_modules').split(':')[0]+'/_.js');
const { chromium } = require('playwright');
const here = path.dirname(fileURLToPath(import.meta.url));
const url = 'file://'+here+'/index.html';
const [,, view='investment', w='1600', h='900', out='/tmp/s.png', zoom='1'] = process.argv;
const b = await chromium.launch();
const ctx = await b.newContext({ viewport:{width:+w,height:+h}, deviceScaleFactor:1 });
const p = await ctx.newPage();
await p.goto(url+'#'+view+(process.env.PRESENT?'&present':''));
await p.evaluate(()=>document.fonts.ready); await p.waitForTimeout(700);
if(+zoom!==1){ await p.evaluate(z=>document.documentElement.style.zoom=z, zoom); await p.waitForTimeout(300); }
const m = await p.evaluate(()=>{const b=document.querySelector('.board.on');const r=b.getBoundingClientRect();return {w:r.width,h:r.height,sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth}});
console.log(JSON.stringify(m));
await p.screenshot({path:out, fullPage:true});
await b.close();
