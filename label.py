import sys,importlib.util
from pathlib import Path
from PIL import Image
R=Path("/home/user/element-arena"); sys.path[:0]=[str(R/"scripts/instagram"),str(R/"scripts/pvp-video")]
sp=importlib.util.spec_from_file_location("sc",R/"scripts/instagram/make-showcase.py"); m=importlib.util.module_from_spec(sp); sp.loader.exec_module(m)
for t,f,fill,ink in (("Trước","l1",m.INK,m.WHITE),("Sau","l2",(255,191,60),m.INK)):
    img=Image.new("RGBA",(760,110),(0,0,0,0)); 
    x,y=m.name_plate(img,14,12,t,46,fill,ink,(26,14),((5,5),(0,0,0,90))) if m.vietnamese(t) else (0,0)
    if not m.vietnamese(t):
        # Same face and size as "Trước".
        orig=m.vietnamese; m.vietnamese=lambda s:True
        m.name_plate(img,14,12,t,46,fill,ink,(26,14),((5,5),(0,0,0,90))); m.vietnamese=orig
    img.save(sys.argv[1]+f"/{f}.png")
