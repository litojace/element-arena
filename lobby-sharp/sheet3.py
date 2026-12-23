from PIL import Image, ImageDraw
import json
D=[('ipad13','iPad Pro 13"',2),('ipad11','iPad 11"',2),('promax','iPhone 17 Pro Max',3),('iphone16','iPhone 16',3),('se','iPhone SE',2)]
N=130; Z=3; W=N*Z; S=Image.new('RGB',(4*(W+10)+10,5*(W+34)+30),'white'); g=ImageDraw.Draw(S)
for i,t in enumerate(('MAIN: champion','MAIN: pet','NEW: champion','NEW: pet')): g.text((14+i*(W+10),8),t,fill='black')
for r,(d,name,q) in enumerate(D):
  y0=30+r*(W+34); g.text((14,y0),f'{name}, {q}x screen; each square is {N} screen pixels, enlarged 3x',fill='black')
  for i,(v,k) in enumerate((('pic-main','champ'),('pic-main','pet'),('pic-new','champ'),('pic-new','pet'))):
    j=json.load(open(f'{v}/{d}-{k}.json')); x,y,w,h=j['b']; im=Image.open(f'{v}/{d}.png').convert('RGB')
    if k=='champ': s=min(w/650,h/825); cx,cy=x+w/2,y+(h-825*s)/2+(265+215)*s
    else: cx,cy=x+w/2,y+h*.60
    c=im.crop([round(cx*q-N/2),round(cy*q-N/2),round(cx*q-N/2)+N,round(cy*q-N/2)+N]).resize((W,W),0); S.paste(c,(14+i*(W+10),y0+18))
S.save('crops-3x.png'); print(S.size)
