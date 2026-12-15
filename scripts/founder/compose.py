"""Lay the Founder review shots out as contact sheets (docs/founder/).

  python3 scripts/founder/compose.py <shots folder> <out folder>

Reads what scripts/founder/sheets.spec.ts wrote and writes frames.png,
titles.png and battle-auras.png (the aura-<option>.png sheets are written
whole by the spec and copied as they are).
"""
import shutil
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

src, out = Path(sys.argv[1]), Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
BG, FG = (20, 22, 31), (244, 236, 216)


def font(size):
    for name in ("DejaVuSans-Bold.ttf", "DejaVuSans.ttf"):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            pass
    return ImageFont.load_default()


def fit(img, width):
    return img.resize((width, round(img.height * width / img.width)), Image.LANCZOS)


def grid(rows, cols, cells, cell_w, title, path, label_h=34, head_h=60, row_w=220):
    """cells[r][c] is an image or None; rows and cols are their labels."""
    imgs = [[fit(c, cell_w) if c else None for c in row] for row in cells]
    row_h = [max((c.height for c in row if c), default=0) for row in imgs]
    W = row_w + len(cols) * (cell_w + 12) + 12
    H = head_h + label_h + sum(h + 16 for h in row_h) + 12
    sheet = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(sheet)
    d.text((16, 14), title, fill=FG, font=font(28))
    for i, c in enumerate(cols):
        d.text((row_w + i * (cell_w + 12) + 12, head_h), c, fill=FG, font=font(18))
    y = head_h + label_h
    for r, row in enumerate(imgs):
        d.text((16, y + 8), rows[r], fill=FG, font=font(20))
        for i, c in enumerate(row):
            if c:
                sheet.paste(c, (row_w + i * (cell_w + 12) + 12, y))
        y += row_h[r] + 16
    sheet.save(path)
    print("wrote", path)


OPTIONS = [("keystone", "A · Keystone"), ("heart", "B · Winged heart"), ("sprout", "C · First sprout")]
load = lambda name: Image.open(src / name).convert("RGB")

# Frames: the player card (phone and desktop) and the Lobby's corner.
cells = []
for key, _ in OPTIONS:
    phone = load(f"frame-{key}-card-667x375.png")
    desk = load(f"frame-{key}-card-1440x900.png")
    lobby_p = load(f"frame-{key}-lobby-667x375.png").crop((0, 0, 680, 120))
    lobby_d = load(f"frame-{key}-lobby-1440x900.png").crop((0, 0, 880, 230))
    desk_card = desk.crop((560, 300, 1780, 2320 // 1)).crop((0, 0, 1220, 1480))
    cells.append([phone, desk_card, lobby_p, lobby_d])
grid(
    [n for _, n in OPTIONS],
    ["Player card · 667×375", "Player card · 1440×900", "Lobby corner · 667×375", "Lobby corner · 1440×900"],
    cells,
    520,
    "Founder frame — three options (title shown in each option's colour)",
    out / "frames.png",
)

# Titles: three English names, each in the six languages, on the card.
TITLES = [("founder", "1 · Founder"), ("day-one", "2 · Day One"), ("founding-fan", "3 · Founding Fan")]
LANGS = ["en", "vi", "es", "zh-Hans", "ja", "ko"]
grid(
    [n for _, n in TITLES],
    LANGS,
    [[load(f"title-{k}-{l}.png") for l in LANGS] for k, _ in TITLES],
    300,
    "Founder title — three names × six languages (player card, 667×375, Epic look)",
    out / "titles.png",
)

# Auras in a real duel at battle size.
CHAMPS = ["auralynx", "shadopus"]
cols, cells = [], []
for key, _ in OPTIONS:
    row = []
    for size in ["667x375", "1440x900"]:
        for c in CHAMPS:
            row.append(load(f"battle-{key}-{c}-{size}.png"))
    cells.append(row)
grid(
    [n.replace("Winged heart", "Heartbeat") for _, n in OPTIONS],
    [f"{c} · {s}" for s in ["667×375", "1440×900"] for c in CHAMPS],
    cells,
    560,
    "Founder aura — worn in a duel, whole screen at battle size",
    out / "battle-auras.png",
)
for key, _ in OPTIONS:
    shutil.copy(src / f"aura-{key}.png", out / f"aura-{key}.png")

# Motion: the frame's sweep and the title's shimmer, frame by frame.
grid(
    [n for _, n in OPTIONS],
    [f"{0.3 + i * 0.2:.1f} s" for i in range(8)],
    [[load(f"frame-{k}-sweep-{i}.png") for i in range(8)] for k, _ in OPTIONS],
    200,
    "Frame motion — the sweep as the card opens (plays 3×, then rests)",
    out / "frame-motion.png",
)
grid(
    ["English", "Vietnamese"],
    [f"{0.4 + i * 0.35:.2f} s" for i in range(6)],
    [[load(f"title-shimmer-{l}-{i}.png") for i in range(6)] for l in ["en", "vi"]],
    300,
    "Title motion — the shimmer as it shows (plays 3×, then rests)",
    out / "title-motion.png",
)
