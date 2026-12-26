"""The Shop's tiles by rarity, at 1:1 (844x390, two pixels a point)."""
import json
from PIL import Image, ImageDraw, ImageFont
F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
P = json.load(open('pieces.json')); T = {(t['slot'], t['id']): t for t in json.load(open('tiles.json'))}
W, H, COLS = 306, 334, 6; rows = []
for slot in ('entrance', 'victory'):
    for t, name in (('mythic', 'MYTHICAL'), ('legendary', 'LEGENDARY'), ('epic', 'EPIC'), ('rare', 'RARE')):
        ps = [p for p in P if p['slot'] == slot and p['tier'] == t and p['from'] != 'skin']; ps.sort(key=lambda p: -T[(slot, p['id'])]['area'])
        if ps: rows.append((f'{slot.title()} · {name}', ps[:COLS] if len(ps) <= COLS else ps[:3] + ps[-3:], len(ps)))
s = Image.new('RGB', (COLS * W + 8, sum(38 + H for _ in rows) + 40), '#0d0a09'); d = ImageDraw.Draw(s); y = 40
d.text((10, 8), "Shop tiles as they are: each picture is fitted into the same 54 px square. The number is the paint in it, px².", font=F(18), fill='#fff6e2')
for name, ps, n in rows:
    d.text((10, y + 8), name + (f'  (the fullest three and the slightest three of {n})' if n > COLS else ''), font=F(18), fill='#ffc23d')
    for i, p in enumerate(ps):
        m = Image.open(f"shop/tile__{p['slot']}__{p['id']}.png").convert('RGB'); s.paste(m.crop((0, 0, 302, min(m.height, 298))), (4 + i * W, y + 34)); d.text((8 + i * W, y + 34 + 300), str(T[(p['slot'], p['id'])]['area']), font=F(17), fill='#c9bba6')
    y += 38 + H
s.save('../pics/rarity-ladder/shop-tiles.webp', quality=88); print(s.size)
