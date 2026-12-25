"""One sheet: two Mythicals arriving in the Lobby, the Shop and the Wardrobe (rows), by moment (columns)."""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
root, head, out = Path(sys.argv[1]), sys.argv[2], sys.argv[3]
P = [("pet-sproutling-aurora", "Aurora Bloom"), ("pet-shellkin-nebula", "Nebula Shell")]
F = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 20)
AT, C = [0, 3, 6, 8, 11, 14, 17, 21, 34], 400
rows = [(id, n, pl) for id, n in P for pl in ("lobby", "shop", "wardrobe")]
im = Image.new("RGB", (C * len(AT) + 4 * (len(AT) - 1), (C + 30) * len(rows) + 32), (28, 26, 34))
d = ImageDraw.Draw(im)
d.text((8, 4), head, fill=(255, 246, 226), font=F)
for r, (id, name, place) in enumerate(rows):
    y = 32 + r * (C + 30)
    for c, i in enumerate(AT):
        x = c * (C + 4)
        d.text((x + 6, y + 3), (f"{name}, {place}  " if c == 0 else "") + f"{i/20:.2f} s", fill=(255, 194, 61) if c == 0 else (255, 246, 226), font=F)
        im.paste(Image.open(root / place / id / f"{i:03d}.png").convert("RGB").resize((C, C), Image.LANCZOS), (x, y + 28))
im.save(out, quality=88)
print(im.size)
