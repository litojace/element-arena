"""One row per effect: its old look, then moments of the new one, cut from match films.
moments.py <out> "<title>|<film>|<old second, or ->|<t1,t2,t3,t4>" …   (films: clips/<film>-new and -old)"""
import json, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
W, H = 430, 330
def cut(film, t):
    d = Path('clips') / film; fr = sorted((d / 'frames').glob('*.png')); i = min(len(fr) - 1, round((.5 + t) * 30))
    at = json.loads((d / 'places.json').read_text())[i]; x, y = int(at['x'] * 2), int(at['y'] * 2)
    return Image.open(fr[i]).convert('RGB').crop((x - 150, y - 165, x + 150, y + 65)).resize((W, H), Image.LANCZOS)
rows = [a.split('|') for a in sys.argv[2:]]
s = Image.new('RGB', (5 * (W + 6), len(rows) * (H + 36)), (24, 18, 16)); dr = ImageDraw.Draw(s)
for r, (title, film, old, ts) in enumerate(rows):
    cells = ([(f'{title}: before', film + '-old', float(old))] if old != '-' else []) + [(f'{title if old == "-" and not k else ""} {t} s', film + '-new', float(t)) for k, t in enumerate(ts.split(','))]
    for c, (n, f, t) in enumerate(cells):
        x, y = c * (W + 6), r * (H + 36); s.paste(cut(f, t), (x, y + 30)); dr.text((x + 6, y + 4), n.strip(), font=F, fill=(255, 194, 61) if 'before' in n else (255, 246, 226))
s.save(sys.argv[1], quality=88); print(s.size)
