import { SHEET, COLORS as C, FONTS as F, COPY, STATIONS, INDEX_PANELS, ROUTE } from './data.mjs';

const { panelW: PW, panelH: PH, bleed: B, W } = SHEET;
const A = '../assets';
export const XX = { w: 737, h: 527 };           // approved double-X, native aspect
const xxH = (w) => (w * XX.h) / XX.w;

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// naive word wrap by character budget
export function wrap(s, max) {
  const out = []; let cur = '';
  for (const w of s.split(' ')) {
    if ((cur + ' ' + w).trim().length > max) { out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim();
  }
  if (cur) out.push(cur);
  return out;
}

export function text(x, y, s, o = {}) {
  const { size = 12, fill = C.ink, anchor = 'start', font = 'sans', ls = 0, opacity, upper, extra = '' } = o;
  const body = upper ? String(s).toUpperCase() : s;
  return `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" font-family="${font === 'serif' ? F.serif : F.sans}" letter-spacing="${ls}"${opacity ? ` opacity="${opacity}"` : ''} ${extra}>${esc(body)}</text>`;
}

export const xxImg = (cx, cy, w, extra = '') =>
  `<image href="${A}/double-x.png" x="${cx - w / 2}" y="${cy - xxH(w) / 2}" width="${w}" height="${xxH(w)}" ${extra}/>`;

// ---------- shared defs ----------
export function defs() {
  return `<defs>
  <pattern id="grainTile" width="512" height="512" patternUnits="userSpaceOnUse"><image href="${A}/grain.png" width="512" height="512"/></pattern>
  <filter id="coast" x="-5%" y="-5%" width="110%" height="110%">
    <feTurbulence type="fractalNoise" baseFrequency="0.018 0.03" numOctaves="3" seed="11" result="t"/>
    <feDisplacementMap in="SourceGraphic" in2="t" scale="18" xChannelSelector="R" yChannelSelector="G"/>
  </filter>
  <pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
    <line x1="0" y1="0" x2="0" y2="7" stroke="${C.ink}" stroke-opacity=".075" stroke-width="1"/>
  </pattern>
  <pattern id="gridM" width="38" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(29)">
    <rect width="38" height="11" fill="none"/><line x1="0" y1="0" x2="38" y2="0" stroke="${C.ink}" stroke-opacity=".07" stroke-width="1"/><line x1="0" y1="0" x2="0" y2="11" stroke="${C.ink}" stroke-opacity=".11" stroke-width="1.2"/>
  </pattern>
  <pattern id="gridB" width="34" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(-14)">
    <line x1="0" y1="0" x2="34" y2="0" stroke="${C.ink}" stroke-opacity=".06" stroke-width="1"/><line x1="0" y1="0" x2="0" y2="14" stroke="${C.ink}" stroke-opacity=".1" stroke-width="1.2"/>
  </pattern>
  <pattern id="trees" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="2.2" cy="2.4" r="1.1" fill="${C.sage}" fill-opacity=".45"/><circle cx="6.6" cy="6.6" r="1" fill="${C.sage}" fill-opacity=".35"/></pattern>
  <pattern id="waves" width="46" height="18" patternUnits="userSpaceOnUse">
    <path d="M0,9 q11.5,-7 23,0 t23,0" fill="none" stroke="${C.ink}" stroke-opacity=".05" stroke-width="1"/>
  </pattern>
  <linearGradient id="skyFadeTop" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".22" stop-color="#fff" stop-opacity="1"/><stop offset="1" stop-color="#fff" stop-opacity="1"/>
  </linearGradient>
  <linearGradient id="fadeR" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset=".72" stop-color="#fff" stop-opacity="1"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="fadeL" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".28" stop-color="#fff" stop-opacity="1"/><stop offset="1" stop-color="#fff" stop-opacity="1"/>
  </linearGradient>
  <mask id="mA" maskUnits="userSpaceOnUse" x="425" y="330" width="946" height="540">
    <rect x="425" y="330" width="946" height="540" fill="url(#fadeR)"/>
  </mask>
  <mask id="mB" maskUnits="userSpaceOnUse" x="1271" y="330" width="946" height="540">
    <rect x="1271" y="330" width="946" height="540" fill="url(#fadeL)"/>
  </mask>
  <mask id="mTop" maskUnits="userSpaceOnUse" x="425" y="330" width="1720" height="540">
    <rect x="425" y="330" width="1720" height="540" fill="url(#skyFadeTop)"/>
  </mask>
  <clipPath id="cvClip"><rect x="0" y="-${B}" width="${PW + B}" height="${PH + 2 * B}"/></clipPath>
  <clipPath id="mapClip"><rect x="425" y="-${B}" width="1700" height="${PH + 2 * B}"/></clipPath>
  <clipPath id="skyClip"><rect x="425" y="330" width="1720" height="${PH + B - 330}"/></clipPath>
</defs>`;
}

// ---------- COVER (local coords 0..425 x 0..850) ----------
export function cover() {
  const lines = [
    { c: C.ink, v: 46, u1: -330, u2: 250, w: 9 },
    { c: C.gold, v: 76, u1: -380, u2: 150, w: 9 },
    { c: C.redBright, v: 106, u1: -240, u2: 330, w: 9 },
    { c: C.sage, v: 136, u1: -360, u2: 40, w: 9 },
    { c: C.ink, v: 166, u1: -150, u2: 400, w: 4 },
  ];
  const bundle = lines.map((l) => `<line x1="${l.u1}" y1="${l.v}" x2="${l.u2}" y2="${l.v}" stroke="${l.c}" stroke-width="${l.w}" stroke-linecap="round"/>`).join('');
  return `<g data-panel="cover" clip-path="url(#cvClip)">
  <rect x="0" y="-${B}" width="${PW + B}" height="${PH + 2 * B}" fill="${C.ground}"/>
  <image href="${A}/logo-wordmark-transparent.png" x="62" y="70" width="300" height="${(300 * 440) / 2000}" data-qa="logo"/>
  <g transform="translate(140 516) rotate(-36)" data-qa="title">
    ${text(2, -150, 'THE', { size: 46, ls: 10 })}
    ${xxImg(176, -140, 128)}
    ${text(0, 0, 'ROUTE', { size: 90, ls: -1 })}
    ${bundle}
  </g>
  ${text(212, 800, COPY.subtitle, { size: 15, fill: C.gold, anchor: 'middle', ls: 4.2 })}
  ${text(212, 822, COPY.cover.tagline, { size: 15, fill: C.dim, anchor: 'middle', font: 'serif' })}
</g>`;
}

// ---------- BACK (local) ----------
export function back() {
  const qr = 150;
  return `<g data-panel="back">
  <rect x="-${B}" y="-${B}" width="${PW + B}" height="${PH + 2 * B}" fill="${C.ground}"/>
  <image href="${A}/logo-wordmark-transparent.png" x="${PW / 2 - 130}" y="96" width="260" height="${(260 * 440) / 2000}" data-qa="logo"/>
  ${text(PW / 2, 205, COPY.note, { size: 12, fill: C.dim, anchor: 'middle', font: 'serif' })}
  ${xxImg(PW / 2, 300, 120)}
  <rect x="${PW / 2 - qr / 2 - 10}" y="410" width="${qr + 20}" height="${qr + 20}" fill="${C.ink}" rx="4" data-qa="qr"/>
  <image href="${A}/qr-quiz.png" x="${PW / 2 - qr / 2}" y="420" width="${qr}" height="${qr}"/>
  ${text(PW / 2, 612, COPY.qr.label, { size: 11, fill: C.gold, anchor: 'middle', ls: 2.6 })}
  ${text(PW / 2, 630, COPY.qr.sub, { size: 10.5, fill: C.dim, anchor: 'middle', font: 'serif' })}
  ${text(PW / 2, 676, 'Try the XX Factor', { size: 16, fill: C.ink, anchor: 'middle' })}
  ${text(PW / 2, 696, 'Which Crumb Are You?', { size: 12.5, fill: C.dim, anchor: 'middle', font: 'serif' })}
  <g transform="translate(${PW / 2 - 28} 748) scale(${56 / 807.1})" fill="${C.ink}" opacity=".9">${smileyPaths}</g>
</g>`;
}

// smiley mark: paths inlined by build.mjs (kept as text so it stays a vector)
export let smileyPaths = '';
export function setSmiley(s) { smileyPaths = s; }

// ---------- INDEX panels (outside, local coords) ----------
function indexBlock(st, x, y, maxW) {
  const nameSize = Math.min(20, maxW / (st.name.length * 0.7));
  const lines = wrap(st.line, 36);
  let out = text(x, y, `${String(st.n).padStart(2, '0')} · ${st.kind}`, { size: 10.5, fill: C.redBright, ls: 2.6 });
  out += text(x, y + 26, st.name, { size: nameSize, ls: 0.8 });
  lines.forEach((l, i) => { out += text(x, y + 47 + i * 15, l, { size: 12, fill: C.dim, font: 'serif' }); });
  out += text(x, y + 47 + lines.length * 15 + 12, st.tag, { size: 9, fill: C.gold, ls: 1.6 });
  return `<g data-qa="index" data-n="${st.n}">${out}</g>`;
}

export function indexPanel(pi) {
  const x = 38, maxW = PW - 76;
  const ids = INDEX_PANELS[pi];
  let out = '';
  if (pi === 0) out += text(x, 78, 'THE ROUTE IN SEVEN STOPS', { size: 13, fill: C.gold, ls: 3.4 });
  ids.forEach((id, k) => {
    const st = STATIONS.find((s) => s.n === id);
    out += indexBlock(st, x, 132 + k * 118, maxW);
  });
  if (pi === 3) {
    out += xxImg(x + 36, 292, 72);
    out += text(x + 92, 292, 'The final clue', { size: 18, ls: 0.4 });
    out += text(x + 92, 314, 'is the first bite.', { size: 18, font: 'serif', fill: C.ink });
  }
  return `<g data-panel="index-${pi}">${out}</g>`;
}

// ---------- INSIDE panels ----------
export function howTo() {
  const x = 38;
  let out = text(x, 90, COPY.howTo.heading, { size: 16, ls: 2.4 });
  out += `<line x1="${x}" y1="108" x2="${x + 60}" y2="108" stroke="${C.red}" stroke-width="3"/>`;
  wrap(COPY.howTo.body, 34).forEach((l, i) => { out += text(x, 142 + i * 19, l, { size: 13.5, fill: C.dim, font: 'serif' }); });
  // legend
  let y = 330;
  out += text(x, y - 38, 'LEGEND', { size: 11.5, fill: C.gold, ls: 3.4 });
  const sw = (k, yy) => {
    switch (k) {
      case 'xx': return xxImg(x + 28, yy - 4, 54);
      case 'gold': return `<line x1="${x}" y1="${yy - 4}" x2="${x + 56}" y2="${yy - 4}" stroke="${C.gold}" stroke-width="8" stroke-linecap="round"/>`;
      case 'cream': return `<line x1="${x}" y1="${yy - 4}" x2="${x + 56}" y2="${yy - 4}" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/>`;
      case 'accent': return `<line x1="${x}" y1="${yy - 8}" x2="${x + 56}" y2="${yy - 8}" stroke="${C.redBright}" stroke-width="3" stroke-linecap="round"/><line x1="${x}" y1="${yy}" x2="${x + 56}" y2="${yy}" stroke="${C.sage}" stroke-width="3" stroke-linecap="round"/>`;
      case 'dotted': return `<line x1="${x}" y1="${yy - 4}" x2="${x + 56}" y2="${yy - 4}" stroke="${C.ink}" stroke-width="5" stroke-linecap="round" stroke-dasharray="0.1 10"/>`;
    }
  };
  COPY.legend.forEach((it, i) => {
    const yy = y + i * 56;
    out += sw(it.key, yy);
    out += text(x + 78, yy + 1, it.label, { size: 14, fill: C.ink });
  });
  out += text(x, 728, COPY.note, { size: 11, fill: C.dim, font: 'serif' });
  out += `<image href="${A}/logo-wordmark-transparent.png" x="${x}" y="752" width="150" height="${(150 * 440) / 2000}" data-qa="logo"/>`;
  return `<g data-panel="howto"><rect x="0" y="-${B}" width="${PW}" height="${PH + 2 * B}" fill="${C.surface}"/>${out}</g>`;
}

export function glance() {
  const x = 52;
  let out = text(38, 90, COPY.glance.heading, { size: 16, ls: 2.4 });
  out += `<line x1="38" y1="108" x2="98" y2="108" stroke="${C.red}" stroke-width="3"/>`;
  const steps = COPY.glance.steps; const y0 = 180, dy = 66;
  steps.forEach((s, i) => {
    const y = y0 + i * dy;
    if (i < steps.length - 1) out += `<line x1="${x}" y1="${y + 8}" x2="${x}" y2="${y + dy - 8}" stroke="${i === steps.length - 2 ? C.ink : C.ink}" stroke-width="3" ${i === steps.length - 2 ? 'stroke-dasharray="1 8" stroke-linecap="round"' : ''}/>`;
    out += `<circle cx="${x}" cy="${y}" r="8" fill="${C.ground}" stroke="${C.ink}" stroke-width="3"/>`;
    out += text(x + 28, y + 6, s.toUpperCase(), { size: 17, ls: 1.6 });
  });
  out += xxImg(PW / 2 - 70, 704, 80);
  out += text(PW / 2 - 14, 700, 'The final clue', { size: 15, ls: 0.4 });
  out += text(PW / 2 - 14, 720, 'is the first bite.', { size: 15, font: 'serif' });
  out += `<image href="${A}/logo-wordmark-transparent.png" x="${PW - 38 - 150}" y="752" width="150" height="${(150 * 440) / 2000}" data-qa="logo"/>`;
  return `<g data-panel="glance"><rect x="0" y="-${B}" width="${PW + B}" height="${PH + 2 * B}" fill="${C.surface}"/>${out}</g>`;
}

// ---------- MAP (inside spread, absolute coords) ----------
function stationLabel(st) {
  const [ax, ay] = st.at; const { side, dx, dy } = st.label;
  const maxW = side === 'right' ? (ax < 1200 ? 266 : 259) : 330;
  const size = Math.min(19, maxW / (st.name.length * 0.72));
  const lines = wrap(st.line, side === 'right' ? 42 : 44);
  const elems = [];
  const anchor = side === 'above' ? 'middle' : 'start';
  const x = ax + dx;
  const rows = [];
  rows.push({ s: `${String(st.n).padStart(2, '0')} · ${st.kind}`, o: { size: 10.5, fill: C.redBright, ls: 2.6 }, gap: 0 });
  rows.push({ s: st.name, o: { size, ls: 0.8 }, gap: 23 });
  lines.forEach((l, i) => rows.push({ s: l, o: { size: 12, fill: C.dim, font: 'serif' }, gap: i === 0 ? 19 : 15 }));
  if (st.sub) rows.push({ s: st.sub, o: { size: 14, fill: C.ink, font: 'serif' }, gap: 20 });
  rows.push({ s: st.tag, o: { size: 9, fill: C.gold, ls: 1.6 }, gap: 17 });
  const h = rows.reduce((a, r) => a + r.gap, 0) + 4;
  let y = side === 'above' ? ay + dy - h + 20 : ay + dy + 0;
  if (side === 'below') y = ay + dy;
  rows.forEach((r) => { y += r.gap; elems.push(text(x, y, r.s, { ...r.o, anchor, extra: `stroke="${C.ground}" stroke-width="5" paint-order="stroke" stroke-linejoin="round"` })); });
  return `<g data-qa="label" data-n="${st.n}">${elems.join('')}</g>`;
}

function bridgeArt() {
  // original suspension-bridge glyph along the gold segment (not a real MTA/DOT drawing)
  const g = C.gold;
  return `<g stroke="${g}" fill="none" stroke-linecap="round" stroke-width="2.6">
    <rect x="1146" y="38" width="9" height="72" fill="${C.ground}" stroke="${g}"/>
    <rect x="1306" y="38" width="9" height="72" fill="${C.ground}" stroke="${g}"/>
    <path d="M1060,95 Q1100,44 1150,42 Q1230,118 1310,42 Q1346,46 1380,95"/>
    ${Array.from({ length: 7 }, (_, i) => { const x = 1170 + i * 20; return `<line x1="${x}" y1="${95 - 0}" x2="${x}" y2="${95 - 0}" stroke-width="0"/>`; }).join('')}
  </g>`;
}

function land() {
  const manhattan = 'M425,60 L470,-30 L1130,-30 L1150,120 L1195,260 L1215,420 L1195,560 L1150,700 L1110,790 L1010,872 L760,884 L560,852 L425,720 Z';
  const brooklyn = 'M1335,-30 L2150,-30 L2150,884 L1215,884 L1235,790 L1270,680 L1300,560 L1318,420 L1320,260 L1335,130 Z';
  const fill = C.land;
  return `<g clip-path="url(#mapClip)">
    <rect x="425" y="-${B}" width="1700" height="${PH + 2 * B}" fill="${C.ground}"/>
    <rect x="425" y="-${B}" width="1700" height="${PH + 2 * B}" fill="url(#waves)"/>
    <g filter="url(#coast)">
      <path d="${manhattan}" fill="${fill}" stroke="${C.landEdge}" stroke-opacity=".28" stroke-width="9"/>
      <path d="${brooklyn}" fill="${fill}" stroke="${C.landEdge}" stroke-opacity=".28" stroke-width="9"/>
      <path d="${manhattan}" fill="${fill}" stroke="${C.landEdge}" stroke-width="2.6"/>
      <path d="${brooklyn}" fill="${fill}" stroke="${C.landEdge}" stroke-width="2.6"/>
      <path d="${manhattan}" fill="url(#gridM)"/>
      <path d="${brooklyn}" fill="url(#gridB)"/>
    </g>
    <g transform="rotate(29 700 300)"><rect x="660" y="205" width="82" height="200" rx="4" fill="#161a14" stroke="${C.landEdge}" stroke-opacity=".6" stroke-width="1.4"/></g>
    <ellipse cx="1249" cy="330" rx="7" ry="46" fill="${C.land}" stroke="${C.landEdge}" stroke-width="1.6" transform="rotate(14 1249 330)"/>
    <path d="M1500,560 q20,-26 52,-16 q30,12 20,40 q-16,22 -48,14 q-30,-10 -24,-38z" fill="${C.surface}" stroke="${C.landEdge}" stroke-opacity=".7" stroke-width="1.5"/>
    <path d="M1500,560 q20,-26 52,-16 q30,12 20,40 q-16,22 -48,14 q-30,-10 -24,-38z" fill="url(#trees)"/>
    <image href="${A}/icon-water-tower.png" x="600" y="486" width="75" height="121" opacity=".95"/>
    <image href="${A}/icon-bridge.png" x="1026" y="462" width="160" height="113" opacity=".95"/>
    <image href="${A}/icon-cookie.png" x="1516" y="340" width="90" height="87" opacity=".95"/>
    ${text(556, 664, 'MANHATTAN', { size: 20, fill: C.gold, ls: 9, font: 'serif', opacity: 0.95 })}
    ${text(1470, 628, 'BROOKLYN', { size: 20, fill: C.gold, ls: 9, font: 'serif', opacity: 0.95 })}
    ${text(1510, 470, 'WILLIAMSBURG', { size: 11, fill: C.gold, ls: 4.5, opacity: 0.9 })}
    ${text(1240, 500, 'EAST RIVER', { size: 12.5, fill: C.dim, ls: 6, font: 'serif', anchor: 'middle', extra: 'transform="rotate(-90 1240 500)"' })}
  </g>`;
}

function route() {
  const casing = `stroke="${C.ground}" stroke-width="15" fill="none" stroke-linecap="round" stroke-linejoin="round"`;
  return `<g>
    <path d="${ROUTE.accentCoral}" fill="none" stroke="${C.redBright}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" opacity=".95"/>
    <path d="${ROUTE.accentSage}" fill="none" stroke="${C.sage}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${ROUTE.main}" ${casing}/>
    <path d="${ROUTE.main}" fill="none" stroke="${C.ink}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" data-qa="route"/>
    <path d="${ROUTE.bridge}" ${casing}/>
    <path d="${ROUTE.bridge}" fill="none" stroke="${C.gold}" stroke-width="9" stroke-linecap="round"/>
    ${bridgeArt()}
    <path d="${ROUTE.returnDotted}" fill="none" stroke="${C.ink}" stroke-width="6" stroke-linecap="round" stroke-dasharray="0.1 12"/>
    ${text(1450, 668, 'BACK FOR THE NEXT DROP', { size: 10, fill: C.dim, ls: 3, extra: `stroke="${C.ground}" stroke-width="4" paint-order="stroke"` })}
    <path d="M1470,676 L1448,690 L1470,704" fill="none" stroke="${C.ink}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>
  </g>`;
}

function chevrons() {
  const pts = [[500, 560, 90], [700, 780, 0], [925, 510, -90], [1130, 95, 0], [1360, 360, 90], [1640, 520, 0]];
  return pts.map(([x, y, r]) => `<path d="M-9,-8 L9,0 L-9,8 Z" transform="translate(${x} ${y}) rotate(${r})" fill="${C.ground}" stroke="${C.ink}" stroke-width="2.4" stroke-linejoin="round"/>`).join('');
}

function nodes() {
  return STATIONS.map((st) => {
    const [x, y] = st.at;
    if (st.seal) {
      const burst = Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2; const r1 = 122, r2 = i % 2 ? 134 : 142;
        return `<line x1="${x + Math.cos(a) * r1}" y1="${y + Math.sin(a) * r1}" x2="${x + Math.cos(a) * r2}" y2="${y + Math.sin(a) * r2}" stroke="${C.gold}" stroke-width="2.4" stroke-linecap="round"/>`;
      }).join('');
      return `<g data-qa="node" data-n="${st.n}">
        <circle cx="${x}" cy="${y}" r="108" fill="${C.ground}" stroke="${C.gold}" stroke-width="2.4"/>
        <circle cx="${x}" cy="${y}" r="98" fill="none" stroke="${C.ink}" stroke-width="1" stroke-dasharray="2 6" stroke-opacity=".6"/>
        ${burst}
        ${xxImg(x, y, 168)}
      </g>`;
    }
    return `<g data-qa="node" data-n="${st.n}">
      <circle cx="${x}" cy="${y}" r="40" fill="${C.ground}" opacity=".92"/>
      ${xxImg(x, y, 66)}
    </g>`;
  }).join('');
}

