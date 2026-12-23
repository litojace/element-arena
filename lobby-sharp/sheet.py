from PIL import Image, ImageDraw
import json,sys,numpy as np
D={'ipad13':2,'ipad11':2,'promax':3,'iphone16':3,'se':2}
def lap(im):
  a=np.asarray(im.convert('L'),float); return np.abs(4*a[1:-1,1:-1]-a[:-2,1:-1]-a[2:,1:-1]-a[1:-1,:-2]-a[1:-1,2:]).mean()
rows=[]
for d,r in D.items():
  cells=[];m=[]
  for v in('pic-main','pic-new'):
    im=Image.open(f'{v}/{d}.png').convert('RGB')
    for k in('champ','pet'):
      j=json.load(open(f'{v}/{d}-{k}.json')); x,y,w,h=j['b']
      if k=='champ': # face: framing x center, head
        s=min(w/650,h/825); cx=x+w/2; cy=y+h/2+( (225-250-0)*0 ); fy=y+(h-825*s)/2+(265+215)*s; q=46*s*1.0; box=[cx-q,fy-q,cx+q,fy+q]
      else: q=w*.13; cx=x+w/2; cy=y+h*.60; box=[cx-q,cy-q,cx+q,cy+q]
      c=im.crop([round(b*r) for b in box]); m.append(lap(c)); cells.append(c.resize((420,420),0))
  o=Image.new('RGB',(4*430,450),'white')
  for i,c in enumerate(cells): o.paste(c,(i*430,30))
  ImageDraw.Draw(o).text((6,8),f'{d}:  champion MAIN | pet MAIN | champion NEW | pet NEW   edge strength '+' '.join(f'{v:.1f}' for v in m),fill='black'); rows.append(o); print(d,[round(v,1) for v in m])
S=Image.new('RGB',(1720,450*5),'white'); [S.paste(o,(0,450*i)) for i,o in enumerate(rows)]; S.save('sharp-sheet.png')
