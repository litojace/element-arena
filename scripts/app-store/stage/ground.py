"""The soft dark right under what stands in an App Store picture.

Painted on the place itself, under everything foreground.py renders: the
shadows that fall come from there, the touch of the ground from here.
"""
import numpy as np
import screen
from PIL import Image

INK = (22, 16, 38)
DEEP = .8        # how dark it is right at the feet
AIRY = 1.2       # how fast that thins with the height of who is in the air
ROUND = .6       # its depth to its width, on the floor
THIN = .13       # its least depth to its width in the picture: on a floor level with our eyes it still shows
WEIGHT = .46     # how far a body's own dark reaches to each side, of its width
SOLES = (1.4, .8, .012)  # right under who stands: how wide (of its soles) and how dark, and how far behind the toes
LANDS = (.62, .72)  # right under who is in the air, where it will land: how wide, of its whole dark, and how dark
BEHIND = .07     # a figure's drawing shows its toes: its weight is this much of its height behind them


def _patch(v, x, away, wide, high, strength):
    """How dark each of the picture's pixels is from one thing's touch."""
    w, h = v.size
    mid, row = v.seen(x, away, high)
    # Deeper in the picture the same length is shorter: by our eyes' height.
    far = v.focal * v.unit / away
    across = wide * far
    deep = max(across * ROUND * (v.eye - high) / away, across * THIN)
    xs, ys = (np.arange(w)[None] - mid) / across, (np.arange(h)[:, None] - row) / deep
    return strength * np.clip(1 - np.hypot(xs, ys), 0, 1) ** .95


def touched(picture, v, shot):
    """The picture with the ground dark under its figures and its device."""
    light = np.ones((v.size[1], v.size[0]))
    for f in shot["figures"]:
        if f.get("on") == "device" or "low" in f:
            continue
        # Behind the device, a little further off than it stands.
        away, air = v.away(f["foot"]), f.get("high", f.get("air", 0))
        on = f.get("on", 0)
        tall, (middle, half) = f["tall"], f["soles"]
        # In the air the lowest part may be a tail: the dark is under the body.
        x = v.across(f["x"], away) + (0 if air else middle * tall)
        light *= 1 - _patch(v, x, away + BEHIND * tall, tall * f["wide"] * WEIGHT, on, DEEP / (1 + AIRY * air))
        if air:
            wide, dark = LANDS
            light *= 1 - _patch(v, x, away + BEHIND * tall, tall * f["wide"] * WEIGHT * wide, on, dark)
        else:
            wide, dark, behind = SOLES
            light *= 1 - _patch(v, x, away + behind * tall, tall * half * wide, on, dark)
    x, away, wide = screen.stands(v, shot["device"])
    for k in (-.34, -.17, 0, .17, .34):
        light *= 1 - _patch(v, x + k * wide, away, wide * .2, 0, DEEP * .7)
    out = np.asarray(picture.convert("RGB")) * light[..., None] + np.array(INK) * (1 - light[..., None])
    return Image.fromarray(out.astype(np.uint8)).convert("RGBA")
