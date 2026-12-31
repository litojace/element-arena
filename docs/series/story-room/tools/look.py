"""Shows each find of blink.py: the picture before, first, last, after. look.py finds.txt out-prefix how-many"""
import sys,re,subprocess
from PIL import Image,ImageDraw
f=None;R=[]
N=int(sys.argv[3]);k=0
for l in open(sys.argv[1]):
  m=re.match(r'(\S+\.mp4) ',l)
  if m: f=m[1];k=0;continue
  m=re.match(r'\s+([\d.]+)s for (\d) at (\d+),(\d+) (\d+)x(\d+)',l)
  if m and k<N: k+=1;R.append((f,float(m[1]),*map(int,m.groups()[1:])))
def grab(f,i,x,y):
  half=f.startswith('ba')
  vf=f"select=eq(n\\,{i}),"+('crop=540:960:540:0,' if half else 'scale=540:960,')+f'crop=140:110:{x}:{y},scale=280:220'
  p=subprocess.run(['ffmpeg','-v','error','-i',f,'-vf',vf,'-frames:v','1','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
  return Image.frombytes('RGB',(280,220),p)
from concurrent.futures import ThreadPoolExecutor
def row(r):
  f,t,n,x,y,w,h=r;i=round(t*30);cx=min(max(0,x+w//2-70),400);cy=min(max(0,y+h//2-55),850)
  o=Image.new('RGB',(1130,220))
  for j,q in enumerate((i-1,i,i+n-1,i+n)):o.paste(grab(f,q,cx,cy),(j*280,0))
  ImageDraw.Draw(o).text((4,4),f'{f[:9]} {t} n{n}',fill=(255,0,255));return o
with ThreadPoolExecutor(4) as e: P=list(e.map(row,R))
for s in range(0,len(P),20):
  o=Image.new('RGB',(2260,2200))
  for j,p in enumerate(P[s:s+20]): o.paste(p,(j%2*1130,j//2*220))
  o.save(f'{sys.argv[2]}{s//20}.jpg')
print(len(P))
