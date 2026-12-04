# Pre-blends the two engraved skylines (crossfade + top fade) into ONE flat image,
# so the print PDF needs no SVG masks (masks break in many PDF viewers).
# usage: python3 -I tools/composite-skyline.py   (run from map/)
from PIL import Image
import numpy as np
PX = 3                       # pixels per unit (300 dpi)
W, H = 1720, 533             # region x 425..2145, y 330..863 (units)
def load(p, w_u, h_u):
    return np.asarray(Image.open(p).convert('RGB').resize((round(w_u*PX), round(h_u*PX)), Image.LANCZOS), dtype=np.float32)/255
A = load('assets/skyline-1.png', 946, 532); B = load('assets/skyline-2.png', 946, 532)
cw, ch = W*PX, H*PX
canvas = np.zeros((ch, cw, 3), np.float32)
def place(img, x_u):
    out = np.zeros_like(canvas); x0 = round(x_u*PX); h, w = img.shape[:2]
    xe = min(cw, x0+w); out[:h, x0:xe] = img[:ch if h > ch else h, :xe-x0][:ch]; return out
xs = (np.arange(cw)/PX + 425)                      # sheet x in units
wA = np.clip((1371 - xs)/(1371 - (425 + .72*946)), 0, 1)       # A fades out 1106 -> 1371
wB = np.clip((xs - 1271)/((1271 + .28*946) - 1271), 0, 1)      # B fades in 1271 -> 1536
Ap = place(A, 0); Bp = place(B, 1271-425)
Ap *= wA[None, :, None]; Bp_w = wB[None, :, None]
out = Bp*Bp_w + Ap*(1 - Bp_w)
ys = (np.arange(ch)/PX)/540                        # top fade over first 22% of a 540-unit mask
top = np.clip(ys/.22, 0, 1)[:, None, None]
out *= top
bg = 10/255                       # sheet ground is #0A0A0A: lift the blacks so there is no visible box
out = bg + out*(1 - bg)
Image.fromarray((np.clip(out, 0, 1)*255).astype(np.uint8)).save('assets/skyline-composite.jpg', quality=92, subsampling=0)
print('wrote assets/skyline-composite.jpg', cw, ch)
