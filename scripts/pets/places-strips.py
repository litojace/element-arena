import json, os, sys
from PIL import Image, ImageDraw, ImageFont
OUT = sys.argv[1]
places = sys.argv[2:] or ["lobby", "plaza", "battle", "shop"]
skins = json.load(open(os.path.join(OUT, "skins.json")))
try:
    font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 20)
    small = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 15)
except Exception:
    font = small = ImageFont.load_default()
CELL = 240; LABEL = 230; PAD = 6
for place in places:
    rows = [s for s in skins if os.path.exists(os.path.join(OUT, place, f"{s['id']}-f0.png"))]
    if not rows: continue
    W = LABEL + 8 * (CELL + PAD) + PAD
    H = 34 + len(rows) * (CELL + PAD) + PAD
    sheet = Image.new("RGB", (W, H), (28, 26, 34))
    d = ImageDraw.Draw(sheet)
    d.text((PAD, 6), f"{place.upper()}  -  8 frames, 0.3 s apart (left to right)", fill=(240, 236, 220), font=font)
    for r, s in enumerate(rows):
        y = 34 + r * (CELL + PAD) + PAD
        col = (190, 120, 255) if s["rarity"] == "mythical" else (255, 196, 64)
        d.rectangle([PAD, y, LABEL - PAD, y + CELL], fill=(40, 38, 48), outline=col, width=3)
        d.text((PAD + 10, y + 12), s["name"], fill=(250, 248, 240), font=font)
        d.text((PAD + 10, y + 40), s["rarity"].upper(), fill=col, font=font)
        d.text((PAD + 10, y + 70), s["id"].replace("pet-", ""), fill=(180, 176, 190), font=small)
        tags = [t for t, on in (("glow", s.get("glow")), ("trail", s["trail"]), ("shimmer", s["shimmer"]), (f"fx: {s.get('effect')}", s.get("effect"))) if on]
        for i, t in enumerate(tags):
            d.text((PAD + 10, y + 100 + i * 20), t, fill=(200, 196, 210), font=small)
        for f in range(8):
            im = Image.open(os.path.join(OUT, place, f"{s['id']}-f{f}.png")).convert("RGB")
            im = im.resize((CELL, CELL), Image.LANCZOS)
            sheet.paste(im, (LABEL + f * (CELL + PAD), y))
    sheet.save(os.path.join(OUT, f"{place}-strip.png"))
    print(os.path.join(OUT, f"{place}-strip.png"), sheet.size)
