"""The Shop's stage when each pet reaches highest: main's layout beside the new one, and all six new."""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
main, new, out = Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3]
F = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 20)
STAGE = {"667x375": (72, 64, 288, 367), "844x390": (84, 58, 350, 382), "852x393": (84, 58, 354, 385)}
H = 700
def cut(folder, size, id):
    m = Image.open(folder / f"{size}-pet-{id}.png").convert("RGB").crop([v * 3 for v in STAGE[size]])
    return m.resize((round(m.width * H / m.height), H), Image.LANCZOS)
rows = [[(f"{n}, {size}, {w}", cut(f, size, id)) for id, n in (("sproutling-worldseed", "World Seed"), ("sproutling-aurora", "Aurora Bloom")) for w, f in (("main", main), ("new", new))] for size in STAGE]
rows += [[(f"{n}, 844x390, new", cut(new, "844x390", id)) for id, n in (("quillpup-cometking", "Comet King"), ("quillpup-voidhowler", "Void Howler"), ("shellkin-nebula", "Nebula Shell"), ("shellkin-leviathan", "Ancient Leviathan"))]]
W = 4 * 600
im = Image.new("RGB", (W, len(rows) * (H + 34)), (28, 26, 34)); d = ImageDraw.Draw(im)
for r, row in enumerate(rows):
    for c, (t, m) in enumerate(row):
        x, y = c * 600, r * (H + 34)
        d.text((x + 6, y + 5), t, fill=(255, 194, 61) if t.endswith("main") else (255, 246, 226), font=F)
        im.paste(m, (x, y + 32))
im.save(out, quality=88); print(im.size)
