"""same.py <out> <film a> <film b> <t,…>: two versions' frames one above the other, 3x, and how far they differ."""
import json, sys
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFont, ImageStat
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
C = Path('clips'); out, a, b, ts = sys.argv[1:]; ts = [float(t) for t in ts.split(',')]
def crop(film, t):
    d = C / film; fr = sorted((d / 'frames').glob('*.png')); i = round((.5 + t) * 30); at = json.loads((d / 'places.json').read_text())[i]
    x, y = int(at['x'] * 2), int(at['y'] * 2); return Image.open(fr[i]).convert('RGB').crop((x - 150, y - 100, x + 150, y + 60))
W, H = 600, 320; s = Image.new('RGB', (len(ts) * (W + 6), 2 * (H + 34)), (24, 18, 16)); dr = ImageDraw.Draw(s)
for k, t in enumerate(ts):
    ims = [crop(a, t), crop(b, t)]; d = ImageStat.Stat(ImageChops.difference(*ims).convert('L')); print(t, 'mean', round(d.mean[0], 3), 'of 255')
    for r, (im, n) in enumerate(zip(ims, ('before the speed-up', 'after it'))):
        s.paste(im.resize((W, H), Image.NEAREST), (k * (W + 6), r * (H + 34) + 32)); dr.text((k * (W + 6) + 6, r * (H + 34) + 5), f'{n}, {t:.2f} s', font=F, fill=(255, 246, 226))
s.save(out, quality=90); print(s.size)
