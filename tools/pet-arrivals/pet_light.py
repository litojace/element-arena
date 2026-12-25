"""One sheet: the six Mythicals' light arrival at Low (rows 1-6) and Reduce motion's fade (the last row)."""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
root, head, out = Path(sys.argv[1]), sys.argv[2], sys.argv[3]
P = [("sproutling-aurora", "Aurora Bloom"), ("shellkin-nebula", "Nebula Shell"), ("quillpup-cometking", "Comet King"), ("shellkin-leviathan", "Ancient Leviathan"), ("sproutling-worldseed", "World Seed"), ("quillpup-voidhowler", "Void Howler")]
F = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 18)
MS, C = [0, 60, 120, 200, 300, 460], 300
rows = [(id, n, "low") for id, n in P] + [("shellkin-nebula", "Nebula Shell", "reduced")]
im = Image.new("RGB", (C * len(MS) + 20, (C + 30) * len(rows) + 30), (28, 26, 34))
d = ImageDraw.Draw(im)
d.text((8, 4), head, fill=(255, 246, 226), font=F)
for r, (id, name, how) in enumerate(rows):
    y = 30 + r * (C + 30)
    for c, ms in enumerate(MS):
        x = c * (C + 4)
        d.text((x + 6, y + 3), (f"{name}, {'Low' if how == 'low' else 'Reduce motion'}  " if c == 0 else "") + f"{ms} ms", fill=(255, 194, 61) if c == 0 else (255, 246, 226), font=F)
        im.paste(Image.open(root / how / f"pet-{id}" / f"{c:03d}.png").convert("RGB").resize((C, C), Image.LANCZOS), (x, y + 27))
im.save(out, quality=88)
print(im.size)
