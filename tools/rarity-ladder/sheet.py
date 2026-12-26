"""The rarity ladder: every entrance or victory, a row a tier, in the Shop over in a match.
sheet.py <folder> <slot> <out> [--marks marks.json]"""
import json, sys, glob, os, re
from PIL import Image, ImageDraw, ImageFont
R, slot, out = sys.argv[1:4]
marks = json.load(open(sys.argv[4])) if len(sys.argv) > 4 else {}
P = [p for p in json.load(open(f'{R}/pieces.json')) if p['slot'] == slot]
M = {(m['slot'], m['id']): m for m in json.load(open(f'{R}/measure.json'))}
B = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; F = lambda n: ImageFont.truetype(B, n)
TIERS = [('mythic', 'MYTHICAL', '#ff9be0'), ('legendary', 'LEGENDARY', '#ffbf3c'), ('epic', 'EPIC', '#b56bff'), ('rare', 'RARE', '#4fa8ff')]
W, HS, HM, COLS, GAP = 300, 146, 188, 6, 10
CH = 46 + HS + HM + 14
NAMES = {'goldmend':'Goldmend','stormcrown':'Void Knights','nova-vanguard':'Nova Vanguard','sky-pirates':'Sky Pirates','hon-viet':'Hồn Việt','stars-stripes':'Stars & Stripes','sun-dynasty':'Sun Dynasty','wa-no-kokoro':'Wa no Kokoro','arirang':'Arirang','hua-yun':'Hua Yun','alma-mexicana':'Alma Mexicana'}
title = lambda p: NAMES[p['id'].replace('voltkit-','')] + (' victory' if slot == 'victory' else ' entrance' if p['tier'] == 'mythic' else ' landing') if p['from'] == 'skin' else p['name']
def pick(folder, prefix, best):
    fs = glob.glob(f'{R}/{folder}/{prefix}__*.png')
    if not fs: return None
    return Image.open(min(fs, key=lambda f: abs(float(re.search(r'__([\d.]+)\.png$', f)[1]) - best))).convert('RGB')
def cell(p):
    c = Image.new('RGB', (W, CH), '#1d1613'); d = ImageDraw.Draw(c); m = M.get((slot, p['id'])); mark = marks.get(f"{slot}:{p['id']}")
    col = next(t[2] for t in TIERS if t[0] == p['tier'])
    d.rectangle((0, 0, W, 4), fill=col); d.text((6, 8), title(p), font=F(14), fill='#fff6e2')
    src = {'shop': f"Shop {p.get('price')}", 'earned': 'earned', 'skin': "skin's own"}[p['from']]
    d.text((6, 27), src + (f" · {round(m['w'])}×{round(m['h'])} · paint {m['ink']/1000:.0f}k · cost {(m['fills']+m['points'])/1000:.1f}k" if m else ' · at the feet only'), font=F(11), fill='#c9bba6')
    a = pick('shop', f"stage__{slot}__{p['id']}", p['best'])
    if a:
        h = a.height; w = round(h * W / HS); box = Image.new('RGB', (w, h), '#0d0b10'); box.paste(a, ((w - a.width) // 2, 0)); c.paste(box.resize((W, HS), Image.LANCZOS), (0, 46))
    b = pick('wide', f"{slot}__{p['id']}", p['best'])
    if b: c.paste(b.resize((W, HM), Image.LANCZOS), (0, 46 + HS + 4))
    if mark:
        t, k = mark; colr = '#ff5a4a' if k == 'down' else '#ffc23d'
        d.rectangle((1, 1, W - 2, CH - 2), outline=colr, width=4); w = d.textlength(t, font=F(13)); d.rectangle((W - w - 14, 6, W - 4, 26), fill=colr); d.text((W - w - 9, 8), t, font=F(13), fill='#1d1613')
    return c
if __name__ != '__main__': raise SystemExit
rows = []
for t, name, col in TIERS:
    ps = [p for p in P if p['tier'] == t]; ps.sort(key=lambda p: ({'shop': 0, 'skin': 1, 'earned': 2}[p['from']], -(M.get((slot, p['id'])) or {'ink': 0})['ink']))
    rows.append((name, col, ps))
H = 60 + sum(40 + -(-len(ps) // COLS) * (CH + GAP) for _, _, ps in rows)
s = Image.new('RGB', (COLS * (W + GAP) + GAP, H), '#0d0a09'); d = ImageDraw.Draw(s)
d.text((12, 12), f"{'Entrances' if slot == 'entrance' else 'Victories'} by rarity, each at its best moment: top, the Shop's stage at 844×390; below, a match", font=F(20), fill='#fff6e2'); y = 60
for name, col, ps in rows:
    d.text((12, y + 4), f'{name} ({len(ps)})' + (' · none in the game' if not ps else '') + f'', font=F(24), fill=col); y += 40
    for i, p in enumerate(ps): s.paste(cell(p), (GAP + (i % COLS) * (W + GAP), y + (i // COLS) * (CH + GAP)))
    y += -(-len(ps) // COLS) * (CH + GAP)
s.save(out, quality=88); print(out, s.size)
