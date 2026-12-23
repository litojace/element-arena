import numpy as np
from PIL import Image
S='/tmp/claude-0/s/428528258689/scratchpad/cut/'
b=np.asarray(Image.open(S+'lw-b.png').convert('RGB')).astype(float); w=np.asarray(Image.open(S+'lw-w.png').convert('RGB')).astype(float)
a=1-np.clip((w-b).mean(2),0,255)/255
rgb=np.where(a[...,None]>.004,b/np.maximum(a[...,None],.004),0).clip(0,255)
Image.fromarray(np.dstack([rgb,a*255]).astype('uint8'),'RGBA').save(S+'lw.png')
im=Image.open(S+'lw.png'); print(im.size,im.getbbox()); o=Image.new('RGB',im.size,(60,60,90)); o.paste(im,(0,0),im); o.save(S+'../look/lw.png')
