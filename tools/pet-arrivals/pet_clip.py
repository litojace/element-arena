import subprocess,shutil
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
S=Path('/tmp/claude-0/s/215315732532/scratchpad'); R=S/'pets-arrive'; T=S/'pet-clip-tmp'
shutil.rmtree(T,ignore_errors=True); T.mkdir()
P=[("pet-quillpup-cometking","Comet King"),("pet-sproutling-aurora","Aurora Bloom"),("pet-shellkin-leviathan","Ancient Leviathan"),("pet-sproutling-worldseed","World Seed"),("pet-quillpup-voidhowler","Void Howler"),("pet-shellkin-nebula","Nebula Shell")]
F=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",18); C=320
n=0
for slow in (1,3):
    for i in range(1,40):
        im=Image.new("RGB",(C*6,C*2+60),(28,26,34)); d=ImageDraw.Draw(im)
        for c,(id,name) in enumerate(P):
            d.text((c*C+8,4),name,font=F,fill=(255,194,61)); 
            for r,pl in enumerate(("lobby","shop")):
                im.paste(Image.open(R/pl/id/f"{i:03d}.png").convert("RGB").resize((C-4,C-4),Image.LANCZOS),(c*C,30+r*C))
        d.text((8,C*2+34),f"Top: Lobby. Bottom: the Shop's stage. main 634ff27b6, High, 844x390. {i/20:.2f} s"+("  (a third of the speed)" if slow>1 else ""),font=F,fill=(255,246,226))
        for _ in range(slow): im.save(T/f"{n:04d}.png",compress_level=1); n+=1
subprocess.run(["ffmpeg","-y","-loglevel","error","-framerate","20","-i",str(T/"%04d.png"),"-c:v","libx264","-pix_fmt","yuv420p","-crf","20",str(S/"pics/pet-arrivals/arrivals.mp4")],check=True)
