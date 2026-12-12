function require_path(){ return process.env.PW_PATH || 'playwright'; }
// THE XX ROUTE — 17x11 in Z-fold souvenir. Two duplex pages, 1632x1056 CSS px = 1224x792 pt.
// Page 1 = reverse spread (left->right: C-reverse FRONT COVER | B-reverse | A-reverse)
// Page 2 = map spread (A | B | C). Creases at x = 544 and 1088 px (408 / 816 pt).
// Run:  NODE_PATH=$(npm root -g) node build.mjs
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)(require_path());

const ROOT = path.dirname(new URL(import.meta.url).pathname);
const A = path.join(ROOT, 'assets');
const OUT = path.join(ROOT, 'out');
fs.mkdirSync(OUT, { recursive: true });

const W = 1632, H = 1056, PW = 544;
const C = { ground: '#0A0A0A', panel: '#141210', cream: '#F5F1EA', dim: '#CFC9BE', gold: '#C8A15B', edge: '#6B5835', red: '#d83927', sage: '#7E9A74' };
const xx = JSON.parse(fs.readFileSync(`${A}/xx.json`, 'utf8'));
const qr = fs.readFileSync(`${A}/qr.svg`, 'utf8').replace(/<svg[^>]*>/, m => m.replace('<svg', '<svg width="100%" height="100%"'));
const qr2 = fs.readFileSync(`${A}/qr-passport.svg`, 'utf8').replace(/<svg[^>]*>/, m => m.replace('<svg', '<svg width="100%" height="100%"'));
const hasUp = fs.existsSync(`${A}/pano-up.png`);
const PANO = hasUp ? 'assets/pano-up.png' : 'assets/pano-src.png';

const XX = (w, extra = '') => `<svg ${extra} width="${w}" height="${(w / (xx.w / xx.h)).toFixed(1)}" viewBox="${xx.vb}"><path fill="${C.red}" fill-rule="evenodd" d="${xx.d}"/></svg>`;

const css = `
@font-face{font-family:'NM';src:url('assets/NeueMontreal-Medium.otf');}
@font-face{font-family:'Lora';src:url('assets/Lora-Regular.ttf');font-style:normal}
@font-face{font-family:'Lora';src:url('assets/Lora-Italic.ttf');font-style:italic}
@font-face{font-family:'Plex';src:url('assets/IBMPlexMono-Bold.ttf');font-weight:700}
@page{size:17in 11in;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
html,body{background:${C.ground}}
body{width:${W}px;font-family:'NM','Helvetica Neue',Arial,sans-serif;color:${C.cream};-webkit-font-smoothing:antialiased}
.page{position:relative;width:${W}px;height:${H}px;overflow:hidden;background:${C.ground};page-break-after:always;break-after:page}
.page:last-child{page-break-after:auto;break-after:auto}
.grain{position:absolute;inset:0;background:url('assets/grain.png') 0 0/512px 512px;opacity:.07;z-index:5;pointer-events:none}
.abs{position:absolute}
.num{font-family:'Plex',monospace;font-size:15px;letter-spacing:.24em;color:${C.red};font-weight:700}
.ttl{font-weight:700;font-size:23px;line-height:1.06;letter-spacing:-.01em;color:${C.cream}}
.dsc{font-family:'Lora',Georgia,serif;font-style:italic;font-size:15px;line-height:1.4;color:${C.cream};opacity:.95}
.tag{font-family:'Plex',monospace;font-weight:700;font-size:12.5px;letter-spacing:.3em;color:${C.gold};text-transform:uppercase;white-space:nowrap}
.rl{display:flex;align-items:center;gap:16px}.rl::after{content:'';flex:1;height:1px;background:${C.gold};opacity:.75}
.pill{display:inline-block;white-space:nowrap;background:${C.red};color:#fff;border-radius:999px;padding:9px 20px;font-family:'Plex',monospace;font-weight:700;font-size:12px;letter-spacing:.24em;text-transform:uppercase}
svg{display:block}
.proof{position:absolute;inset:0;pointer-events:none;z-index:50;font-family:Arial,sans-serif}
`;

