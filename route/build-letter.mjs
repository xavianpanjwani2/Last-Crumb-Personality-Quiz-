// THE XX ROUTE — LETTER tri-fold (Z-fold). Open sheet 11 x 8.5 in landscape = 792 x 612 pt = 1056 x 816 CSS px.
// Three equal panels 3 2/3 in (352 px). Creases at x = 352 / 704 px (264 / 528 pt).
// Page 1 = reverse spread (C-reverse FRONT COVER | B-reverse | A-reverse); Page 2 = map spread (A | B | C).
// Run: PW_PATH=$(npm root -g)/playwright node build-letter.mjs
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)(process.env.PW_PATH || 'playwright');

const ROOT = path.dirname(new URL(import.meta.url).pathname);
const A = path.join(ROOT, 'assets');
const OUT = path.join(ROOT, 'out');
fs.mkdirSync(OUT, { recursive: true });

const W = 1056, H = 816, PW = 352, S = 24;
const C = { ground: '#0A0A0A', cream: '#F5F1EA', gold: '#C8A15B', edge: '#6B5835', red: '#d83927', sage: '#7E9A74' };
const xx = JSON.parse(fs.readFileSync(`${A}/xx.json`, 'utf8'));
const fitSvg = (f) => fs.readFileSync(`${A}/${f}`, 'utf8').replace(/<svg[^>]*>/, m => m.replace('<svg', '<svg width="100%" height="100%"'));
const qr = fitSvg('qr.svg'), qr2 = fitSvg('qr-passport.svg');
const XR = xx.w / xx.h;
const XX = (w) => `<svg width="${w}" height="${(w / XR).toFixed(1)}" viewBox="${xx.vb}"><path fill="${C.red}" fill-rule="evenodd" d="${xx.d}"/></svg>`;

const css = `
@font-face{font-family:'NM';src:url('assets/NeueMontreal-Medium.otf');}
@font-face{font-family:'Lora';src:url('assets/Lora-Regular.ttf');font-style:normal}
@font-face{font-family:'Lora';src:url('assets/Lora-Italic.ttf');font-style:italic}
@font-face{font-family:'Plex';src:url('assets/IBMPlexMono-Bold.ttf');font-weight:700}
@page{size:11in 8.5in;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
html,body{background:${C.ground}}
body{width:${W}px;font-family:'NM','Helvetica Neue',Arial,sans-serif;color:${C.cream}}
.page{position:relative;width:${W}px;height:${H}px;overflow:hidden;background:${C.ground};page-break-after:always;break-after:page}
.page:last-child{page-break-after:auto;break-after:auto}
.grain{position:absolute;inset:0;background:url('assets/grain.png') 0 0/384px 384px;opacity:.07;z-index:5;pointer-events:none}
.abs{position:absolute}
.num{font-family:'Plex',monospace;font-size:12.5px;letter-spacing:.22em;color:${C.red};font-weight:700}
.ttl{font-weight:700;font-size:18px;line-height:1.06;letter-spacing:-.01em;color:${C.cream}}
.dsc{font-family:'Lora',Georgia,serif;font-style:italic;font-size:13.5px;line-height:1.36;color:${C.cream}}
.tag{font-family:'Plex',monospace;font-weight:700;font-size:10.5px;letter-spacing:.26em;color:${C.gold};text-transform:uppercase;white-space:nowrap}
.rl{display:flex;align-items:center;gap:12px}.rl::after{content:'';flex:1;height:1px;background:${C.gold};opacity:.75}
.pill{display:inline-block;white-space:nowrap;background:${C.red};color:#fff;border-radius:999px;padding:7px 14px;font-family:'Plex',monospace;font-weight:700;font-size:10px;letter-spacing:.2em;text-transform:uppercase}
svg{display:block}
.proof{position:absolute;inset:0;pointer-events:none;z-index:50;font-family:Arial,sans-serif}
`;

const stopText = (x, y, w, n, t, d, o = {}) => `
 <div class="abs" style="left:${x}px;top:${y}px;width:${w}px;text-align:${o.align || 'left'}">
  <div class="num">${n}</div>
  <div class="ttl" style="margin:4px 0 5px">${t}</div>
  <div class="dsc">${d}</div>
 </div>`;
const node = (cx, cy, r, xw) => `
 <circle cx="${cx}" cy="${cy}" r="${r}" fill="#141210" stroke="${C.cream}" stroke-width="2.5"/>
 <svg x="${cx - xw / 2}" y="${cy - xw / XR / 2}" width="${xw}" height="${xw / XR}" viewBox="${xx.vb}"><path fill="${C.red}" fill-rule="evenodd" d="${xx.d}"/></svg>`;
