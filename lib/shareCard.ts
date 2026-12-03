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

  ctx.fillStyle = '#0a0a0a';
  ctx.fillRect(0, 0, W, H);
  const bg = ctx.createRadialGradient(W / 2, 640, 80, W / 2, 640, 760);
  bg.addColorStop(0, '#2a1410');
  bg.addColorStop(1, '#0a0a0a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(201,164,92,.55)';
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 36, W - 72, H - 72);

  // band 1: logo + case label (y 70-190)
  try {
    const logo = await loadImg('/case/logo.webp');
    const lh = 64, lw = (logo.width / logo.height) * lh;
    ctx.drawImage(logo, (W - lw) / 2, 78, lw, lh);
  } catch { /* ignore */ }
  ctx.fillStyle = '#c9a45c';
  ctx.font = '500 26px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('C A S E   C L O S E D', W / 2, 190);

  // band 2: cookie on tile (y 230-740)
  const tile = 470;
  const tx = (W - tile) / 2, ty = 230;
  ctx.save();
  ctx.translate(W / 2, ty + tile / 2);
  ctx.rotate((-2.5 * Math.PI) / 180);
  ctx.fillStyle = '#f1e7d0';
  ctx.fillRect(-tile / 2 - 22, -tile / 2 - 22, tile + 44, tile + 92);
  ctx.fillStyle = '#16110d';
  ctx.fillRect(-tile / 2, -tile / 2, tile, tile);
  try {
    const img = await loadImg(cookie.img);
    ctx.drawImage(img, -tile / 2 + 24, -tile / 2 + 24, tile - 48, tile - 48);
  } catch { /* ignore */ }
  ctx.fillStyle = '#3a2f22';
  ctx.font = '500 22px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(cookie.flavor.toUpperCase(), 0, tile / 2 + 44);
  ctx.restore();

  // band 3: name (y 800+)
  ctx.fillStyle = '#b8b2a8';
  ctx.font = '500 26px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('Y O U   A R E', W / 2, 835);
  ctx.fillStyle = '#f5f1ea';
  ctx.font = '900 104px "Inter Tight", Arial Black, sans-serif';
  const end1 = wrap(ctx, result.name.toUpperCase(), W / 2, 945, W - 160, 104);
  ctx.fillStyle = '#e8503a';
  ctx.font = 'italic 400 44px "Source Serif 4", Georgia, serif';
  const end2 = wrap(ctx, result.short, W / 2, end1 + 18, W - 220, 54);

  // band 4: match
  ctx.fillStyle = '#f5f1ea';
  ctx.font = '600 38px "Inter Tight", Arial, sans-serif';
  wrap(ctx, `Your match: ${cookie.name}`, W / 2, Math.max(end2 + 30, 1170), W - 160, 46);

  // footer
  ctx.fillStyle = '#c9a45c';
  ctx.font = '500 26px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`WHICH CRUMB ARE YOU?  ·  ${COPY.tagline.toUpperCase()}`, W / 2, H - 78);
  return cv;
}
