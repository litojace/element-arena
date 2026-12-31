"""The comic's pictures of the night Vale (trails_end/pictures.py says how to
read this), and the windows its two props are rendered in, each as it lies in
its panel (chapters/finale-tunnel.ts)."""
from PIL import Image, ImageChops, ImageDraw, ImageFilter

from .lanterns import HELD

HOLE, EARTH = (1675, 2357, 610, 826), (1579, 2453, 530, 836)
PICTURES = {"vale-night-far": ("far", (2880, 720), 68), "vale-night-mid": ("mid", (2880, 720), 68), "vale-night-lamps": ("lamps", (2880, 720), 72),
            "vale-night-near": ("near", (640, 720), 82), "vale-night-hole": ("hole", (960, 304), 84), "vale-night-earth": ("earth", (960, 336), 84)}
LIT = {"lamps": ("lit", "mid")}
SOFT = {"vale-night-far-soft": ("vale-night-far", 14), "vale-night-mid-soft": ("vale-night-mid", 9), "vale-night-lamps-soft": ("vale-night-lamps", 9)}
OPAQUE = ("vale-night-far", "vale-night-far-soft")
SMOOTH = ("vale-night-lamps", "vale-night-lamps-soft")


def halos(size):
    """The lamps' glow in the open air behind them, where the unlit picture
    has nothing to brighten: a wide one and a close one round each."""
    k = size[0] / 3600
    whole = Image.new("L", size, 0)
    for reach, light in ((92, 60), (40, 95)):
        one = Image.new("L", size, 0)
        for unit, row, big, _ in HELD:
            r = reach * big * k * 0.6
            ImageDraw.Draw(one).ellipse((unit * k - r, row * k - r, unit * k + r, row * k + r), fill=light)
        whole = ImageChops.add(whole, one.filter(ImageFilter.GaussianBlur(reach * k * 0.42)))
    out = Image.new("RGBA", size, (255, 190, 100, 0))
    out.putalpha(whole)
    return out


BENEATH = {"vale-night-lamps": halos}
