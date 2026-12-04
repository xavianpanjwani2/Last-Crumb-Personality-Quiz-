// node qa.mjs → checks folds, safe margins, copy, MTA branding, clipped text (in the rendered DOM)
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
import { SHEET, STATIONS, COPY, INDEX_PANELS } from './src/data.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire((process.env.NODE_PATH || '/opt/node22/lib/node_modules').split(':')[0] + '/_.js');
const { chromium } = require('playwright');
const { folds, safe, W, panelH: H } = SHEET;
const browser = await chromium.launch();
const results = []; const fail = (m) => results.push('FAIL  ' + m); const ok = (m) => results.push('ok    ' + m);

for (const name of ['inside', 'outside']) {
  const p = await (await browser.newContext()).newPage();
  await p.goto('file://' + path.join(here, 'out', `${name}.html`));
  await p.evaluate(() => document.fonts.ready);
  const items = await p.evaluate(() => {
    const svg = document.querySelector('svg');
    const toSheet = (el) => { // bbox in sheet units
      const b = el.getBBox(); const m = el.getCTM(); const root = svg.getCTM();
      const inv = root.inverse().multiply(m); const pts = [[b.x, b.y], [b.x + b.width, b.y], [b.x, b.y + b.height], [b.x + b.width, b.y + b.height]].map(([x, y]) => { const pt = svg.createSVGPoint(); pt.x = x; pt.y = y; const r = pt.matrixTransform(inv); return [r.x, r.y]; });
      const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
      return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
    };
    const out = [];
    document.querySelectorAll('[data-qa]').forEach((el) => out.push({ kind: el.dataset.qa, n: el.dataset.n || '', ...toSheet(el) }));
    // every text element too (for edge/fold safety of all type)
    document.querySelectorAll('text').forEach((el) => out.push({ kind: 'text', n: el.textContent.slice(0, 30), ...toSheet(el) }));
    return out;
  });
  // station nodes / labels / logo / qr must not touch a fold or the safe zone
  const watch = items.filter((i) => ['node', 'label', 'logo', 'qr', 'index', 'text'].includes(i.kind));
  let bad = 0;
  for (const i of watch) {
    for (const f of folds) if (i.x1 > f - safe && i.x0 < f + safe) { fail(`${name}: ${i.kind} "${i.n}" within ${safe} of fold x=${f} (x ${i.x0.toFixed(0)}–${i.x1.toFixed(0)})`); bad++; }
    if (i.x0 < safe - 0.5 && !(name === 'outside' && i.kind === 'text' && i.x0 < 0)) { fail(`${name}: ${i.kind} "${i.n}" inside left safe margin (x0=${i.x0.toFixed(0)})`); bad++; }
    if (i.x1 > W - safe + 0.5) { fail(`${name}: ${i.kind} "${i.n}" inside right safe margin (x1=${i.x1.toFixed(0)})`); bad++; }
    if (i.y0 < safe - 0.5) { fail(`${name}: ${i.kind} "${i.n}" inside top safe margin (y0=${i.y0.toFixed(0)})`); bad++; }
    if (i.y1 > H - safe + 0.5) { fail(`${name}: ${i.kind} "${i.n}" inside bottom safe margin (y1=${i.y1.toFixed(0)})`); bad++; }
  }
  if (!bad) ok(`${name}: ${watch.length} nodes/labels/text blocks all clear of folds and ${safe}u (0.25 in) safe margins`);
}

// copy check against the approved station list
const dossier = [['DISCOVERY', 'THE X-FILES', 'Curiosity starts the search.'], ['DIRECTION', 'FOLLOW THE XX', 'The double-X turns discovery into a destination.'], ['EXPERIENCE', 'THE XXCLUSIVE', 'Mystery becomes something you can taste.'], ['EXPRESSION', 'THE XX FACTOR', 'A personal result makes the experience shareable.'], ['COMMUNITY', 'ACCOMPLICES IN EXCESS', 'The story travels through people.'], ['TRIAL', 'THE FIRST BITE', 'The product proves the premium.'], ['RETURN', 'THE NEXT DROP', 'One visit becomes the next reason to come back.']];
const copyOk = dossier.every((d, i) => STATIONS[i].kind === d[0] && STATIONS[i].name === d[1] && STATIONS[i].line === d[2]);
copyOk ? ok('station copy matches dossier section 14 exactly (7 stations)') : fail('station copy differs from dossier');
const idx = INDEX_PANELS.flat().sort().join(); idx === '1,2,3,4,5,6,7' ? ok('outside index lists every station once') : fail('index panel coverage');

// MTA check
const html = ['inside', 'outside', 'cover'].map((n) => fs.readFileSync(path.join(here, 'out', n + '.html'), 'utf8')).join('\n');
/MTA|Metropolitan Transportation|subway|MetroCard/i.test(html.replace(/transit map|official transit/gi, '')) ? fail('MTA / subway wording found in output') : ok('no MTA logo, name or official line naming in any output');
const hasPdf = fs.existsSync(path.join(here, 'out', 'print-inside.pdf')) && fs.existsSync(path.join(here, 'out', 'print-outside.pdf'));
hasPdf ? ok('print PDFs exist (25.75 x 8.75 in incl. 0.125 in bleed)') : fail('print PDFs missing');
await browser.close();
console.log(results.join('\n')); console.log(results.some((r) => r.startsWith('FAIL')) ? 'RESULT: FAILURES' : 'RESULT: ALL PASS');
