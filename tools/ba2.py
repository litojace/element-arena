"""Before (28773d1bb) and now, side by side: ba2.py <language> <out> <page number>…"""
import io,subprocess,glob,sys
from PIL import Image,ImageDraw,ImageFont
S='/tmp/claude-0/s/602880262297/scratchpad/'; P=S+'pics/'; F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',22)
l,out,*ns=sys.argv[1:]; W,H=780,438; cells=[]
for n in ns:
    f=glob.glob(f'{P}pages-{l}/667x375/{int(n):02d}-*.webp')[0]; r=f[len(P):]
    o=Image.open(io.BytesIO(subprocess.check_output(['git','-C',P,'show','3b5c8aa36b:'+r]))).convert('RGB')
    c=Image.new('RGB',(2*W+6,H+30),'white'); ImageDraw.Draw(c).text((6,3),r.split('/')[-1][:-5]+'   (before | now)',fill='black',font=F)
    c.paste(o.resize((W,H),Image.LANCZOS),(0,30)); c.paste(Image.open(f).convert('RGB').resize((W,H),Image.LANCZOS),(W+6,30)); cells.append(c)
o=Image.new('RGB',(cells[0].width,len(cells)*(H+36)),'white')
for i,c in enumerate(cells): o.paste(c,(0,i*(H+36)))
o.save(out,quality=88)