export function mapLayer() {
  return `<g data-panel="map">${land()}${route()}${chevrons()}${nodes()}${STATIONS.map(stationLabel).join('')}</g>`;
}

// ---------- Outside skyline art ----------
export function skyline() {
  return `<g clip-path="url(#skyClip)" mask="url(#mTop)">
    <image href="${A}/skyline-1.png" x="425" y="330" width="946" height="532" mask="url(#mA)" preserveAspectRatio="xMidYMid slice"/>
    <image href="${A}/skyline-2.png" x="1271" y="330" width="946" height="532" mask="url(#mB)" preserveAspectRatio="xMidYMid slice"/>
  </g>`;
}

// ---------- spreads ----------
const vb = `${-B} ${-B} ${W + 2 * B} ${PH + 2 * B}`;
const grainRect = `<rect x="${-B}" y="${-B}" width="${W + 2 * B}" height="${PH + 2 * B}" fill="url(#grainTile)" opacity=".09" pointer-events="none"/>`;
const sheetBg = `<rect x="${-B}" y="${-B}" width="${W + 2 * B}" height="${PH + 2 * B}" fill="${C.ground}"/>`;

export function insideSvg(guides = '') {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" id="inside" data-w="${W + 2 * B}" data-h="${PH + 2 * B}">
${defs()}${sheetBg}
<g transform="translate(0 0)">${howTo()}</g>
${mapLayer()}
<g transform="translate(${5 * PW} 0)">${glance()}</g>
${grainRect}${guides}</svg>`;
}

export function outsideSvg(guides = '') {
  // left→right when the sheet is flipped: back | O5 | O4 | O3 | O2 | cover
  const idx = [0, 1, 2, 3].map((pi) => `<g transform="translate(${(1 + pi) * PW} 0)">${indexPanel(pi)}</g>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" id="outside" data-w="${W + 2 * B}" data-h="${PH + 2 * B}">
${defs()}${sheetBg}
<g transform="translate(0 0)">${back()}</g>
${skyline()}
${idx}
<g transform="translate(${5 * PW} 0)">${cover()}</g>
${grainRect}${guides}</svg>`;
}

export function coverSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-B} ${-B} ${PW + 2 * B} ${PH + 2 * B}" id="cover">
${defs()}<rect x="${-B}" y="${-B}" width="${PW + 2 * B}" height="${PH + 2 * B}" fill="${C.ground}"/>
${cover()}
<rect x="${-B}" y="${-B}" width="${PW + 2 * B}" height="${PH + 2 * B}" fill="url(#grainTile)" opacity=".09"/></svg>`;
}

