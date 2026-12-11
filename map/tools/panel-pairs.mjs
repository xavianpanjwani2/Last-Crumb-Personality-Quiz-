// node tools/panel-pairs.mjs → out/panel-pairs/*.png (two panels at a time, trimmed, ~290 dpi)
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
import { SHEET } from '../src/data.mjs';
const here = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire((process.env.NODE_PATH || '/opt/node22/lib/node_modules').split(':')[0] + '/_.js');
const { chromium } = require('playwright');
const { panelW: PW, panelH: PH, bleed: B, W } = SHEET;
const dir = path.join(here, 'out', 'panel-pairs'); fs.mkdirSync(dir, { recursive: true });
const U = 0.96; // 1 unit (0.01 in) = 0.96 css px
const sides = {
  outside: ['back cover + panel 5', 'panels 4 + 3', 'panel 2 + front cover'],
  inside: ['panels 1 + 2', 'panels 3 + 4', 'panels 5 + 6'],
};
const browser = await chromium.launch();
for (const [side, names] of Object.entries(sides)) {
  const ctx = await browser.newContext({ viewport: { width: Math.round((W + 2 * B) * U), height: Math.round((PH + 2 * B) * U) }, deviceScaleFactor: 3 });
  const p = await ctx.newPage();
  await p.goto('file://' + path.join(here, 'out', `${side}.html`));
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
  for (let i = 0; i < 3; i++) {
    const x0 = i * 2 * PW;
    const file = `${side === 'outside' ? 'OUTSIDE' : 'INSIDE'}-${i + 1}of3-${names[i].replace(/[^a-z0-9]+/gi, '-')}.png`;
    await p.screenshot({ path: path.join(dir, file), clip: { x: (B + x0) * U, y: B * U, width: 2 * PW * U, height: PH * U } });
    console.log(file);
  }
  await ctx.close();
}
await browser.close(); console.log('FINISHED');