const arrow = (x, y, rot) => `<path transform="translate(${x} ${y}) rotate(${rot})" d="M-7,-7 L7,0 L-7,7 Z" fill="${C.ground}" stroke="${C.cream}" stroke-width="2.4" stroke-linejoin="round"/>`;

// ---------------- PAGE 1: reverse spread ----------------
const LAND_H = PW * 950 / 1700;
const cover = `
<div class="abs" style="left:46px;top:46px;width:260px"><img src="assets/logo-wordmark-transparent.png" style="width:260px;display:block"></div>
<div class="abs" style="left:176px;top:228px;transform:translate(-50%,-50%) rotate(-30deg);white-space:nowrap;line-height:1">
  <div style="display:flex;align-items:flex-end;gap:11px;margin-bottom:4px">
    <div style="font-size:33px;font-weight:700;font-style:italic;letter-spacing:.06em">THE</div>${XX(72)}
  </div>
  <div style="font-size:73px;font-weight:700;font-style:italic;letter-spacing:-.01em">ROUTE</div>
</div>
<img class="abs" src="assets/cover-landmark.png" style="left:0;top:${H - 40 - 20 - LAND_H}px;width:${PW}px;height:${LAND_H.toFixed(1)}px">
<svg class="abs" style="left:0;top:0" width="${PW}" height="${H}" viewBox="0 0 ${PW} ${H}" fill="none" stroke-linecap="round">
  <g transform="translate(34 20) rotate(-30 28 440)">
   <line x1="28" y1="410" x2="270" y2="410" stroke="${C.cream}" stroke-width="8"/>
   <line x1="28" y1="432" x2="235" y2="432" stroke="${C.gold}" stroke-width="8"/>
   <line x1="28" y1="454" x2="285" y2="454" stroke="${C.red}" stroke-width="8"/>
   <line x1="28" y1="476" x2="205" y2="476" stroke="${C.sage}" stroke-width="8"/>
   <line x1="28" y1="496" x2="250" y2="496" stroke="${C.cream}" stroke-width="3"/>
  </g>
</svg>
<div class="abs" style="left:0;width:${PW}px;top:${H - 44}px;text-align:center;font-family:Lora,serif;font-style:italic;font-size:12px">From Williamsburg to Manhattan. Follow the Xx.</div>`;

const panoH = (2 * PW) * 2880 / 4882;
const reveal = `
<img class="abs" src="assets/pano-up.png" style="left:${PW}px;top:${(H - panoH).toFixed(1)}px;width:${2 * PW}px;height:${panoH.toFixed(1)}px">
<div class="abs" style="left:${PW + 28}px;top:72px;width:${PW - 56}px">
  <div class="tag rl" style="margin-bottom:16px">A route to the first bite</div>
  <div style="font-size:29px;font-weight:700;line-height:1.1;letter-spacing:-.015em">From limited online drops to Williamsburg and a new chapter in Manhattan.</div>
</div>`;

