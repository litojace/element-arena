"""The light along an App Store picture's device: its top edge catches the
place's light, and goes dark under who stands on it."""
import numpy as np
import screen
from PIL import Image

LIGHT = (196, 190, 214)
STRONG = .62     # how much of the light the edge takes
THICK = .0022    # how thick the lit edge is, of the picture's height
DARK = 60        # the device's own color is darker than this: nobody in front of it is lit
TOUCH = .2       # half the width of a figure's touch, of its height


def lit(front, v, shot, device):
    """The foreground with its device's top edge lit."""
    data, shape = shot["device"], screen.SHAPES[device]
    wide = data["wide"] * v.size[0]
    left, top = data["x"] * v.size[0] - wide / 2, data["foot"] * v.size[1] - shape.tall * wide
    px = np.asarray(front).astype(float)
    h, w = px.shape[:2]
    xs = np.arange(w)
    # Out at the rounded corners the edge turns away from the light.
    bend = shape.corner * wide * 1.1
    along = np.clip(np.minimum(xs - left - bend, left + wide - bend - xs) / (.3 * bend), 0, 1)
    for f in shot["figures"]:
        if f.get("on") == "device" or "low" in f:
            tall = f["tall"] * v.focal / v.away(f.get("foot", data["foot"])) * v.unit
            along *= np.clip(np.abs(xs - f["x"] * w) / (TOUCH * tall) - .35, 0, 1)
    down = (np.arange(h) - top) / (THICK * h)
    edge = np.clip(1 - np.abs(down - 1), 0, 1)[:, None] * along[None]
    edge *= (px[..., 3] > 250) & (px[..., :3].max(axis=2) < DARK)
    k = (STRONG * edge)[..., None]
    px[..., :3] = px[..., :3] * (1 - k) + np.array(LIGHT) * k
    return Image.fromarray(px.round().astype(np.uint8), "RGBA")