// ---------- shared pieces -------------------------------------------------
const node = (cx, cy, r, xw) => `
 <circle cx="${cx}" cy="${cy}" r="${r}" fill="#141210" stroke="${C.cream}" stroke-width="3"/>
 <svg x="${cx - xw / 2}" y="${cy - xw / (xx.w / xx.h) / 2}" width="${xw}" height="${xw / (xx.w / xx.h)}" viewBox="${xx.vb}"><path fill="${C.red}" fill-rule="evenodd" d="${xx.d}"/></svg>`;

const stopText = (x, y, w, n, t, d, o = {}) => `
 <div class="abs" style="left:${x}px;top:${y}px;width:${w}px;text-align:${o.align || 'left'}">
  <div class="num">${n}</div>
  <div class="ttl" style="font-size:${o.size || 23}px;margin:5px 0 6px">${t}</div>
  <div class="dsc" ${o.dsize ? `style="font-size:${o.dsize}px"` : ''}>${d}</div>
 </div>`;

// ---------- PAGE 1: reverse spread ---------------------------------------
const cover = `
<div class="abs" style="left:72px;top:64px;width:400px"><img src="assets/logo-wordmark-transparent.png" style="width:400px;display:block"></div>
<div class="abs" style="left:276px;top:300px;transform:translate(-50%,-50%) rotate(-30deg);white-space:nowrap;line-height:1">
  <div style="display:flex;align-items:flex-end;gap:18px;margin-bottom:6px">
    <div style="font-size:50px;font-weight:700;font-style:italic;letter-spacing:.06em;color:${C.cream}">THE</div>${XX(112)}
  </div>
  <div style="font-size:112px;font-weight:700;font-style:italic;letter-spacing:-.01em;color:${C.cream}">ROUTE</div>
</div>

<img class="abs" src="assets/cover-landmark.png" style="left:0;top:700px;width:${PW}px;height:${(PW * 950 / 1700).toFixed(1)}px">
<svg class="abs" style="left:0;top:0" width="${PW}" height="${H}" viewBox="0 0 ${PW} ${H}" fill="none" stroke-linecap="round">
  <g transform="translate(0 50) rotate(-30 40 560)">
   <line x1="40" y1="560" x2="450" y2="560" stroke="${C.cream}" stroke-width="12"/>
   <line x1="40" y1="592" x2="390" y2="592" stroke="${C.gold}" stroke-width="12"/>
   <line x1="40" y1="624" x2="470" y2="624" stroke="${C.red}" stroke-width="12"/>
   <line x1="40" y1="656" x2="340" y2="656" stroke="${C.sage}" stroke-width="12"/>
   <line x1="40" y1="684" x2="420" y2="684" stroke="${C.cream}" stroke-width="4"/>
  </g>
</svg>
<div class="abs" style="left:0;width:${PW}px;top:1004px;text-align:center;font-family:Lora,serif;font-style:italic;font-size:16px;color:${C.cream}">From Williamsburg to Manhattan. Follow the Xx.</div>`;

const panoH = (2 * PW) * 1440 / 2441;
const reveal = `
<img class="abs" src="${PANO}" style="left:${PW}px;top:${(H - panoH).toFixed(1)}px;width:${2 * PW}px;height:${panoH.toFixed(1)}px">
<div class="abs" style="left:${PW + 44}px;top:110px;width:${PW - 88}px">
  <div class="tag rl" style="margin-bottom:24px">A route to the first bite</div>
  <div style="font-size:42px;font-weight:700;line-height:1.08;letter-spacing:-.015em;color:${C.cream}">From limited online drops to Williamsburg and a new chapter in Manhattan.</div>
</div>`;

