"""The Founder rewards' final sheets for the owner (docs/founder/final/).

  python3 scripts/founder/compose.py <sheets> <founder shots> <card shots> <duel frames> <out>

<sheets>: what scripts/founder/sheets.spec.ts wrote (OUT). <founder shots>
and <card shots>: VISUAL_SHOTS folders of founder-cosmetics.spec.ts and
founder-pack.spec.ts. Writes frame.png, title.png, aura-battle.png and
shop-previews-<lang>.png, and copies aura-sides.png.
"""
import shutil
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFont

sheets, mine, card, duel, out = (Path(p) for p in sys.argv[1:6])
out.mkdir(parents=True, exist_ok=True)
BG, FG = (20, 22, 31), (244, 236, 216)


def font(size):
    try:
        return ImageFont.truetype("DejaVuSans-Bold.ttf", size)
    except OSError:
        return ImageFont.load_default()


def fit(img, width):
    return img.resize((width, round(img.height * width / img.width)), Image.LANCZOS)


def grid(rows, cols, cells, cell_w, title, path, row_w=200):
    imgs = [[fit(c, cell_w) if c else None for c in row] for row in cells]
    row_h = [max((c.height for c in row if c), default=0) for row in imgs]
    W = row_w + len(cols) * (cell_w + 12) + 12
    H = 94 + sum(h + 16 for h in row_h) + 12
    sheet = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(sheet)
    d.text((16, 14), title, fill=FG, font=font(26))
    for i, c in enumerate(cols):
        d.text((row_w + i * (cell_w + 12) + 12, 60), c, fill=FG, font=font(17))
    y = 94
    for r, row in enumerate(imgs):
        d.text((16, y + 8), rows[r], fill=FG, font=font(19))
        for i, c in enumerate(row):
            if c:
                sheet.paste(c, (row_w + i * (cell_w + 12) + 12, y))
        y += row_h[r] + 16
    sheet.save(path)
    print("wrote", path)


def load(folder, name):
    return Image.open(folder / name).convert("RGB")


def strong_pixels(img, base):
    """How many pixels differ by more than 40 (of 255) from the base."""
    diff = ImageChops.difference(img, base).convert("L")
    return sum(1 for v in diff.tobytes() if v > 40)


SIZES = ["667x375", "844x390", "852x393-island", "1440x900"]
grid(
    ["Player card"],
    SIZES,
    [[load(mine, f"founder-frame-card-{s}.png") for s in SIZES]],
    560,
    "Founder frame (Keystone, still) on the player card",
    out / "frame.png",
)
LANGS = ["en", "vi", "es", "zh-Hans", "ja", "ko"]
grid(
    ["Player card"],
    LANGS,
    [[load(mine, f"founder-title-{l}-667x375.png") for l in LANGS]],
    420,
    "Founder title (supporter look) at 667x375, six languages",
    out / "title.png",
)

# The aura in a duel at 844x390 on a 2x phone screen (the battle canvas's
# density, render-budget.ts), native pixels, three moments of the same
# clock-stepped walk (duel-frames.spec.ts); each against the no-aura run at
# the same frame: pixels changed strongly round the feet.
ZONE = (260, 150, 540, 330)
ROWS = [
    ("founder-aura", "Founder aura (B, shipped)"),
    ("founder-aura-stronger", "B, a touch stronger"),
    ("solar-aura", "Solar (Lv 80)"),
]
rows, cells = [], []
for fid, label in ROWS:
    if not (duel / fid).exists():
        continue
    f = lambda d, i: load(duel / d, f"{i:04d}.png")
    seen = [strong_pixels(f(fid, i).crop(ZONE), f("none", i).crop(ZONE)) for i in range(0, 150, 10)]
    print(f"{label}: {round(sum(seen) / len(seen))} px changed round the feet (mean of 15 frames)")
    rows.append(f"{label}\n{round(sum(seen) / len(seen))} px")
    cells.append([f(fid, i) for i in (0, 50, 100)])
grid(
    rows,
    ["0 s", "1.7 s", "3.3 s"],
    cells,
    640,
    "Founder aura in a duel, 844x390 on a 2x screen, native pixels (px: changed round the feet)",
    out / "aura-battle.png",
    row_w=330,
)
shutil.copy(sheets / "aura-sides.png", out / "aura-sides.png")

# The Shop's Founder card and its previews (founder-pack.spec.ts).
PIECES = ["aura", "frame", "title"]
for lang in ["en", "vi", "es"]:
    grid(
        [f"{p} preview" for p in PIECES] + ["the card"],
        SIZES,
        [[load(card, f"founder-{lang}-preview-{p}-{s}.png") for s in SIZES] for p in PIECES]
        + [[load(card, f"founder-{lang}-{s}.png") for s in SIZES]],
        480,
        f"The Shop's Founder card and its previews ({lang})",
        out / f"shop-previews-{lang}.png",
    )
