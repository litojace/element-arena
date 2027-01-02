"""Lays an App Store picture together: its painted place, the headline, the game, what
stands in front (foreground.py) and what drifts in the air.

  python picture.py <shot> <device> <foreground.png> <out folder>
                     --captures <folder> --places <folder> --cuts <folder>
"""
import argparse
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import air  # noqa: E402
import ground  # noqa: E402
import numpy as np  # noqa: E402
import rim  # noqa: E402
import screen  # noqa: E402
import shots  # noqa: E402
import sizes  # noqa: E402
import words  # noqa: E402
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter  # noqa: E402
from view import view  # noqa: E402

FAR = .0009      # how soft the place is, of the picture's height: the eye stays on the champions
SHADE = .5       # how dark the screen is under a paw that lies on it
SHADE_REACH = .009   # how far that shade falls, of the screen's height
DIM = .18        # how much darker the sky is right behind the headline


def scenery(place, v, folder):
    """The part of the painted place this picture shows."""
    im = Image.open(os.path.join(folder, place["picture"])).convert("RGB")
    x0, x1, r0, r1 = place["window"]
    sharp = im.width / (x1 - x0)
    if abs(im.height / (r1 - r0) / sharp - 1) > .01:
        raise SystemExit(f"{place['picture']} is {im.size}, not the shape of its window {place['window']}")
    l, t, r, b = v.box()
    box = [(l - x0) * sharp, (t - r0) * sharp, (r - x0) * sharp, (b - r0) * sharp]
    if sharp < .85 * v.unit:
        print(f"NOTE {place['picture']} is enlarged {v.unit / sharp:.2f} times")
    im = im.resize(v.size, Image.LANCZOS, box=box)
    for sign in place.get("signs", []):
        l, t, r, b = sign["box"]
        words.on_sign(im, sign["text"], sign["color"], [(l - v.left) * v.unit, (t - v.top) * v.unit, (r - v.left) * v.unit, (b - v.top) * v.unit])
    im = im.filter(ImageFilter.GaussianBlur(FAR * v.size[1]))
    return ImageEnhance.Color(im).enhance(place.get("vivid", 1))


def dimmed(im, box, strength):
    """Darker behind the headline, softly, so its cream stands out."""
    w, h = im.size
    x, y = np.arange(w)[None] / h, np.arange(h)[:, None] / h
    l, t, r, b = (n / h for n in box)
    off = np.hypot(np.maximum(np.maximum(l - x, x - r), 0), np.maximum(np.maximum(t - y, y - b), 0) * 1.2)
    k = 1 - strength * np.exp(-(off / .16) ** 2)
    return Image.fromarray((np.asarray(im) * k[..., None]).astype(np.uint8))


def bodies(v, shot, device):
    """Where each figure is, more or less, its hat to its feet: nothing
    drifts over it (a light on a chest looked like a hole in the costume)."""
    top = screen.top(v, device, shot["device"])
    for f in shot["figures"]:
        away = v.away(f.get("foot", shot["device"]["foot"]))
        on = top if f.get("on") == "device" else top - f["low"] * f["tall"] if "low" in f else f.get("high", f.get("on", 0))
        tall = f["tall"] * v.focal / away * v.unit
        x, feet = v.seen(v.across(f["x"], away), away, on + f.get("air", 0))
        yield x - tall * .45, feet - tall, x + tall * .45, feet


def under(capture, over):
    """The screen with the shade of what lies on it, and of nothing else: in
    the device's opening the foreground holds only figures."""
    reach = round(SHADE_REACH * capture.height)
    shade = Image.new("L", capture.size)
    shade.paste(over.getchannel("A"), (reach // 2, reach))
    shade = shade.filter(ImageFilter.GaussianBlur(reach)).point(lambda a: round(a * SHADE))
    return Image.composite(Image.new("RGBA", capture.size, (*ground.INK, 255)), capture, shade)


def played(picture, box, path, device, front):
    """The game's own screen in the device, straight and in its own colors:
    the foreground's opening rounds its corners."""
    capture = Image.open(path).convert("RGBA")
    screen.fits(device, capture)
    l, t, r, b = box[0] - 1, box[1] - 1, box[2] + 1, box[3] + 1
    size = round(r) - round(l), round(b) - round(t)
    # Under the rim's middle, so no corner of it shows past the device.
    shape = screen.SHAPES[device]
    mask = Image.new("L", size)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, size[0] - 1, size[1] - 1), shape.corner * (r - l), 255)
    # The rim is round the box: inside it, past the rounded corners, are only figures.
    opening = Image.new("L", size)
    ImageDraw.Draw(opening).rounded_rectangle((2, 2, size[0] - 3, size[1] - 3), shape.corner * (r - l), 255)
    over = Image.new("RGBA", size)
    over.paste(front.crop((round(l), round(t), round(r), round(b))), (0, 0), opening)
    picture.paste(under(capture.resize(size, Image.LANCZOS), over), (round(l), round(t)), mask)


def signed(picture, logo, folder):
    """The game's logo, where the first picture has it, `wide` of its width:
    its left, top, right and bottom."""
    im = Image.open(os.path.join(folder, "wordmark.png")).convert("RGBA")
    im = im.crop(im.getbbox())
    w, h = picture.size
    wide = round(logo["wide"] * w)
    im = im.resize((wide, round(im.height * wide / im.width)), Image.LANCZOS)
    left, top = round(logo["x"] * w - wide / 2), round(logo["top"] * h)
    picture.alpha_composite(im, (left, top))
    return left, top, left + im.width, top + im.height


def main():
    a = argparse.ArgumentParser()
    a.add_argument("shot")
    a.add_argument("device")
    a.add_argument("front")
    a.add_argument("out")
    a.add_argument("--captures", required=True)
    a.add_argument("--places", required=True)
    a.add_argument("--cuts", required=True)
    o = a.parse_args()
    shot = sizes.sized(shots.shot(o.shot, o.device), o.cuts)
    place = shots.place(shot["place"])
    v = view(place, o.device)
    headline, box = words.laid(shot["headline"], v.size, **shot["words"])
    picture = dimmed(scenery(place, v, o.places), box, shot.get("dim", DIM)).convert("RGBA")
    picture = ground.touched(picture, v, shot)
    picture.alpha_composite(headline)
    front = Image.open(o.front).convert("RGBA")
    front = front if front.size == v.size else front.resize(v.size, Image.LANCZOS)
    played(picture, screen.box(v, o.device, shot["device"]), os.path.join(o.captures, o.device, shot["capture"]), o.device, front)
    picture.alpha_composite(rim.lit(front, v, shot, o.device))
    clear = [box, screen.box(v, o.device, shot["device"]), *bodies(v, shot, o.device)]
    if "logo" in shot:
        clear.append(signed(picture, shot["logo"], o.cuts))
    done = air.drift(picture.convert("RGB"), shot["air"], o.shot, clear)
    out = os.path.join(o.out, os.path.splitext(shot["capture"])[0] + ".jpg")
    done.save(out, quality=93, subsampling=0)
    print("wrote", out, done.size)


if __name__ == "__main__":
    main()