const page1 = (proof) => `<div class="page" id="p1"><div class="grain"></div>${cover}${reveal}${proof ? proofLayer(1) : ''}</div>`;

// ---------- PAGE 2: map spread --------------------------------------------
const routeD = 'M96,196 V560 C96,660 140,700 240,700 H770 C830,700 850,680 850,630 V470 C850,420 900,400 980,400 H1268';
const grid = (() => { let g = ''; for (let x = 0; x <= W; x += 48) g += `M${x},0V${H}`; for (let y = 0; y <= H; y += 48) g += `M0,${y}H${W}`; return g; })();
const arrow = (x, y, rot) => `<path transform="translate(${x} ${y}) rotate(${rot})" d="M-9,-9 L9,0 L-9,9 Z" fill="${C.ground}" stroke="${C.cream}" stroke-width="3" stroke-linejoin="round"/>`;
const mapSvg = `
<svg class="abs" style="left:0;top:0" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none" stroke-linecap="round" stroke-linejoin="round">
 <path d="${grid}" stroke="${C.cream}" stroke-opacity=".035" stroke-width="1"/>
 <!-- East River -->
 <path d="M978,0 C950,150 1012,260 976,420 C946,560 1004,700 966,860 C946,960 988,1010 978,1056 L1088,1056 C1100,1010 1058,960 1078,860 C1112,700 1052,560 1086,420 C1120,260 1058,150 1088,0 Z" fill="#050505" stroke="${C.edge}" stroke-width="2.5"/>
 <!-- bridge -->
 <path d="M940,400 H1130" stroke="${C.gold}" stroke-width="12"/>
 <rect x="990" y="352" width="12" height="96" fill="none" stroke="${C.gold}" stroke-width="3"/><rect x="1062" y="352" width="12" height="96" fill="none" stroke="${C.gold}" stroke-width="3"/>
 <path d="M936,398 Q965,330 996,354 Q1032,396 1068,354 Q1100,330 1134,398" stroke="${C.gold}" stroke-width="3"/>
 <!-- route: dark casing + cream line -->
 <path d="${routeD}" stroke="${C.ground}" stroke-width="17"/>
 <path d="${routeD}" stroke="${C.cream}" stroke-width="9"/>
 <path d="M940,400 H1130" stroke="${C.gold}" stroke-width="9"/>
 ${arrow(620, 700, 0)}${arrow(850, 600, -90)}${arrow(1180, 400, 0)}
 <!-- dotted return / share loop -->
 <g stroke="${C.cream}" stroke-width="6" stroke-dasharray="0 15" fill="none">
  <path d="M1360,492 C1360,600 1235,640 1235,720"/>
  <path d="M1275,760 H1445"/>
  <path d="M1485,720 C1485,620 1440,560 1405,486"/>
 </g>
 ${arrow(1235, 640, 90)}${arrow(1360, 760, 0)}${arrow(1470, 590, -110)}
 <!-- hero First Bite -->
 <g stroke="${C.gold}" stroke-width="3">${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6 + Math.PI / 12; return `<line x1="${(1360 + 108 * Math.cos(a)).toFixed(1)}" y1="${(400 + 108 * Math.sin(a)).toFixed(1)}" x2="${(1360 + 128 * Math.cos(a)).toFixed(1)}" y2="${(400 + 128 * Math.sin(a)).toFixed(1)}"/>`; }).join('')}</g>
 <circle cx="1360" cy="400" r="94" fill="#141210" stroke="${C.gold}" stroke-width="4"/>
 <circle cx="1360" cy="400" r="82" fill="none" stroke="${C.gold}" stroke-opacity=".55" stroke-width="1.5" stroke-dasharray="2 5"/>
 <svg x="${1360 - 62}" y="${400 - 124 / (xx.w / xx.h) / 2}" width="124" height="${124 / (xx.w / xx.h)}" viewBox="${xx.vb}"><path fill="${C.red}" fill-rule="evenodd" d="${xx.d}"/></svg>
 ${node(96, 196, 36, 44)}${node(96, 440, 36, 44)}${node(700, 700, 36, 44)}${node(850, 540, 36, 44)}${node(1235, 760, 40, 48)}${node(1485, 760, 40, 48)}
 <text transform="translate(1034 760) rotate(90)" text-anchor="middle" font-size="14" letter-spacing="7" fill="${C.gold}" font-family="NM">EAST RIVER</text>
</svg>`;

