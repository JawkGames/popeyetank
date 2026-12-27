"""Pack the original generated sprite sheets. Crop/resize only; no procedural art."""
from PIL import Image, ImageEnhance
from pathlib import Path
import sys
src=Path(sys.argv[1]);out=Path('assets/art');out.mkdir(exist_ok=True)
SHEETS={
'roster':('exec-e477a9dc-cdf9-4107-892d-edc2b9adef51.png',4,3),
'bosses':('exec-525f0232-484d-4b01-8a02-4725611f4b0e.png',3,3),
'terrain':('exec-498a114d-3adf-4d8c-baab-1e2013f3f934.png',4,4),
'bonus':('exec-4404394b-e307-44a9-a0b2-1afaf91c71b7.png',4,4),
'controls':('exec-8ea8850f-9267-4a79-868a-0716c9e83098.png',4,4)}
for name,(filename,cols,rows) in SHEETS.items():
    sheet=Image.open(src/filename).convert('RGBA');print(name,sheet.size,sheet.getchannel('A').getextrema(),flush=True)
    assert sheet.getchannel('A').getextrema()==(0,255)
    atlas=Image.new('RGBA',(cols*192,rows*192))
    for i in range(cols*rows):
        y,x=divmod(i,cols)
        part=sheet.crop((round(x*sheet.width/cols),round(y*sheet.height/rows),round((x+1)*sheet.width/cols),round((y+1)*sheet.height/rows)))
        # Extract the real alpha asset from its cell; preserve antialiasing.
        threshold=120 if name=='terrain' and i<8 else 18
        box=part.getchannel('A').point(lambda a:255 if a>=threshold else 0).getbbox()
        assert box
        part=part.crop(box)
        if name=='terrain' and i in (8,9):part=part.rotate(90,expand=True)
        space=192 if name=='terrain' and i<8 else 180
        if name=='terrain' and i<8:
            part=part.resize((192,192),Image.Resampling.LANCZOS)
        else:
            part.thumbnail((space,space),Image.Resampling.LANCZOS)
        item=Image.new('RGBA',(192,192));item.alpha_composite(part,((192-part.width)//2,(192-part.height)//2))
        atlas.alpha_composite(item,(x*192,y*192))
    atlas.save(out/(name+'.webp'),quality=92,method=4)

cover=Image.open(src/'exec-2a1df4e5-096d-43f9-89ae-0432c97d6099.png').convert('RGB')
cover.resize((1280,720),Image.Resampling.LANCZOS).save(out/'cover.webp',quality=92)
terrain=Image.open(out/'terrain.webp').convert('RGB')
wood=terrain.crop((618,198,724,246)).resize((256,96),Image.Resampling.LANCZOS)
wood=ImageEnhance.Brightness(ImageEnhance.Color(wood).enhance(.65)).enhance(.58)
wood.save(out/'floor.webp',quality=90)