// ---------------- PAGE 2: map spread ----------------
const RY = 300; // main route height at the bridge
const routeD = `M52,140 V400 C52,475 86,510 150,510 H570 C592,510 610,495 610,460 V${RY + 60} C610,${RY + 12} 632,${RY} 672,${RY} H814`;
let grid = ''; for (let x = 0; x <= W; x += 36) grid += `M${x},0V${H}`; for (let y = 0; y <= H; y += 36) grid += `M0,${y}H${W}`;
const mapSvg = `
<svg class="abs" style="left:0;top:0" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none" stroke-linecap="round" stroke-linejoin="round">
 <path d="${grid}" stroke="${C.cream}" stroke-opacity=".035" stroke-width="1"/>
 <path d="M650,0 C634,110 672,200 650,320 C634,430 666,560 644,660 C632,730 654,770 648,816 L722,816 C730,770 708,730 720,660 C740,560 702,430 722,320 C742,200 708,110 722,0 Z" fill="#050505" stroke="${C.edge}" stroke-width="2"/>
 <path d="M622,${RY} H772" stroke="${C.gold}" stroke-width="9"/>
 <rect x="656" y="${RY - 36}" width="9" height="72" fill="none" stroke="${C.gold}" stroke-width="2.4"/><rect x="708" y="${RY - 36}" width="9" height="72" fill="none" stroke="${C.gold}" stroke-width="2.4"/>
 <path d="M618,${RY - 2} Q644,${RY - 54} 661,${RY - 36} Q687,${RY - 2} 713,${RY - 36} Q730,${RY - 54} 776,${RY - 2}" stroke="${C.gold}" stroke-width="2.2"/>
 <path d="${routeD}" stroke="${C.ground}" stroke-width="13"/>
 <path d="${routeD}" stroke="${C.cream}" stroke-width="7"/>
 <path d="M622,${RY} H772" stroke="${C.gold}" stroke-width="7"/>
 ${arrow(330, 510, 0)}${arrow(610, 395, -90)}${arrow(808, RY, 0)}
 <g stroke="${C.cream}" stroke-width="5" stroke-dasharray="0 12" fill="none">
  <path d="M870,372 C870,420 770,430 770,470"/>
  <path d="M770,530 V608"/>
  <path d="M770,672 C770,800 1032,800 1030,640 V340 Q1030,${RY} 946,${RY}"/>
 </g>
 ${arrow(770, 438, 90)}${arrow(770, 570, 90)}${arrow(1030, 520, -90)}
 <g stroke="${C.gold}" stroke-width="2.4">${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6 + Math.PI / 12; return `<line x1="${(880 + 80 * Math.cos(a)).toFixed(1)}" y1="${(RY + 80 * Math.sin(a)).toFixed(1)}" x2="${(880 + 96 * Math.cos(a)).toFixed(1)}" y2="${(RY + 96 * Math.sin(a)).toFixed(1)}"/>`; }).join('')}</g>
 <circle cx="880" cy="${RY}" r="68" fill="#141210" stroke="${C.gold}" stroke-width="3"/>
 <circle cx="880" cy="${RY}" r="59" fill="none" stroke="${C.gold}" stroke-opacity=".55" stroke-width="1.2" stroke-dasharray="2 4"/>
 <svg x="${880 - 46}" y="${RY - 92 / XR / 2}" width="92" height="${92 / XR}" viewBox="${xx.vb}"><path fill="${C.red}" fill-rule="evenodd" d="${xx.d}"/></svg>
 ${node(52, 140, 27, 34)}${node(52, 320, 27, 34)}${node(430, 510, 27, 34)}${node(610, 430, 27, 34)}${node(770, 500, 29, 36)}${node(770, 640, 29, 36)}
</svg>`;

const legend = `
<div class="abs" style="left:376px;top:652px;width:260px">
 <div class="tag rl" style="margin-bottom:10px">How to read this map</div>
 <div style="display:flex;align-items:center;gap:14px;height:27px">${XX(32)}<span class="ttl" style="font-size:14px">Stop</span></div>
 <div style="display:flex;align-items:center;gap:14px;height:27px"><svg width="32" height="8"><line x1="2" y1="4" x2="30" y2="4" stroke="${C.cream}" stroke-width="5.5" stroke-linecap="round"/></svg><span class="ttl" style="font-size:14px">The route</span></div>
 <div style="display:flex;align-items:center;gap:14px;height:27px"><svg width="32" height="8"><line x1="3" y1="4" x2="30" y2="4" stroke="${C.cream}" stroke-width="4" stroke-linecap="round" stroke-dasharray="0 8"/></svg><span class="ttl" style="font-size:14px">Return or share</span></div>
</div>`;

const qrBlock = (withQr) => {
  const col = (x, svg, lock, pill) => `
<div class="abs" style="left:${x}px;top:556px;width:152px;text-align:center">
 <div style="width:120px;height:120px;margin:0 auto">${withQr ? svg : ''}</div>
 <div style="margin-top:12px;display:flex;align-items:center;justify-content:center;gap:6px;font-weight:700;font-style:italic;font-size:15px;letter-spacing:-.01em;white-space:nowrap">${lock}</div>
 <div class="pill" style="margin-top:10px">${pill}</div>
</div>`;
  return col(24, qr, `THE ${XX(26)} FACTOR`, 'Take the quiz') + col(176, qr2, 'DESSERT PASSPORT', 'Admin dashboard');
};

