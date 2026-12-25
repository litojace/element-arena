"""strip.py OUT FILM_DIR T0 T1 STEP COLS SCALE [half up down]: a film's moments round its fighter, timed from the scene's start."""
import sys, json
from pathlib import Path
from PIL import Image, ImageDraw
out, film, t0, t1, step, cols, sc = sys.argv[1], Path(sys.argv[2]), *map(float, sys.argv[3:6]), int(sys.argv[6]), float(sys.argv[7])
half, up, dn = map(int, sys.argv[8:11]) if len(sys.argv) > 8 else (420, 420, 110)
at = json.loads((film/"places.json").read_text()); fr = sorted((film/"frames").glob("*.jpg"))
ims, t = [], t0
while t <= t1 + 1e-6:
    i = min(len(fr)-1, round((.3+t)*30)); a = at[i]
    x, y = a["x"]*2, a["y"]*2
    im = Image.open(fr[i]).convert("RGB").crop((round(x-half), round(y-up), round(x+half), round(y+dn)))
    im = im.resize((round(im.width*sc), round(im.height*sc)), Image.LANCZOS)
    ImageDraw.Draw(im).text((6, 4), f"{t:.2f}", fill="red", font_size=22); ims.append(im); t += step
w, h = ims[0].size; rows = -(-len(ims)//cols)
s = Image.new("RGB", (cols*(w+4), rows*(h+4)))
for k, im in enumerate(ims): s.paste(im, ((k % cols)*(w+4), (k//cols)*(h+4)))
s.save(out, quality=88); print(s.size)