// ---------- fold-guide overlay ----------
export function guides(kind) {
  const { folds, safe } = SHEET;
  let g = `<g id="guides" font-family="${F.sans}">`;
  // bleed box + trim
  g += `<rect x="0" y="0" width="${W}" height="${PH}" fill="none" stroke="#00d1ff" stroke-width="1.2"/>`;
  g += `<rect x="${-B}" y="${-B}" width="${W + 2 * B}" height="${PH + 2 * B}" fill="none" stroke="#ff4fd8" stroke-width="1" stroke-dasharray="6 4"/>`;
  // safe zone: shade the 0.25in on each side of folds + panel edges
  const shade = (x) => `<rect x="${x - safe}" y="0" width="${2 * safe}" height="${PH}" fill="#ff3b30" fill-opacity=".16"/>`;
  folds.forEach((x) => { g += shade(x); g += `<line x1="${x}" y1="${-B}" x2="${x}" y2="${PH + B}" stroke="#ff3b30" stroke-width="1.6" stroke-dasharray="10 6"/>`; });
  g += `<rect x="0" y="0" width="${safe}" height="${PH}" fill="#ff3b30" fill-opacity=".16"/><rect x="${W - safe}" y="0" width="${safe}" height="${PH}" fill="#ff3b30" fill-opacity=".16"/>`;
  g += `<rect x="0" y="0" width="${W}" height="${safe}" fill="#ff3b30" fill-opacity=".16"/><rect x="0" y="${PH - safe}" width="${W}" height="${safe}" fill="#ff3b30" fill-opacity=".16"/>`;
  // panel numbers (working file only)
  const names = kind === 'outside'
    ? ['BACK COVER', 'OUTSIDE 5', 'OUTSIDE 4', 'OUTSIDE 3', 'OUTSIDE 2', 'FRONT COVER']
    : ['INSIDE 1', 'MAP', 'MAP', 'MAP', 'MAP', 'INSIDE 6'];
  const nums = kind === 'outside' ? [6, 5, 4, 3, 2, 1] : [1, 2, 3, 4, 5, 6];
  nums.forEach((n, i) => {
    const cx = i * PW + PW / 2;
    g += `<g><rect x="${cx - 70}" y="${PH - 80}" width="140" height="54" rx="6" fill="#000" fill-opacity=".78" stroke="#00d1ff"/>` +
      `<text x="${cx}" y="${PH - 53}" text-anchor="middle" font-size="26" font-weight="700" fill="#00d1ff">PANEL ${n}</text>` +
      `<text x="${cx}" y="${PH - 34}" text-anchor="middle" font-size="11" fill="#fff" letter-spacing="2">${names[i]}</text></g>`;
  });
  g += `<text x="${W / 2}" y="${-B + 8}" text-anchor="middle" font-size="9" fill="#ff4fd8">BLEED 0.125 in</text>`;
  g += `</g>`;
  return g;
}
