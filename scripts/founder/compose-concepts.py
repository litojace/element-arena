"""Round 2 of the Founder aura: one comparison sheet and the four side sheets.

  python3 scripts/founder/compose-concepts.py <concepts shots> <duel frames> <out>

<duel frames>: what scripts/founder/duel-frames.spec.ts wrote (OUT): the
duel at 844x390, 2x (a phone's battle density), native pixels.
"""
import shutil
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFont

src, frames, out = Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3])
out.mkdir(parents=True, exist_ok=True)
BG, FG = (20, 22, 31), (244, 236, 216)
font = lambda s: ImageFont.truetype("DejaVuSans-Bold.ttf", s)
load = lambda n: Image.open(src / n).convert("RGB")
ZOOM = (280, 150, 390, 225)


def strong(a, b):
    return sum(1 for v in ImageChops.difference(a, b).convert("L").tobytes() if v > 40)


# Calls a frame (High / Low) and floor tint, measured with the Graphics
# recorder (tests/unit/founder-aura.test.ts's), 9 s at 20 ms steps.
COST = {
    "today": (119, 67, 319),
    "a": (138, 99, 319),
    "b": (132, 85, 319),
    "c": (103, 71, 319),
}
NAMES = {
    "today": "Today (keystone 100%)",
    "a": "A · Keystone & runes",
    "b": "B · Gem crown",
    "c": "C · Rising halo",
}
rows = []
for key in ["today", "a", "b", "c"]:
    px = []
    for c in ["auralynx", "shadopus"]:
        pairs = [(load(f"duel-{key}-{c}-{i}.png").crop(ZOOM), load(f"duel-none-{c}-{i}.png").crop(ZOOM)) for i in range(8)]
        px.append(round(sum(strong(a, b) for a, b in pairs) / 8))
    sides = load(f"sides-{key}.png")
    front = sides.crop((18, 60, 338, 438))  # auralynx, front, Lobby size
    fid = "founder-aura" if key == "today" else f"founder-aura-{key}"
    # Native pixels, three moments of the walk (0, 1.7 and 3.3 s).
    strip = [Image.open(frames / fid / f"{i:04d}.png").convert("RGB") for i in (0, 50, 100)]
    rows.append((key, px, front, strip))

W, H = 2620, 120 + len(rows) * 420
sheet = Image.new("RGB", (W, H), BG)
d = ImageDraw.Draw(sheet)
d.text((16, 14), "Founder aura, round 2: livelier, more detailed, a smaller keystone", fill=FG, font=font(28))
d.text((16, 56), "Front at Lobby size · in a duel at 844x390 on a 2x phone screen, native pixels, three moments of a walk 1.7 s apart · cost (calls a frame High / Low; Galaxy, the heaviest aura, is 143) · px changed round the feet at 1x (mean of 8 moments; Solar 94 / 81)", fill=FG, font=font(15))
y = 100
for key, px, front, strip in rows:
    hi, lo, tint = COST[key]
    d.text((16, y + 10), NAMES[key], fill=FG, font=font(22))
    d.text((16, y + 46), f"calls {hi} / {lo}", fill=FG, font=font(18))
    d.text((16, y + 74), f"floor tint {tint}", fill=FG, font=font(18))
    d.text((16, y + 102), f"1x px {px[0]} / {px[1]}", fill=FG, font=font(18))
    sheet.paste(front.resize((300, 354)), (340, y))
    for i, s in enumerate(strip):
        sheet.paste(s, (660 + i * 650, y + 10))
    y += 420
sheet.save(out / "compare.png")
print("wrote", out / "compare.png")
for key in ["today", "a", "b", "c"]:
    shutil.copy(src / f"sides-{key}.png", out / f"sides-{key}.png")
for key, px, *_ in rows:
    print(key, "1x px", px)
