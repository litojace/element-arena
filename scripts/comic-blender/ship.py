"""Saves a painted place's layers as the comic's own pictures: their names,
sizes and close-up copies (scenery/paint/vale.ts says what each is).

  python ship.py <work folder> <out folder> [--camera panel]
"""
import argparse
import os

from PIL import Image, ImageFilter

# Each picture: the layer it is, its size in points, and the WebP quality.
PICTURES = {"vale-far": ("far", (2880, 720), 82), "vale-clouds": ("clouds", (2880, 360), 80), "vale-mid": ("mid", (2880, 720), 82),
            "vale-near": ("near", (640, 720), 82), "vale-hole": ("hole", (960, 304), 84)}
# A close panel's copies, out of focus: from which, and how far (in the frame's units).
SOFT = {"vale-far-soft": ("vale-far", 14), "vale-mid-soft": ("vale-mid", 9)}
SOFT_SIZE = (1440, 360)


def soften(im, units):
    """Blurred with its see-through part, so that no dark rim comes in."""
    small = im.convert("RGBa").resize(SOFT_SIZE, Image.LANCZOS)
    return small.filter(ImageFilter.GaussianBlur(units * SOFT_SIZE[0] / 3600)).convert("RGBA")


def main():
    a = argparse.ArgumentParser()
    a.add_argument("work")
    a.add_argument("out")
    a.add_argument("--camera", default="panel")
    o = a.parse_args()
    os.makedirs(o.out, exist_ok=True)
    made = {}
    for name, (layer, size, quality) in PICTURES.items():
        path = os.path.join(o.work, f"{o.camera}-{layer}.png")
        if not os.path.exists(path):
            print(f"{name}: no {os.path.basename(path)}, left out")
            continue
        im = Image.open(path).convert("RGBA")
        made[name] = (im.convert("RGBa").resize(size, Image.LANCZOS).convert("RGBA") if im.size != size else im), quality
    for name, (source, units) in SOFT.items():
        if source in made:
            made[name] = soften(made[source][0], units), 80
    for name, (im, quality) in made.items():
        file = os.path.join(o.out, name + ".webp")
        im = im.convert("RGB") if "far" in name else im
        im.save(file, quality=quality, method=6)
        print(f"{name}.webp  {im.size[0]}x{im.size[1]}  {os.path.getsize(file) / 1024:.0f} KB")


if __name__ == "__main__":
    main()
