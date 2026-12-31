"""Cuts the painted pictures to what the game loads, with where each lies.

  python ship.py <work> <folder in apps/client/src/courts/painted>

court.webp   the floor with the stands above and the apron below, as sharp
             as the sharpest floor the game bakes
beyond.webp  the far side above the stands, at 1
around.webp  everything round it, at half
blocks.webp  the cover, side by side
frame.json   where each is (PaintedFrame, court-pictures.ts)
"""
import json
import os
import sys

from PIL import Image

QUALITY = dict(court=82, beyond=82, around=80, blocks=88)
GAP = 4  # empty pixels between two pieces, so none takes from its neighbour


def main(work, out):
    with open(f"{work}/plan.json") as f:
        plan = json.load(f)
    picture = lambda name: Image.open(f"{work}/{name}.png")
    with open(f"{work}/court-meta.json") as f:
        density = json.load(f)["scale"]
    os.makedirs(out, exist_ok=True)

    def save(name, image, **how):
        path = f"{out}/{name}.webp"
        image.save(path, quality=QUALITY[name], method=6, **how)
        print(f"{name}: {image.width}x{image.height}, {os.path.getsize(path) / 1024:.0f} KB, {image.width * image.height * 4 / 2**20:.1f} MB decoded")

    save("court", picture("court"))
    world, around = picture("world"), plan["surround"]
    k = world.width / around["w"]
    left, top = -around["x"] * k, 0
    far = world.crop((round(left), top, round(left + plan["width"] * k), round(plan["beyond"] * k)))
    save("beyond", far.resize((plan["width"], plan["beyond"]), Image.LANCZOS))
    save("around", world.resize((around["w"] // 2, around["h"] // 2), Image.LANCZOS))
    pieces = [picture(f"block-{i}") for i in range(len(plan["blocks"]))]
    sheet = Image.new("RGBA", (sum(p.width + GAP for p in pieces), max(p.height for p in pieces)))
    places, x = [], 0
    for p in pieces:
        sheet.paste(p, (x, 0))
        places.append(dict(x=x, y=0, w=p.width, h=p.height))
        x += p.width + GAP
    save("blocks", sheet, alpha_quality=95)
    frame = dict(density=density, width=plan["width"], height=plan["height"], stands=plan["stands"], apron=plan["apron"], beyond=plan["beyond"], surround=around, pad=plan["pad"], blocks=places)
    with open(f"{out}/frame.json", "w") as f:
        json.dump(frame, f, indent=2)
        f.write("\n")


if __name__ == "__main__":
    main(*sys.argv[1:3])
