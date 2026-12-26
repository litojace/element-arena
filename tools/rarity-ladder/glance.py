"""The ladder at a glance: a column a tier, its grandest, a middling and its slightest piece."""
import sys, json
from PIL import Image, ImageDraw
def load(slot):
    g = {'__name__': 'sheet', }
    sys.argv = ['sheet.py', '.', slot, '-', 'marks.json']
    src = open('sheet.py').read().split("if __name__ != '__main__'")[0]
    exec(src, g); return g
cols = ['rare', 'epic', 'legendary', 'mythic']; blocks = []
for slot in ('entrance', 'victory'):
    g = load(slot); ink = lambda p: (g['M'].get((slot, p['id'])) or {'ink': 0})['ink']
    for r, name in ((0, 'grandest'), (1, 'middle'), (2, 'slightest')):
        row = []
        for t in cols:
            ps = sorted([p for p in g['P'] if p['tier'] == t], key=ink, reverse=True)
            row.append(g['cell'](ps[[0, len(ps) // 2, -1][r]]) if ps else None)
        blocks.append((slot, name, row))
W, CH = g['W'], g['CH']; F = g['F']
s = Image.new('RGB', (110 + 4 * (W + 10), 70 + 6 * (CH + 10) + 30), '#0d0a09'); d = ImageDraw.Draw(s)
for i, t in enumerate(['RARE', 'EPIC', 'LEGENDARY', 'MYTHICAL']): d.text((114 + i * (W + 10), 22), t, font=F(26), fill=g['TIERS'][3 - i][2])
y = 66
for k, (slot, name, row) in enumerate(blocks):
    if k == 3: y += 24
    d.text((8, y + 10), 'Entrance' if slot == 'entrance' else 'Victory', font=F(17), fill='#fff6e2'); d.text((8, y + 34), name, font=F(15), fill='#c9bba6')
    for i, c in enumerate(row):
        x = 110 + i * (W + 10)
        if c: s.paste(c, (x, y))
        else: d.text((x + 60, y + CH // 2), 'no Rare victory', font=F(16), fill='#6d625a')
    y += CH + 10
s.save(sys.argv[3] if False else OUT, quality=90) if (OUT := '../pics/rarity-ladder/at-a-glance.webp') else None; print(s.size)
