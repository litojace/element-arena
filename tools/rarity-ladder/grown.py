"""Before and after, a row a scene: main, then its two beats now; the Mythicals below, at one scale.
grown.py <before folder> <after folder> <out>  (match.spec.ts's pictures)"""
import sys
from PIL import Image, ImageDraw, ImageFont
A, B, out = sys.argv[1:4]
F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
ROWS = [('entrance__galaxy-entrance', 'Star-tunnel', 'Mythical entrance', '0.80', '0.40', '0.80', 'the tunnel sweeps in', 'three stars fly on out of it'),
 ('victory__eclipse-finale', 'Eclipse finale', 'Mythical victory', '0.92', '0.42', '0.92', 'the moon crosses the sun', 'totality, right behind the winner'),
 ('victory__voltkit-wa-no-kokoro', 'Wa no Kokoro', 'Legendary skin', '1.00', '0.85', '1.62', 'the golden willow', 'it becomes a weeping cherry'),
 ('victory__voltkit-stars-stripes', 'Stars & Stripes', 'Legendary skin', '1.06', '0.80', '1.45', 'the stars open', 'the stripes fly in'),
 ('victory__voltkit-alma-mexicana', 'Alma Mexicana', 'Legendary skin', '1.00', '1.05', '1.55', 'piñatas swing down', 'they burst'),
 ('victory__voltkit-hua-yun', 'Hua Yun', 'Legendary skin', '1.15', '0.75', '1.95', 'over the winner after its pearl', 'caught: it burns gold')]
W, H, L, T, G = 560, 352, 0, 40, 10
s = Image.new('RGB', (3 * (W + G) + G, 56 + (len(ROWS) + 1) * (H + T + G)), '#0d0a09'); d = ImageDraw.Draw(s)
d.text((G, 14), 'In a real match (Voltkit, High graphics), every picture at one scale', font=F(24), fill='#fff6e2')
def put(col, y, folder, name, title, tone):
    x = G + col * (W + G)
    d.text((x + 4, y + 9), title, font=F(18), fill=tone)
    s.paste(Image.open(f'{folder}/{name}.png').convert('RGB').resize((W, H), Image.LANCZOS), (x, y + T))
y = 56
for key, name, kind, was, one, two, w1, w2 in ROWS:
    put(0, y, A, f'{key}__{was}', f'{name} · before', '#c9bba6')
    put(1, y, B, f'{key}__{one}', f'Now {one} s: {w1}', '#ffc23d'); put(2, y, B, f'{key}__{two}', f'Now {two} s: {w2}', '#ffc23d')
    y += H + T + G
put(0, y, B, 'victory__voltkit-stormcrown__1.40', 'To compare: Void Knights (Mythical)', '#ff9be0'); put(1, y, B, 'victory__voltkit-goldmend__1.75', 'To compare: Goldmend (Mythical)', '#ff9be0')
put(2, y, B, 'entrance__trails-end-entrance__1.05', "To compare: Trail's End (Legendary)", '#ffbf3c')
s.save(out, quality=88, method=6)
