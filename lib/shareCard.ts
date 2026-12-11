import { COPY, type Cookie, type Result } from './content';

function loadImg(src: string): Promise<HTMLImageElement> {
  return new Promise((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = src;
  });
}

function wrap(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxW: number, lh: number, center = true) {
  const words = text.split(' ');
  let line = '';
  const lines: string[] = [];
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  lines.push(line);
  ctx.textAlign = center ? 'center' : 'left';
  lines.forEach((l, i) => ctx.fillText(l, x, y + i * lh));
  return y + lines.length * lh;
}

// Draws the 1080x1350 share card. Every block gets its own band so nothing overlaps.
export async function drawShareCard(result: Result, cookie: Cookie): Promise<HTMLCanvasElement> {
  const W = 1080, H = 1350;
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const ctx = cv.getContext('2d')!;
  try {
    await Promise.all([
      document.fonts.load('900 80px "Inter Tight"'),
      document.fonts.load('italic 400 40px "Source Serif 4"'),
      document.fonts.load('500 28px "IBM Plex Mono"'),
    ]);
  } catch { /* fall back to system fonts */ }

  // ground + case-file art, darkened so nothing competes with the type
  ctx.fillStyle = '#0a0a0a';
  ctx.fillRect(0, 0, W, H);
  try {
    const art = await loadImg('/case/bg.jpg');
    const sc = Math.max(W / art.width, H / art.height);
    ctx.globalAlpha = 0.55;
    ctx.drawImage(art, (W - art.width * sc) / 2, 0, art.width * sc, art.height * sc);
    ctx.globalAlpha = 1;
  } catch { /* ignore */ }
  const shade = ctx.createLinearGradient(0, 0, 0, H);
  shade.addColorStop(0, 'rgba(10,10,10,.78)');
  shade.addColorStop(0.45, 'rgba(10,10,10,.55)');
  shade.addColorStop(1, 'rgba(10,10,10,.96)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(W / 2, 560, 60, W / 2, 560, 640);
  glow.addColorStop(0, 'rgba(232,80,58,.28)');
  glow.addColorStop(1, 'rgba(232,80,58,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);
  const vig = ctx.createRadialGradient(W / 2, H / 2, 380, W / 2, H / 2, 900);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,.6)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(201,164,92,.55)';
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 36, W - 72, H - 72);
  ctx.strokeStyle = 'rgba(201,164,92,.22)';
  ctx.lineWidth = 1;
  ctx.strokeRect(52, 52, W - 104, H - 104);

  // band 1: logo + file label (y 80-200)
  try {
    const logo = await loadImg('/case/logo.webp');
    const lh = 60, lw = (logo.width / logo.height) * lh;
    ctx.drawImage(logo, (W - lw) / 2, 84, lw, lh);
  } catch { /* ignore */ }
  ctx.fillStyle = '#c9a45c';
  ctx.font = '500 24px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`${COPY.caseNumber}  ·  CLASSIFIED`, W / 2, 190);

  // band 2: polaroid with the evidence (y 230-800). The stamp overlaps only the polaroid corner, by design.
  const tile = 460;
  const ty = 262;
  ctx.save();
  ctx.translate(W / 2, ty + tile / 2 + 20);
  ctx.rotate((-2.5 * Math.PI) / 180);
  ctx.shadowColor = 'rgba(0,0,0,.65)';
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 18;
  ctx.fillStyle = '#f1e7d0';
  ctx.fillRect(-tile / 2 - 24, -tile / 2 - 24, tile + 48, tile + 108);
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = 'rgba(201,164,92,.75)';
  ctx.fillRect(-90, -tile / 2 - 40, 180, 40);
  const bgT = ctx.createRadialGradient(0, -40, 20, 0, 0, tile * 0.7);
  bgT.addColorStop(0, '#2a1d14');
  bgT.addColorStop(1, '#120d09');
  ctx.fillStyle = bgT;
  ctx.fillRect(-tile / 2, -tile / 2, tile, tile);
  try {
    const img = await loadImg(cookie.img);
    ctx.drawImage(img, -tile / 2 + 24, -tile / 2 + 24, tile - 48, tile - 48);
  } catch { /* ignore */ }
  ctx.fillStyle = '#3a2f22';
  ctx.font = '500 21px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`EXxquisite  ·  ${cookie.flavor.toUpperCase()}`, 0, tile / 2 + 50);
  ctx.font = 'italic 400 26px "Source Serif 4", Georgia, serif';
  ctx.fillText(cookie.name, 0, tile / 2 + 77);
  // red stamp over the polaroid's upper-right corner
  ctx.save();
  ctx.translate(tile / 2 - 70, -tile / 2 + 60);
  ctx.rotate((14 * Math.PI) / 180);
  ctx.strokeStyle = '#da2f20';
  ctx.fillStyle = 'rgba(10,10,10,.55)';
  ctx.lineWidth = 6;
  ctx.fillRect(-120, -34, 240, 68);
  ctx.strokeRect(-120, -34, 240, 68);
  ctx.fillStyle = '#da2f20';
  ctx.font = '900 34px "Inter Tight", Arial Black, sans-serif';
  ctx.fillText('CASE CLOSED', 0, 12);
  ctx.restore();
  ctx.restore();

  // band 3: name (y 860+)
  ctx.fillStyle = '#b8b2a8';
  ctx.font = '500 24px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('Y O U   A R E', W / 2, 905);
  ctx.fillStyle = '#f5f1ea';
  let fs = 112;
  do { ctx.font = `900 ${fs}px "Inter Tight", Arial Black, sans-serif`; fs -= 4; } while (ctx.measureText(result.name.toUpperCase()).width > W - 140 && fs > 48);
  const end1 = wrap(ctx, result.name.toUpperCase(), W / 2, 1015, W - 140, 108);
  ctx.fillStyle = '#e8503a';
  ctx.font = 'italic 400 44px "Source Serif 4", Georgia, serif';
  const end2 = wrap(ctx, result.short, W / 2, end1 + 10, W - 200, 52);

  // footer (own band)
  ctx.fillStyle = '#c9a45c';
  ctx.font = '500 24px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(COPY.tagline.toUpperCase(), W / 2, H - 70);
  // "THE [approved Xx mark] FACTOR" lockup. The Xx is the approved artwork, never typed.
  try {
    const mark = await loadImg('/case/mark-xx.svg');
    const mh = 40, mw = (55 / 36) * mh, gap = 14;
    ctx.font = '900 34px "Inter Tight", Arial Black, sans-serif';
    ctx.fillStyle = '#f5f1ea';
    const w1 = ctx.measureText('THE').width, w2 = ctx.measureText('FACTOR').width;
    const x0 = (W - (w1 + gap + mw + gap + w2)) / 2, by = H - 128;
    ctx.textAlign = 'left';
    ctx.fillText('THE', x0, by);
    ctx.drawImage(mark, x0 + w1 + gap, by - mh + 6, mw, mh);
    ctx.fillText('FACTOR', x0 + w1 + gap + mw + gap, by);
    ctx.textAlign = 'center';
  } catch { /* ignore */ }
  void end2;
  return cv;
}
