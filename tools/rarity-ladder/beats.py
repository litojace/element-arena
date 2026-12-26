"""Rows of moments from match.spec.ts's pictures, at one scale.
beats.py <rows.json> <out>   rows: {"title": "...", "rows": [[[picture, caption], ...], ...]}"""
import json, sys
from PIL import Image, ImageDraw, ImageFont
spec, out = json.load(open(sys.argv[1])), sys.argv[2]
F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
W, H, T, G = 620, 390, 38, 10
cols = max(map(len, spec['rows']))
s = Image.new('RGB', (cols * (W + G) + G, 54 + len(spec['rows']) * (H + T + G)), '#0d0a09'); d = ImageDraw.Draw(s)
d.text((G, 13), spec['title'], font=F(23), fill='#fff6e2')
for r, row in enumerate(spec['rows']):
    for c, (path, caption) in enumerate(row):
        x, y = G + c * (W + G), 54 + r * (H + T + G)
        d.text((x + 4, y + 8), caption, font=F(17), fill='#ffc23d')
        s.paste(Image.open(path).convert('RGB').resize((W, H), Image.LANCZOS), (x, y + T))
s.save(out, quality=88, method=6)
