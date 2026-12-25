import subprocess,shutil
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
S=Path('/tmp/claude-0/s/215315732532/scratchpad'); R=S/'pf'; T=S/'pet-clip-tmp'
shutil.rmtree(T,ignore_errors=True); T.mkdir()
P=[("pet-sproutling-aurora","Aurora Bloom"),("pet-shellkin-nebula","Nebula Shell")]
F=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",18); C=480
n=0
PLACES=("lobby","shop","wardrobe")
for slow in (1,3):
    for i in range(1,48):
        im=Image.new("RGB",(C*3,C*2+90),(28,26,34)); d=ImageDraw.Draw(im)
        for r,(id,name) in enumerate(P):
            for c,pl in enumerate(PLACES):
                d.text((c*C+8,r*(C+28)+4),f"{name}, {pl}",font=F,fill=(255,194,61))
                im.paste(Image.open(R/pl/id/f"{i:03d}.png").convert("RGB").resize((C-4,C-4),Image.LANCZOS),(c*C,r*(C+28)+28))
        d.text((8,C*2+62),f"claude/pet-arrivals, High, 844x390. {i/20:.2f} s"+("  (a third of the speed)" if slow>1 else ""),font=F,fill=(255,246,226))
        for _ in range(slow): im.save(T/f"{n:04d}.png",compress_level=1); n+=1
subprocess.run(["ffmpeg","-y","-loglevel","error","-framerate","20","-i",str(T/"%04d.png"),"-c:v","libx264","-pix_fmt","yuv420p","-crf","20",str(S/"pics/pet-arrivals/new-arrivals.mp4")],check=True)
