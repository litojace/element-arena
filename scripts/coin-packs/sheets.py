"""Labeled sheets of the Coins tab, from pictures.spec.ts's screenshots.

  python3 scripts/coin-packs/sheets.py <folder of screenshots> <output folder>
"""
import sys
from PIL import Image, ImageDraw, ImageFont

shots, out = sys.argv[1:3]
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
SAYS = "Branch claude/coin-packs-2-0, stand-in store prices"
LANGS = [("vi", "Vietnamese"), ("en", "English"), ("es", "Spanish"), ("ja", "Japanese")]
PHONES = [("667x375", "667x375"), ("844x390", "844x390"), ("852x393", "852x393 with the Dynamic Island")]
GAP, HEAD = 24, 44

SHEETS = {
    "coins-tab-phones": ("The Coins tab on phones", [
        [(f"tab-{l}-{s}", f"{name}, {says}", 0.75) for s, says in PHONES] for l, name in LANGS]),
    "coins-tab-desktop": ("The Coins tab on a desktop, 1440x900", [
        [(f"tab-{l}-1440x900", name, 0.5) for l, name in LANGS[i:i + 2]] for i in (0, 2)]),
    "coins-tab-ways": ("Ways to the packs", [
        [("item-vi-844x390", "844x390: too few coins for a skin, Buy coins", 1), ("item-coins-vi-844x390", "The tab it opens; Back returns to the skin", 1)],
        [("today-vi-667x375", "667x375: Today, no room for the coin tab's word", 1), ("today-en-667x375", "667x375: Today in English, the word fits", 1)]]),
    "coins-tab-guest": ("A guest saves the account first, 667x375", [
        [(f"guest-{l}-667x375", f"{name}: the tab, with its way out", 1), (f"save-{l}-667x375", "The card it opens; closed, back to the tab", 1)] for l, name in (("vi", "Vietnamese"), ("es", "Spanish"))]),
    "founder-card-guest": ("The Founder card for a guest, 667x375", [
        [(f"founder-guest-{l}-667x375", f"{name}: Today, scrolled to the card's foot", 1) for l, name in (("vi", "Vietnamese"), ("es", "Spanish"))]]),
    "coins-tab-zoom": ("Each tile at 4x, 667x375", [
        [(f"zoom-{i}", "", 1) for i in range(5)], [("zoom-tabs", "The tabs", 1)]]),
}


def label(draw, xy, words, size=24):
    draw.text(xy, words, font=ImageFont.truetype(FONT, size), fill="#111")


def picture(name, scale):
    im = Image.open(f"{shots}/{name}.png").convert("RGB")
    return im if scale == 1 else im.resize((int(im.width * scale), int(im.height * scale)), Image.LANCZOS)


for file, (title, rows) in SHEETS.items():
    drawn = [[(picture(n, k), words) for n, words, k in row] for row in rows]
    width = max(sum(im.width + GAP for im, _ in r) for r in drawn) + GAP
    height = 90 + sum(max(im.height for im, _ in r) + HEAD + GAP for r in drawn)
    sheet = Image.new("RGB", (width, height), "#f4f1ea")
    draw = ImageDraw.Draw(sheet)
    label(draw, (GAP, 26), f"{title}. {SAYS}.", 34)
    y = 90
    for cells in drawn:
        x = GAP
        for im, words in cells:
            label(draw, (x, y + 8), words)
            sheet.paste(im, (x, y + HEAD))
            x += im.width + GAP
        y += max(im.height for im, _ in cells) + HEAD + GAP
    sheet.save(f"{out}/{file}.png", optimize=True)