const legend = `
<div class="abs" style="left:604px;top:884px;width:330px">
 <div class="tag rl" style="margin-bottom:16px">How to read this map</div>
 <div style="display:flex;align-items:center;gap:18px;height:38px">${XX(42)}<span class="dsc" style="font-weight:700;font-size:16px">Stop</span></div>
 <div style="display:flex;align-items:center;gap:18px;height:38px"><svg width="42" height="10"><line x1="2" y1="5" x2="40" y2="5" stroke="${C.cream}" stroke-width="7" stroke-linecap="round"/></svg><span class="dsc" style="font-weight:700;font-size:16px">The route</span></div>
 <div style="display:flex;align-items:center;gap:18px;height:38px"><svg width="42" height="10"><line x1="3" y1="5" x2="40" y2="5" stroke="${C.cream}" stroke-width="5" stroke-linecap="round" stroke-dasharray="0 10"/></svg><span class="dsc" style="font-weight:700;font-size:16px">Return or share</span></div>
</div>
`;

const qrBlock = (withQr) => {
  const col = (x, svg, lock, pill) => `
<div class="abs" style="left:${x}px;top:766px;width:232px;text-align:center">
 <div style="width:136px;height:136px;margin:0 auto">${withQr ? svg : ''}</div>
 <div style="margin-top:16px;display:flex;align-items:center;justify-content:center;gap:8px;font-weight:700;font-style:italic;font-size:21px;letter-spacing:-.01em;white-space:nowrap">${lock}</div>
 <div class="pill" style="margin-top:14px;font-size:11px;padding:8px 16px">${pill}</div>
</div>`;
  return col(40, qr, `THE ${XX(36)} FACTOR`, 'Take the quiz') + col(272, qr2, 'DESSERT PASSPORT', 'Admin dashboard');
};

const page2 = (proof, withQr = true) => `<div class="page" id="p2"><div class="grain"></div>${mapSvg}
 <div class="abs tag rl" style="left:48px;top:48px;width:450px">Williamsburg</div>
 <div class="abs dsc" style="left:48px;top:84px;font-size:18px;width:440px">Start at 01 and follow the cream line.</div>
 ${stopText(150, 160, 350, '01', 'The Xx Files', 'Follow the clues behind Last Crumb’s unexpected flavors and three-day craft.')}
 ${stopText(150, 404, 350, '02', 'Xx Marks the Spot', 'Spot the Xx on your commute. Follow it to Last Crumb.')}
 ${stopText(744, 736, 210, '03', 'The Xx Factor', 'Take the quiz. Find the creation that matches your cravings.')}
 ${stopText(570, 498, 220, '04', 'The EXxclusive', 'Get a first taste at an immersive soirée or sampling pop-up.', { align: 'right' })}
 <div class="abs tag rl" style="left:1148px;top:48px;width:460px">Manhattan</div>
 <div class="abs" style="left:1148px;top:96px;width:440px;text-align:left">
  <div class="num">05</div>
  <div class="ttl" style="font-size:46px;font-style:italic;margin:8px 0 10px;letter-spacing:-.02em">The First Bite</div>
  <div class="dsc" style="font-size:20px">Take a detour. Find out what makes it worth the trip.</div>
 </div>
 ${stopText(1124, 812, 236, '06', 'The Xx Archives', 'Collect Evidence Cards and come back for exclusive drops.')}
 ${stopText(1384, 812, 224, '07', 'Accomplices in EXxcess', 'Bring someone in on it. A successful referral unlocks a secret indulgence.')}
 ${legend}${qrBlock(withQr)}
 <img class="abs" src="assets/icon-bridge.png" style="left:236px;top:512px;width:250px;opacity:.95">
 <div class="abs tag" style="left:48px;top:1000px;font-size:11px;letter-spacing:.22em;font-weight:700;opacity:.9">A Last Crumb campaign map</div>${proof ? proofLayer(2) : ''}</div>`;

