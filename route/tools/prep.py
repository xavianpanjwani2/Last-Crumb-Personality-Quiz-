# Prep: vector Xx (potrace of the user's Double X file), QR (vector), baked skyline layers.
import numpy as np, cv2, potrace, qrcode, json
from PIL import Image
A='assets/'; RED='#d83927'; GROUND=10
# ---- Xx vector -------------------------------------------------------------
a=np.array(Image.open(A+'xx-alpha-native.png')).astype(np.float32)/255
up=cv2.GaussianBlur(cv2.resize(a,None,fx=4,fy=4,interpolation=cv2.INTER_CUBIC),(0,0),1.6)
ref=up>0.5
pl=potrace.Bitmap(~ref).trace(turdsize=40,alphamax=1.0,opticurve=True,opttolerance=0.2)
d=[];xs=[];ys=[]
for c in pl:
    d.append(f"M{c.start_point.x:.2f},{c.start_point.y:.2f}")
    for s in c.segments:
        pts=[s.end_point] if not s.is_corner else [s.c,s.end_point]
        if s.is_corner: d.append(f"L{s.c.x:.2f},{s.c.y:.2f}L{s.end_point.x:.2f},{s.end_point.y:.2f}")
        else:
            d.append(f"C{s.c1.x:.2f},{s.c1.y:.2f} {s.c2.x:.2f},{s.c2.y:.2f} {s.end_point.x:.2f},{s.end_point.y:.2f}"); pts+=[s.c1,s.c2]
        for p in pts: xs.append(p.x); ys.append(p.y)
    d.append("Z")
x0,x1,y0,y1=min(xs),max(xs),min(ys),max(ys); print('Xx bbox',x0,y0,x1,y1,'aspect',(x1-x0)/(y1-y0))
vb=f"{x0:.1f} {y0:.1f} {x1-x0:.1f} {y1-y0:.1f}"
json.dump({'d':''.join(d),'vb':vb,'w':x1-x0,'h':y1-y0},open(A+'xx.json','w'))
open(A+'xx-mark.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}"><path fill="{RED}" fill-rule="evenodd" d="{"".join(d)}"/></svg>')
# ---- QR (vector, 4-module quiet zone) --------------------------------------
URL='https://last-crumb-which-crumb.vercel.app/quiz'
q=qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M,box_size=1,border=0); q.add_data(URL); q.make(fit=True)
m=q.get_matrix(); n=len(m); print('QR modules',n,'version',q.version)
rects=''.join(f"M{x+4},{y+4}h1v1h-1z" for y,r in enumerate(m) for x,v in enumerate(r) if v)
tot=n+8
open(A+'qr.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {tot} {tot}" shape-rendering="crispEdges"><rect width="{tot}" height="{tot}" fill="#fff"/><path fill="#0A0A0A" d="{rects}"/></svg>')
json.dump({'n':tot},open(A+'qr.json','w'))
# ---- baked raster layers: blend black onto the page ground so edges vanish ---
def bake(im):
    f=np.asarray(im.convert('RGB')).astype(np.float32)
    return Image.fromarray(np.clip(f*(1-GROUND/255)+GROUND,0,255).astype(np.uint8))
s1=Image.open('../map/assets/skyline-1.png'); s2=Image.open('../map/assets/skyline-2.png')
# panorama: skyline-1 from src x=119 (hidden by cover panel otherwise) full width; uniform scale only
pano=s1.crop((119,0,2560,1440)); pano.save(A+'pano-src.png')
# cover landmark: skyline-2 x860..2560 (1700px = 300ppi at 5.667in), y380..1330
cov=s2.crop((860,380,2560,1330)); bake(cov).save(A+'cover-landmark.png')
print('pano',pano.size,'cover',cov.size)
