"""sheets.py <comic> <lang>: a clip's frames 0.2 s apart -> film/sheets/<comic>-<lang>-<n>.jpg, 5 across, 7 down."""
import subprocess as sp,sys,os,glob
from PIL import Image,ImageDraw
S='/tmp/claude-0/s/273782550769/scratchpad/film'; c,l=sys.argv[1:3]; d=f'{S}/frames/{c}-{l}'; os.makedirs(d,exist_ok=True); os.makedirs(S+'/sheets',exist_ok=True)
for f in glob.glob(d+'/*'): os.remove(f)
sp.check_call(['ffmpeg','-v','error','-i',f'{S}/clips/ch3.{c}-{l}-844x390.mp4','-vf','fps=5,scale=560:-2',d+'/%04d.png'])
fs=sorted(glob.glob(d+'/*.png')); w,h=Image.open(fs[0]).size
for n in range(0,len(fs),35):
    part=fs[n:n+35]; o=Image.new('RGB',(w*5,h*-(-len(part)//5)))
    for i,f in enumerate(part):
        m=Image.open(f).convert('RGB'); ImageDraw.Draw(m).text((w//2,4),f'{(n+i)/5:.1f}s',fill=(200,0,0)); o.paste(m,(i%5*w,i//5*h))
    o.save(f'{S}/sheets/{c}-{l}-{n//35+1}.jpg',quality=85)
print(c,l,len(fs))