// ---------- proof overlay ---------------------------------------------------
function proofLayer(p) {
  const labels = p === 1 ? ['C — REVERSE (FRONT COVER)', 'B — REVERSE', 'A — REVERSE'] : ['A (map face, left)', 'B (map face, center)', 'C (map face, right)'];
  const top = p === 1 ? 'PAGE 1 · REVERSE SPREAD · flip side-to-side' : 'PAGE 2 · MAP SPREAD · A–B–C';
  return `<svg class="proof" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none">
  <g stroke="#ff2bd6" stroke-width="2" stroke-dasharray="14 8"><line x1="${PW}" y1="0" x2="${PW}" y2="${H}"/><line x1="${2 * PW}" y1="0" x2="${2 * PW}" y2="${H}"/></g>
  <g stroke="#00e5ff" stroke-width="1.2" stroke-dasharray="6 6"><rect x="24" y="24" width="${W - 48}" height="${H - 48}"/>
   ${[PW, 2 * PW].map(x => `<line x1="${x - 24}" y1="0" x2="${x - 24}" y2="${H}"/><line x1="${x + 24}" y1="0" x2="${x + 24}" y2="${H}"/>`).join('')}</g>
  ${[0, 1, 2].map(i => `<text x="${i * PW + PW / 2}" y="22" text-anchor="middle" font-size="15" font-weight="700" fill="#ff2bd6" font-family="Arial">${labels[i]}</text>`).join('')}
  <text x="${W / 2}" y="${H - 6}" text-anchor="middle" font-size="14" fill="#ff2bd6" font-family="Arial">PROOF ONLY — ${top} — magenta = crease (${p === 1 ? 'valley/mountain alternate' : 'accordion Z-fold'}) · cyan = 0.25 in safe zone · do not print this file</text>
  <g fill="#ff2bd6" font-family="Arial" font-size="13" font-weight="700"><text x="${PW + 6}" y="${H / 2}">▲ FOLD 1</text><text x="${2 * PW + 6}" y="${H / 2}">▲ FOLD 2</text></g>
  </svg>`;
}

const html = (body) => `<!doctype html><html><head><meta charset="utf-8"><title>The Xx Route</title><style>${css}</style></head><body>${body}</body></html>`;
const variants = {
  'xx-route-print': html(page1(false) + page2(false, true)),
  'xx-route-print-NO-QR': html(page1(false) + page2(false, false)),
  'xx-route-proof': html(page1(true) + page2(true, true)),
};
for (const [n, h] of Object.entries(variants)) fs.writeFileSync(`${ROOT}/${n}.html`, h);

const browser = await chromium.launch();
for (const n of Object.keys(variants)) {
  const pg = await browser.newPage({ viewport: { width: W, height: H } });
  await pg.goto(`file://${ROOT}/${n}.html`);
  await pg.evaluate(() => document.fonts.ready);
  await pg.waitForTimeout(500);
  await pg.pdf({ path: `${OUT}/${n}.pdf`, width: '17in', height: '11in', printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 }, preferCSSPageSize: true });
  if (n === 'xx-route-print' || n === 'xx-route-proof') {
    for (const [i, id] of ['p1', 'p2'].entries()) {
      const el = await pg.$(`#${id}`);
      await el.screenshot({ path: `${OUT}/${n}-page${i + 1}.png` });
    }
  }
  await pg.close();
}
await browser.close();
console.log('built', Object.keys(variants).join(', '), 'pano:', PANO);
