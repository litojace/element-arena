import sys,glob
from PIL import Image
# sheet.py out cols width files...
out,cols,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);fs=sys.argv[4:]
ims=[Image.open(f).convert('RGB') for f in fs];ims=[i.resize((w,i.height*w//i.width)) for i in ims]
h=max(i.height for i in ims);rows=-(-len(ims)//cols);o=Image.new('RGB',(cols*(w+8),rows*(h+8)),(255,0,255))
for k,i in enumerate(ims):o.paste(i,((k%cols)*(w+8),(k//cols)*(h+8)))
o.save(out)
