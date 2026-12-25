"""One labeled sheet per direction, from pictures.spec.ts's screenshots.

  python3 scripts/coin-packs/sheets.py <folder of screenshots> <output folder>
"""
import sys
from PIL import Image, ImageDraw, ImageFont

shots, out = sys.argv[1:3]
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
NAMES = {
    "a": "Direction A: what coins are kept in (pouch, purse, jar, oak chest, royal chest)",
    "b": "Direction B: where a champion hides coins (sock, boba cup, piggy bank, mine cart, vault)",
}
VIEWS = [("top", "Shop > Today, as it opens"), ("shelf", "Scrolled to the packs"), ("shelf-end", "The two big packs")]
PHONES = [("667x375", "667x375"), ("844x390", "844x390"), ("852x393", "852x393, Dynamic Island inset")]
GAP, HEAD = 24, 44


def label(draw, xy, words, size=24):
    draw.text(xy, words, font=ImageFont.truetype(FONT, size), fill="#111")


def rows(d):
    """Each row: its pictures with the words over them."""
    for size, says in PHONES:
        yield [(f"{shots}/{d}-en-{size}-{v}.png", f"{says}: {w}", 1.0) for v, w in VIEWS]
    yield [(f"{shots}/{d}-en-1440x900-{v}.png", f"Desktop 1440x900: {w}", 0.88) for v, w in VIEWS[:2]]


for d, name in NAMES.items():
    drawn = []
    for row in rows(d):
        cells = []
        for path, words, scale in row:
            im = Image.open(path).convert("RGB")
            cells.append((im.resize((int(im.width * scale), int(im.height * scale)), Image.LANCZOS), words))
        drawn.append(cells)
    width = max(sum(im.width + GAP for im, _ in r) for r in drawn) + GAP
    height = 90 + sum(max(im.height for im, _ in r) + HEAD + GAP for r in drawn)
    sheet = Image.new("RGB", (width, height), "#f4f1ea")
    draw = ImageDraw.Draw(sheet)
    label(draw, (GAP, 26), name + ". Branch claude/coin-packs-2-0, stand-in store prices.", 40)
    y = 90
    for cells in drawn:
        x = GAP
        for im, words in cells:
            label(draw, (x, y + 8), words)
            sheet.paste(im, (x, y + HEAD))
            x += im.width + GAP
        y += max(im.height for im, _ in cells) + HEAD + GAP
    sheet.save(f"{out}/direction-{d}.png", optimize=True)
