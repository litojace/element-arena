from PIL import Image,ImageDraw,ImageFont
S='/tmp/claude-0/s/428528258689/scratchpad/'; R='/home/user/element-arena/apps/client/src/art/'
import glob
F=ImageFont.truetype(sorted(glob.glob('/usr/share/fonts/**/*Sans-Bold.ttf',recursive=True)+glob.glob('/usr/share/fonts/**/*.ttf',recursive=True))[0],30)
for n,src,crop,t in(('aurora','loading-art/startup-art-rest-aurora.webp',(130,190,760,700),'rest-aurora'),('lumiwick','raid-splash/emberwing-lower.webp',(190,50,1160,800),'Lumiwick splash')):
    a=Image.open(R+src).convert('RGB'); b=Image.open(S+f'cut/trial-{n}.png').convert('RGB'); W=1200
    h=800; ch=round(W*(crop[3]-crop[1])/(crop[2]-crop[0])); o=Image.new('RGB',(2*W+20,h+ch+150),'white'); d=ImageDraw.Draw(o)
    for i,(im,l) in enumerate(((a,f'{t}: today, in the game (ChatGPT)'),(b,f'{t}: trial by our own script, 2.0 bodies'))):
        x=i*(W+20); d.text((x+8,18),l,fill='black',font=F); o.paste(im.resize((W,h),Image.LANCZOS),(x,65)); d.text((x+8,h+82),'zoomed in',fill='black',font=F); o.paste(im.crop(crop).resize((W,ch),Image.LANCZOS),(x,h+130))
    o.save(S+f'look/sheet-{n}.jpg',quality=90); print(o.size)
