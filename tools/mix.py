# python3 mix.py <page-substring> : one page in every language, cropped to its panel
from PIL import Image
import glob,sys
S='/tmp/claude-0/s/602880262297/scratchpad/'
ps=sys.argv[1:]; L=(('en','667x375'),('vi','667x375'),('es','667x375'),('zh-Hans','667x375'),('ja','667x375'),('ko','667x375'),('en','844x390'),('vi','844x390'))
o=Image.new('RGB',(1910,350*4*len(ps))); k=0
for p in ps:
  for l,z in L:
    i=Image.open(glob.glob(f'{S}set-{l}/ch4.*{p}-{z}.png')[0]).convert('RGB'); w,h=i.size; i=i.crop((0,int(h*.14),w,int(h*.84))); i=i.resize((900,int(900*i.height/i.width))); o.paste(i,((k%2)*955,(k//2)*352)); k+=1
o.save(S+'z.jpg',quality=86)
