import sys; sys.path.insert(0,"/home/user/element-arena/scripts/welcome-blender")
import sea, numpy as np
from PIL import Image
S="/tmp/claude-0/s/058019329073/scratchpad/"; P="/home/user/element-arena/apps/client/src/welcome-deck/painted/"
a=(np.clip(sea.painted(S+"seawork"),0,1)*255+.5).astype(np.uint8)
im=Image.fromarray(a).convert("RGBa").resize((2880,333),Image.LANCZOS).convert("RGBA"); im.save(P+"sea.webp",quality=76,method=6,alpha_quality=60)
sky=np.asarray(Image.open(S+"story/scripts/comic-blender/painted/heights-dawn.webp").convert("RGB"),float)
print(sky.shape)
H=398; out=sky[:448].copy(); out[H:]=out[H-6:H].mean(0)
Image.fromarray(out.astype(np.uint8)).save(P+"sky.webp",quality=80,method=6)
import os; print({n:os.path.getsize(P+n) for n in("sea.webp","sky.webp")})
