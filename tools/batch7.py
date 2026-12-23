"""batch7.py: one labelled sheet a comic, English at 667x375 (2x), into wt-pics/comics/batch-7-final/, and comics/LIST.md."""
from PIL import Image, ImageDraw, ImageFont
import glob, os, re
B = os.path.dirname(os.path.abspath(__file__)) + "/"
OUT = B + "wt-pics/comics/batch-7-final/"; os.makedirs(OUT, exist_ok=True)
ORDER = "opening dojo pond mirrors photo picture court shade doorstep window atrium gray dusk night".split()
font = ImageFont.truetype(glob.glob("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf")[0], 26)
rows, total = [], 0
for k, c in enumerate(ORDER):
    src = f"h3/all/{c}"
    pages = sorted(glob.glob(f"{B}{src}/en-667x375-*.png"), key=lambda p: int(re.search(r"x375-(\d+)-", p)[1]))
    ids = [re.search(r"x375-\d+-(.+)\.png", p)[1] for p in pages]
    W, H, L, cols = 1334, 750, 44, 2 if len(pages) > 2 else 1
    sheet = Image.new("RGB", (cols * (W + 12), -(-len(pages) // cols) * (H + L)), "white")
    d = ImageDraw.Draw(sheet)
    for i, p in enumerate(pages):
        x, y = (i % cols) * (W + 12), (i // cols) * (H + L)
        d.text((x + 6, y + 6), f"page {total + i + 1} · ch5.{c} · {ids[i]} · English 667x375", fill="black", font=font)
        sheet.paste(Image.open(p).convert("RGB"), (x, y + L))
    if sheet.height > 16000: raise SystemExit(f"{c}: too tall")
    sheet.save(f"{OUT}{k+1:02d}-{c}.webp", quality=88)
    place = re.search(r"place: \{ (\w+): \"([^\"]+)\"", open(f"{B}wt-comic/apps/client/src/story/comic/chapters/chapter-5-{c}.ts").read())
    rows.append((c, f"{place[1]} {place[2]}" if place else "?", len(ids), ", ".join(ids))); total += len(ids)
print(total); [print(r[:3]) for r in rows]
open(B + "wt-pics/comics/LIST.md", "w").write(
    "# Chapter 5's comics: every page, and where it sits\n\nMade from claude/story-chapter-5-comic at 9b59ac1ed. Pages are counted through the chapter.\n\n| Comic | On the trail | Pages | Their ids |\n| --- | --- | --- | --- |\n"
    + "".join(f"| ch5.{c} | {p} | {n} | {i} |\n" for c, p, n, i in rows))
