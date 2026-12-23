"""A group's strips, stills, side-by-side, phone and court-edge sheets.
sheets.py <group folder> "<film>:<title>:<best second>" …"""
import json, subprocess, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22)
T = Path(__file__).parent
C = Path('clips'); O = Path('pics') / sys.argv[1]
N = [(a.split(':')[0], a.split(':')[1], float(a.split(':')[2])) for a in sys.argv[2:]]
COURTS = ('frostbite-lake', 'neon-rooftop')
def frame(film, t):
    d = C / film; fr = sorted((d / 'frames').glob('*.png')); i = min(len(fr) - 1, round((.5 + t) * 30))
    return Image.open(fr[i]).convert('RGB'), json.loads((d / 'places.json').read_text())[i]
def sheet(tiles, cols, out):
    w = tiles[0][1].width; h = max(i.height for _, i in tiles); rows = -(-len(tiles) // cols)
    s = Image.new('RGB', (cols * (w + 8), rows * (h + 42)), (24, 18, 16)); dr = ImageDraw.Draw(s)
    for k, (n, im) in enumerate(tiles):
        x, y = (k % cols) * (w + 8), (k // cols) * (h + 42); s.paste(im, (x, y + 34)); dr.text((x + 8, y + 5), n, font=F, fill=(255, 246, 226))
    s.save(O / out, quality=88)
two, ph, edge, stills = [], [], [], []
for k, (n, name, t) in enumerate(N):
    for c in COURTS:
        subprocess.run([sys.executable, str(T / 'strip.py'), str(O / f'strip-{n}-{c}.webp'), f'{n}-{c}-new', *'-290 290 330 130 5 0.72 0 2.8 0.2'.split()], check=True, stdout=subprocess.DEVNULL)
    im, a = frame(n + '-two', t); x, y = int(a['x'] * 2), int(a['y'] * 2); l = max(0, min(im.width - 900, x - 340)); tp = max(0, min(im.height - 520, y - 300))
    two.append((name + ', two side by side', im.crop((l, tp, l + 900, tp + 520))))
    for size, (w, h) in (('667', (667, 375)), ('852', (852, 393))):
        ph.append((f'{name}, {w}x{h}', frame(f'{n}-{size}', t)[0].resize((900, 900 * h // w), Image.LANCZOS)))
    im, a = frame(n + '-edge', t); tp = max(0, int(a['y'] * 2) - 300); edge.append((name + ", at the court's edge", im.crop((0, tp, 900, tp + 520))))
    stills.append(f'{name}:{n}-{COURTS[k % 2]}-new:{t}')
sheet(two, 2, 'two-at-once.webp'); sheet(ph, 2, 'phones.webp'); sheet(edge, 2, 'edge.webp')
subprocess.run([sys.executable, str(T / 'stills.py'), str(O / 'stills.webp'), *stills], check=True)
