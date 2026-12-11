// node build.mjs  → writes map/out/*.html, *.png, *.pdf
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { SHEET, COLORS as C } from './src/data.mjs';
import { insideSvg, outsideSvg, coverSvg, guides, setSmiley } from './src/art.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(here, 'out');
fs.mkdirSync(out, { recursive: true });
const require = createRequire((process.env.NODE_PATH || '/opt/node22/lib/node_modules').split(':')[0] + '/_.js');
const { chromium } = require('playwright');

// inline the supplied smiley mark as vector paths
const sm = fs.readFileSync(path.join(here, 'assets/smiley-mark.svg'), 'utf8');
setSmiley([...sm.matchAll(/<path[^>]*>/g)].map((m) => m[0].replace(/class="cls-1"/, '')).join(''));

const { W, panelH: H, bleed: B } = SHEET;
const spreadIn = { w: (W + 2 * B) / 100, h: (H + 2 * B) / 100 };   // 25.75 x 8.75 in
const coverIn = { w: (SHEET.panelW + 2 * B) / 100, h: spreadIn.h };

const fontCss = `
@font-face{font-family:'Neue Montreal';src:url('../assets/NeueMontreal-Medium.otf');font-weight:500 900}
@font-face{font-family:'Schotis';src:url('../assets/Schotis-Regular.otf')}`;

const page = (body, { bg = '#000', extra = '' } = {}) =>
  `<!doctype html><html><head><meta charset="utf-8"><style>${fontCss}
html,body{margin:0;padding:0;background:${bg}}
svg{display:block}${extra}</style></head><body>${body}</body></html>`;

const sized = (svg, w, h) => svg.replace('<svg ', `<svg width="${w}in" height="${h}in" `);

const files = {
  'inside.html': page(sized(insideSvg(), spreadIn.w, spreadIn.h)),
  'outside.html': page(sized(outsideSvg(), spreadIn.w, spreadIn.h)),
  'inside-guides.html': page(sized(insideSvg(guides('inside')), spreadIn.w, spreadIn.h)),
  'outside-guides.html': page(sized(outsideSvg(guides('outside')), spreadIn.w, spreadIn.h)),
  'cover.html': page(sized(coverSvg(), coverIn.w, coverIn.h)),
  'print-inside.html': page(sized(insideSvg(), spreadIn.w, spreadIn.h), { extra: '@page{size:25.75in 8.75in;margin:0}' }),
  'print-outside.html': page(sized(outsideSvg(), spreadIn.w, spreadIn.h), { extra: '@page{size:25.75in 8.75in;margin:0}' }),
};

// folded mockup: a pocket-map stack on a soft surface
const mock = `<div class="stage"><div class="stack">
  <div class="edge e3"></div><div class="edge e2"></div><div class="edge e1"></div>
  <div class="face">${sized(coverSvg(), 4.5, 8.75)}</div></div>
  <p class="cap">Folded: 4.25 × 8.5 in · six-panel accordion</p></div>`;
files['cover-mockup.html'] = page(mock, {
  bg: '#1d1b19',
  extra: `.stage{width:900px;height:1180px;display:grid;place-items:center;align-content:center;background:radial-gradient(ellipse at 50% 38%,#34302b 0%,#1d1b19 62%,#141312 100%)}
.stack{position:relative;width:408px;height:800px;transform:rotate(-3deg)}
.face{position:absolute;inset:0;border-radius:3px;overflow:hidden;box-shadow:0 30px 60px rgba(0,0,0,.55),0 8px 18px rgba(0,0,0,.5);background:#0a0a0a}
.face svg{width:100%;height:100%;margin:-1px}
.edge{position:absolute;inset:0;border-radius:3px;background:#e9e1d1}
.e1{transform:translate(5px,3px)}.e2{transform:translate(9px,6px);background:#d8cfbd}.e3{transform:translate(13px,9px);background:#c6bda9}
.cap{margin:40px 0 0;font:500 14px 'Neue Montreal',sans-serif;letter-spacing:.18em;text-transform:uppercase;color:#9a9185}`,
});

files['fold-test.html'] = page(
  `<div class="pg"><p class="t">OUTSIDE · print at 50% · cut on outer line, valley/mountain fold on red dashes</p>${sized(outsideSvg(guides('outside')), spreadIn.w, spreadIn.h)}</div>` +
  `<div class="pg"><p class="t">INSIDE · print at 50% · same sheet, other side</p>${sized(insideSvg(guides('inside')), spreadIn.w, spreadIn.h)}</div>`,
  { bg: '#fff', extra: '.pg{page-break-after:always;padding:0.4in}.pg svg{transform:scale(.5);transform-origin:0 0;margin-bottom:-4.3in}.t{font:12px sans-serif;margin:0 0 8px}@page{size:17in 11in;margin:0}' });

for (const [name, html] of Object.entries(files)) fs.writeFileSync(path.join(out, name), html);

const browser = await chromium.launch();
const shot = async (html, png, w, h, dsf) => {
  const ctx = await browser.newContext({ viewport: { width: Math.round(w), height: Math.round(h) }, deviceScaleFactor: dsf });
  const p = await ctx.newPage();
  await p.goto('file://' + path.join(out, html));
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(400);
  await p.screenshot({ path: path.join(out, png), fullPage: false });
  await ctx.close();
};
const sp = [spreadIn.w * 96, spreadIn.h * 96];
await shot('inside.html', 'inside-open-map.png', ...sp, 1.6);
await shot('outside.html', 'outside-spread.png', ...sp, 1.6);
await shot('inside-guides.html', 'inside-fold-guides.png', ...sp, 1.6);
await shot('outside-guides.html', 'outside-fold-guides.png', ...sp, 1.6);
await shot('cover.html', 'cover-reference.png', coverIn.w * 96, coverIn.h * 96, 3.125);
await shot('cover-mockup.html', 'cover-folded-mockup.png', 900, 1180, 1.5);

for (const n of ['inside', 'outside']) {
  const ctx = await browser.newContext();
  const p = await ctx.newPage();
  await p.goto('file://' + path.join(out, `print-${n}.html`));
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(400);
  await p.pdf({ path: path.join(out, `print-${n}.pdf`), width: `${spreadIn.w}in`, height: `${spreadIn.h}in`, printBackground: true, pageRanges: '1' });
  await ctx.close();
}
{
  const ctx = await browser.newContext(); const p = await ctx.newPage();
  await p.goto('file://' + path.join(out, 'fold-test.html'));
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400);
  await p.pdf({ path: path.join(out, 'fold-test-50pct.pdf'), width: '17in', height: '11in', printBackground: true });
  await ctx.close();
}
await browser.close();
console.log('FINISHED');
