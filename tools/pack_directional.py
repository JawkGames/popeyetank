"""Create a directional vehicle atlas from an independently drawn source sheet.

Usage: python tools/pack_directional.py NAME SOURCE.png ROWS CELL [--row 1]
The four columns are Up, Right, Down, Left; each row is a tank health/armor
variant. No code-drawn or rotated vehicles. Components are isolated over the
whole sheet, so a cannon crossing the nominal cell boundary is not truncated.
"""
from pathlib import Path
from PIL import Image
import numpy as np
from scipy import ndimage
import argparse
p=argparse.ArgumentParser()
p.add_argument('name');p.add_argument('source',type=Path)
p.add_argument('rows',type=int);p.add_argument('cell',type=int)
p.add_argument('--row',type=int)
args=p.parse_args()
out=Path('assets/art')/(args.name+'.webp')
if args.name=='floor':
    Image.open(args.source).convert('RGB').save(out,quality=92,method=4)
    print('floor',Image.open(out).size)
    raise SystemExit
image=Image.open(args.source).convert('RGBA')
assert image.getchannel('A').getextrema()==(0,255)
pixels=np.array(image); a=pixels[:,:,3];h,w=a.shape
labels,_=ndimage.label(a>=180,structure=np.ones((3,3),np.uint8))
areas=np.bincount(labels.ravel()); boxes=ndimage.find_objects(labels)
slots={}
for token in np.argsort(areas[1:])[::-1]+1:
    if areas[token] < (w*h)/(args.rows*4*30):continue
    yy,xx=boxes[token-1]
    x=(xx.start+xx.stop)/2;y=(yy.start+yy.stop)/2
    col=min(3,int(x/(w/4)));row=min(args.rows-1,int(y/(h/args.rows)))
    assert (row,col) not in slots,(args.name,'two silhouettes',row,col)
    x0=max(0,xx.start-3);y0=max(0,yy.start-3);x1=min(w,xx.stop+3);y1=min(h,yy.stop+3)
    core=labels[y0:y1,x0:x1]==token
    raw=pixels[y0:y1,x0:x1].copy()
    d,nearest=ndimage.distance_transform_edt(~core,return_indices=True)
    fringe=(d>0)&(d<=1.5)
    raw[fringe,:3]=raw[nearest[0][fringe],nearest[1][fringe],:3]
    alpha=raw[:,:,3].astype(np.float32)
    alpha[d>1.5]=0;alpha[(~core)&(alpha<25)]=0
    raw[:,:,3]=alpha.astype(np.uint8)
    part=Image.fromarray(raw,'RGBA')
    py,px=np.nonzero(core);cx=float(np.median(px));cy=float(np.median(py))
    slots[row,col]=(part,cx,cy)
assert len(slots)==args.rows*4,(args.name,len(slots),args.rows*4)
used=range(args.rows) if args.row is None else [args.row]
selected=[slots[r,c] for r in used for c in range(4)]
cell=args.cell
reach=max(max(cx,part.width-cx,cy,part.height-cy) for part,cx,cy in selected)
k=(cell/2-10)/reach
atlas=Image.new('RGBA',(cell*4,cell*len(used)))
for i,(part,cx,cy) in enumerate(selected):
    target=part.resize((max(1,round(part.width*k)),max(1,round(part.height*k))),Image.Resampling.LANCZOS)
    x=round(cell/2-cx*k);y=round(cell/2-cy*k)
    assert 0<=x and 0<=y and x+target.width<=cell and y+target.height<=cell,(args.name,i,x,y,target.size)
    sprite=Image.new('RGBA',(cell,cell));sprite.alpha_composite(target,(x,y))
    box=sprite.getchannel('A').getbbox()
    assert box and min(box[0],box[1],cell-box[2],cell-box[3])>=4,(args.name,i,box)
    atlas.alpha_composite(sprite,((i%4)*cell,(i//4)*cell))
atlas.save(out,quality=95,method=4,exact=True)
print(args.name,atlas.size,args.source.name)
