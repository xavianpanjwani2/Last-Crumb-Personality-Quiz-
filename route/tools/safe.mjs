import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)(process.env.PW_PATH);
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1632, height: 1056 } });
await p.goto('file://' + process.cwd() + '/xx-route-print.html'); await p.evaluate(() => document.fonts.ready);
const bad = await p.evaluate(() => {
  const out = []; const W = 1632, H = 1056, S = 24, creases = [544, 1088];
  for (const el of document.querySelectorAll('.page')) {
    const pr = el.getBoundingClientRect();
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let n; while ((n = walker.nextNode())) {
      if (!n.textContent.trim()) continue;
      const r = document.createRange(); r.selectNodeContents(n);
      for (const q of r.getClientRects()) {
        const x0 = q.left - pr.left, x1 = q.right - pr.left, y0 = q.top - pr.top, y1 = q.bottom - pr.top;
        const hit = x0 < S || x1 > W - S || y0 < S || y1 > H - S || creases.some(c => x1 > c - S && x0 < c + S);
        if (hit) out.push([el.id, n.textContent.trim().slice(0, 40), Math.round(x0), Math.round(x1), Math.round(y0), Math.round(y1)]);
      }
    }
  }
  return out;
});
console.log(bad.length ? bad : 'all text clear of creases (±0.25in) and trim (0.25in)');
await b.close();
