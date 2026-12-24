# strips-out.py: film/strips -> shots/22-strips/<lang>/<reading order>-<comic>-<n>.webp
import glob,os,re
from PIL import Image
S='/tmp/claude-0/s/273782550769/scratchpad'
O='opening row gardener maze wick wick-lit teahouse workshop back-on hint roof gate gate-held yard shadow boat yawn'.split()
n=0
for f in sorted(glob.glob(S+'/film/strips/*.jpg')):
    c,l,k=re.match(r'ch3\.(.+)-(vi|en)-844x390-strip-(\d+)\.jpg',os.path.basename(f)).groups()
    d=f'{S}/shots/22-strips/{l}'; os.makedirs(d,exist_ok=True)
    Image.open(f).save(f'{d}/{O.index(c)+1:02d}-{c}-{int(k)}.webp',quality=78,method=4); n+=1
print(n)
