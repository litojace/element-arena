# pair.py <out> <film>…: each film's old | new at its best moment, 3x, then the new one every 0.2 s
import sys, json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
C = Path("/tmp/claude-0/s/215315732532/scratchpad/clips")
font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 26)
def crop(film, t, scale):
    f = C / film; at = json.loads((f / "places.json").read_text())
    fr = sorted((f / "frames").glob("*.png")); i = min(len(fr) - 1, round((0.5 + t) * 30)); a = at[i]
    x, y = a["x"] * 2, a["y"] * 2
    im = Image.open(fr[i]).convert("RGB").crop((int(x - 200), int(y - 225), int(x + 200), int(y + 95)))
    return im.resize((int(im.width * scale), int(im.height * scale)), Image.LANCZOS)
out, t, *names = sys.argv[1:]
rows = []
for n in names:
    a, b = crop(f"prev-{n}", float(t), 3), crop(n, float(t), 3)
    r = Image.new("RGB", (a.width * 2 + 8, a.height)); r.paste(a, (0, 0)); r.paste(b, (a.width + 8, 0))
    d = ImageDraw.Draw(r)
    for x, w in ((14, "FIRST"), (a.width + 22, "REDRAWN")): d.text((x, 12), w, font=font, fill="white", stroke_width=4, stroke_fill="black")
    rows.append(r)
o = Image.new("RGB", (rows[0].width, sum(r.height + 8 for r in rows))); y = 0
for r in rows: o.paste(r, (0, y)); y += r.height + 8
o.save(out, quality=88); print(o.size)