const page2 = (proof, withQr = true) => `<div class="page" id="p2"><div class="grain"></div>${mapSvg}
 <div class="abs tag rl" style="left:34px;top:36px;width:284px">Williamsburg</div>
 <div class="abs dsc" style="left:34px;top:62px;font-size:14.5px;width:290px">Start at 01 and follow the cream line.</div>
 ${stopText(96, 108, 224, '01', 'The Xx Files', 'Follow the clues behind Last Crumb’s unexpected flavors and three-day craft.')}
 ${stopText(96, 284, 224, '02', 'Xx Marks the Spot', 'Spot the Xx on your commute. Follow it to Last Crumb.')}
 <img class="abs" src="assets/icon-bridge.png" style="left:150px;top:372px;width:150px">
 ${stopText(376, 548, 216, '03', 'The Xx Factor', 'Take the quiz. Find the creation that matches your cravings.')}
 ${stopText(380, 392, 196, '04', 'The EXxclusive', 'Get a first taste at an immersive soirée or sampling pop-up.', { align: 'right' })}
 <div class="abs tag" style="left:376px;top:92px;width:216px;text-align:right;font-size:9.5px">East River</div>
 <div class="abs tag rl" style="left:728px;top:36px;width:304px">Manhattan</div>
 <div class="abs" style="left:728px;top:62px;width:304px">
  <div class="num">05</div>
  <div class="ttl" style="font-size:30px;font-style:italic;margin:5px 0 7px;letter-spacing:-.02em">The First Bite</div>
  <div class="dsc" style="font-size:15px">Take a detour. Find out what makes it worth the trip.</div>
 </div>
 ${stopText(814, 470, 200, '06', 'The Xx Archives', 'Collect Evidence Cards and come back for exclusive drops.')}
 ${stopText(814, 598, 200, '07', 'Accomplices in EXxcess', 'Bring someone in on it. A successful referral unlocks a secret indulgence.')}
 ${legend}${qrBlock(withQr)}
 <div class="abs tag" style="left:30px;top:776px;font-size:9px;letter-spacing:.2em;opacity:.9">A Last Crumb campaign map</div>
 ${proof ? proofLayer(2) : ''}</div>`;

const page1 = (proof) => `<div class="page" id="p1"><div class="grain"></div>${reveal}${cover}${proof ? proofLayer(1) : ''}</div>`;

function proofLayer(p) {
  const labels = p === 1 ? ['C — REVERSE (FRONT COVER)', 'B — REVERSE', 'A — REVERSE'] : ['A (map face, left)', 'B (map face, center)', 'C (map face, right)'];
  return `<svg class="proof" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none">
  <g stroke="#ff2bd6" stroke-width="1.6" stroke-dasharray="10 6"><line x1="${PW}" y1="0" x2="${PW}" y2="${H}"/><line x1="${2 * PW}" y1="0" x2="${2 * PW}" y2="${H}"/></g>
  <g stroke="#00e5ff" stroke-width="1" stroke-dasharray="5 5"><rect x="${S}" y="${S}" width="${W - 2 * S}" height="${H - 2 * S}"/>
   ${[PW, 2 * PW].map(x => `<line x1="${x - S}" y1="0" x2="${x - S}" y2="${H}"/><line x1="${x + S}" y1="0" x2="${x + S}" y2="${H}"/>`).join('')}</g>
  ${[0, 1, 2].map(i => `<text x="${i * PW + PW / 2}" y="16" text-anchor="middle" font-size="11" font-weight="700" fill="#ff2bd6">${labels[i]}</text>`).join('')}
  <text x="${W / 2}" y="${H - 5}" text-anchor="middle" font-size="10" fill="#ff2bd6">PROOF ONLY — PAGE ${p} — magenta = crease (Z-fold, 3 2/3 in panels) · cyan = 0.25 in safe zone — do not print this file</text>
  </svg>`;
}

const html = (b) => `<!doctype html><html><head><meta charset="utf-8"><title>The Xx Route — Letter</title><style>${css}</style></head><body>${b}</body></html>`;
const variants = {
  'xx-route-letter-print': html(page1(false) + page2(false, true)),
  'xx-route-letter-print-NO-QR': html(page1(false) + page2(false, false)),
  'xx-route-letter-proof': html(page1(true) + page2(true, true)),
};
for (const [n, h] of Object.entries(variants)) fs.writeFileSync(`${ROOT}/${n}.html`, h);
const browser = await chromium.launch();
for (const n of Object.keys(variants)) {
  const pg = await browser.newPage({ viewport: { width: W, height: H } });
  await pg.goto(`file://${ROOT}/${n}.html`);
  await pg.evaluate(() => document.fonts.ready);
  await pg.waitForTimeout(500);
  await pg.pdf({ path: `${OUT}/${n}.pdf`, width: '11in', height: '8.5in', printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 }, preferCSSPageSize: true });
  if (n === 'xx-route-letter-print' || n === 'xx-route-letter-proof') for (const [i, id] of ['p1', 'p2'].entries()) await (await pg.$(`#${id}`)).screenshot({ path: `${OUT}/${n}-page${i + 1}.png` });
  await pg.close();
}
await browser.close();
console.log('built', Object.keys(variants).join(', '));
