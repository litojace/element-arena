"""All of the chapter's pages in the order they are read, 12 to a sheet, each with its place and page id."""
import glob,re,os,shutil,sys
from PIL import Image,ImageDraw,ImageFont
S='/tmp/claude-0/s/602880262297/scratchpad/'; OUT=S+'pics/pages-'+sys.argv[1]+'/'; SRC=sys.argv[2]
ORDER=[('opening','before T1'),('roof','after T1'),('field','after T2'),('captain','after T4'),('edge','before S1'),('back-again','after S1'),('dome','after T5'),('bridge','after T6'),('nest','after T7'),('morning','after T8'),('evening','the last comic')]
if os.path.exists(OUT): shutil.rmtree(OUT)
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',22)
for n in ('667x375','844x390'):
    if not glob.glob(f'{S}{SRC}/ch4.*-{n}.png'): continue
    os.makedirs(OUT+n); fs=[]
    for c,where in ORDER:
        for f in sorted(glob.glob(f'{S}{SRC}/ch4.{c}-[0-9]*-{n}.png')):
            page=re.match(r'\d+-(.*)-'+n,os.path.basename(f)[len(f'ch4.{c}-'):])[1]
            fs.append((f,f'{len(fs)+1}. {where} · {page}')); 
            Image.open(f).convert('RGB').save(f'{OUT}{n}/{len(fs):02d}-{c}-{page}.webp',quality=88)
    W=760
    for p in range(0,len(fs),12):
        g=fs[p:p+12]; ims=[]
        for f,t in g:
            a=Image.open(f).convert('RGB'); a=a.resize((W,int(a.height*W/a.width)),Image.LANCZOS)
            b=Image.new('RGB',(W,a.height+34),'white'); ImageDraw.Draw(b).text((8,5),t,fill='black',font=F); b.paste(a,(0,34)); ims.append(b)
        h=ims[0].height+10; o=Image.new('RGB',(3*(W+10),((len(g)+2)//3)*h),'white')
        for k,i in enumerate(ims): o.paste(i,((k%3)*(W+10),(k//3)*h))
        o.save(f'{OUT}sheet-{n}-{p//12+1}.jpg',quality=88)
    print(n,len(fs))
