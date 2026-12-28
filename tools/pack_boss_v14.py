"""Pack the two independently illustrated new boss atlases and separate VFX.
North frames are separately painted corrections, not rotated vehicle pixels.
Usage: python tools/pack_boss_v14.py <north.png> <effects.png>
Run existing pack_directional.py for bossFrost/bossPhantom first.
"""
from PIL import Image
from scipy import ndimage
import numpy as np
from pathlib import Path
import sys
north=Image.open(sys.argv[1]).convert('RGBA')
fx=Image.open(sys.argv[2]).convert('RGBA')
out=Path('assets/art')
def isolate(im):
    raw=np.array(im); alpha=raw[:,:,3]
    labels,_=ndimage.label(alpha>=180,structure=np.ones((3,3),np.uint8))
    counts=np.bincount(labels.ravel());counts[0]=0
    core=labels==counts.argmax();assert core.sum()>2000
    d=ndimage.distance_transform_edt(~core)
    alpha[(d>1.5)|(alpha<25)]=0
    raw[:,:,3]=alpha
    part=Image.fromarray(raw,'RGBA');return part.crop(part.getchannel('A').getbbox())
for row,name in enumerate([] if '--effects-only' in sys.argv else ['bossFrost','bossPhantom']):
    im=Image.open(out/(name+'.webp')).convert('RGBA'); cell=im.width//4
    cw,ch=north.width//3,north.height//2
    for phase in range(3):
        src=isolate(north.crop((phase*cw,row*ch,(phase+1)*cw,(row+1)*ch)))
        down=im.crop((2*cell,phase*cell,3*cell,(phase+1)*cell))
        box=down.getchannel('A').getbbox();target=max(box[2]-box[0],box[3]-box[1])
        src.thumbnail((min(target,cell-20),min(target,cell-20)),Image.Resampling.LANCZOS)
        frame=Image.new('RGBA',(cell,cell));frame.alpha_composite(src,((cell-src.width)//2,(cell-src.height)//2))
        im.paste(frame,(0,phase*cell))
    im.save(out/(name+'.webp'),quality=95,method=4,exact=True)
# Preserve true partial alpha. Smoothly fade at source-cell edges to ensure
# neighbouring effects never leak into the isolated frame.
n=384;sheet=Image.new('RGBA',(2*n,2*n))
for i in range(4):
    col,row=i%2,i//2
    x0,x1=round(col*fx.width/2),round((col+1)*fx.width/2)
    y0,y1=round(row*fx.height/2),round((row+1)*fx.height/2)
    part=fx.crop((x0,y0,x1,y1));a=np.asarray(part).copy()
    h,w=a.shape[:2];yy,xx=np.ogrid[:h,:w]
    edge=np.minimum(np.minimum(xx,w-1-xx),np.minimum(yy,h-1-yy));fade=np.clip(edge/24,0,1)
    alpha=a[:,:,3].astype(float)*fade
    alpha[alpha<9]=0
    # Rings have deliberately transparent centers. Remove faint residual
    # generator haze in the central opening without affecting the artwork.
    if i in (0,2):
        rad=np.sqrt(((xx-(w-1)/2)/(w/2))**2+((yy-(h-1)/2)/(h/2))**2)
        alpha*=np.clip((rad-.23)/.13,0,1)
    labels,_=ndimage.label(alpha>=55,structure=np.ones((3,3),np.uint8))
    counts=np.bincount(labels.ravel());counts[0]=0
    core=labels==counts.argmax()
    distance=ndimage.distance_transform_edt(~core)
    alpha*=np.clip((14-distance)/8,0,1)
    alpha[alpha<9]=0
    a[:,:,3]=alpha.astype('uint8');part=Image.fromarray(a,'RGBA')
    part.thumbnail((n-12,n-12),Image.Resampling.LANCZOS)
    sheet.alpha_composite(part,(col*n+(n-part.width)//2,row*n+(n-part.height)//2))
sheet.save(out/'weather.webp',quality=92,method=4,exact=True)
for name in ['bossFrost','bossPhantom','weather']:
    p=out/(name+'.webp');im=Image.open(p);print(name,im.size,p.stat().st_size)
