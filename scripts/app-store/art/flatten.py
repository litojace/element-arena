"""Lays painted layers over one another, farthest first, as one picture.

python flatten.py <out.png> <layer.png> [<layer.png> ...]
"""
import sys

from PIL import Image

out, *layers = sys.argv[1:]
if not layers:
    raise SystemExit("usage: flatten.py <out.png> <layer.png> [<layer.png> ...]")
picture = Image.open(layers[0]).convert("RGBA")
for layer in layers[1:]:
    picture.alpha_composite(Image.open(layer).convert("RGBA"))
picture.save(out)
print("wrote", out, picture.size)
