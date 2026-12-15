"""The Founder rewards' final sheets for the owner (docs/founder/final/).

  python3 scripts/founder/compose.py <sheets> <founder shots> <card shots> <out>

<sheets>: what scripts/founder/sheets.spec.ts wrote (OUT). <founder shots>
and <card shots>: VISUAL_SHOTS folders of founder-cosmetics.spec.ts and
founder-pack.spec.ts. Writes frame.png, title.png, aura-battle.png and
shop-previews-<lang>.png, and copies aura-sides.png.
"""
import shutil
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFont

sheets, mine, card, out = (Path(p) for p in sys.argv[1:5])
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

# The aura in a duel at 1x: zoomed 3x round the feet, with how many pixels
# each aura changes strongly there against no aura.
ZOOM = (280, 150, 390, 225)
rows, cells = [], []
for name, label in [("founder", "Founder"), ("solar", "Solar (Lv 80)")]:
    row, counts = [], []
    for c in ["auralynx", "shadopus"]:
        im = load(sheets, f"duel-{name}-{c}.png").crop(ZOOM)
        # Each of eight moments against the no-aura duel's shot at the same
        # moment (the fighter idles too), averaged: both auras move.
        pairs = [
            (load(sheets, f"duel-{name}-{c}-{i}.png").crop(ZOOM), load(sheets, f"duel-none-{c}-{i}.png").crop(ZOOM))
            for i in range(8)
        ]
        counts.append(round(sum(strong_pixels(a, b) for a, b in pairs) / len(pairs)))
        row.append(im.resize((im.width * 3, im.height * 3), Image.NEAREST))
    print(f"{label}: {counts} pixels changed strongly round the feet, mean of 8 moments (auralynx, shadopus)")
    row.append(load(sheets, f"duel-{name}-shadopus.png"))
    rows.append(f"{label}\n{counts[0]} / {counts[1]} px*")
    cells.append(row)
grid(
    rows,
    ["auralynx 1x, zoom 3x", "shadopus 1x, zoom 3x", "shadopus, whole screen 1x"],
    cells,
    440,
    "Founder aura vs Solar in a duel at 1x (*px changed round the feet, 8 moments)",
    out / "aura-battle.png",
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
