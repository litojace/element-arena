"""The swell of shallows_water as Glacelle stops it: the same wave in the same
place, clear blue ice, its crest worn smooth for a slide.

  python -m shallows_ice.model <work folder>     (from scripts/comic-blender)
  python ship.py <work folder> shallows_ice
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import trailkit  # noqa: E402,F401
import kit  # noqa: E402
import model  # noqa: E402
import numpy as np  # noqa: E402
from noise import mix, rgb, smooth  # noqa: E402
from PIL import Image  # noqa: E402
from scipy import ndimage as nd  # noqa: E402
from shallows_light import daylight  # noqa: E402
from shallows_water import breaker, brush, footing, stage, swell  # noqa: E402
from shallows_water.drawings import SWELL_FOOT  # noqa: E402

ICE, ICE_LIT, ICE_DEEP, SNOW = "#a5d8ec", "#d8f3fa", "#5fa9cf", "#f7fdff"
# The picture, in the swell's units: how wide, and how far up and down from the swell's spot.
WIDE, TALL, UNDER = 1340, 440, 50
SCALE = 1.4


def build():
    """The wave as it stands at 0, stopped: clear blue ice with its stripes
    inside it, snow where it was white. Its crest is worn smooth from its
    highest point down to the sand: the slide."""
    s, v, age, x, y, up, size = swell.points(0)
    col, white, out = swell.skin(s, v, age, 0)
    light = col.mean(-1)
    ice = mix(rgb(ICE_DEEP), rgb(ICE), smooth(0.35, 0.66, light))
    ice = mix(ice, rgb(ICE_LIT), smooth(0.66, 0.90, light))
    worn = smooth(-1.0, -0.5, s) * smooth(0.10, 0.04, np.abs(v - breaker.section.CREST))
    even = lambda a: a + (nd.gaussian_filter1d(a, 45, axis=0, mode="nearest") - a) * smooth(-0.8, -0.2, s)
    x, y, up = even(x), even(y), even(up)
    swell.stand("ice", x, y, up, out * size * (1 - 0.95 * worn), mix(ice, rgb(SNOW), white * (1 - worn)),
                rough=0.16, through=0.25, glow=0.16)
    x, y, up = swell.apron(0)
    swell.stand("drift", x, y, up, up * 0, np.broadcast_to(rgb(SNOW), (*x.shape, 3)))


def frozen_foot(shape):
    """The thin water the wave lay in, ice now, in a picture of this shape."""
    water = footing.swell(SCALE)
    (x0, _), (r0, _) = footing.SWELL
    col = mix(rgb(ICE), rgb(SNOW), smooth(0.62, 0.95, water[..., :3].min(-1)))
    ice = np.dstack([col, np.minimum(water[..., 3] * 1.25, 1)])
    whole = np.zeros(shape, np.float32)
    left, top = round((WIDE / 2 + x0) * SCALE), round((TALL + r0) * SCALE)
    cut = ice[:shape[0] - top, max(0, -left):max(0, -left) + shape[1]]
    left = max(0, left)
    whole[top:top + cut.shape[0], left:left + cut.shape[1]] = cut
    return whole


def over(upper, lower):
    """One see-through picture on another."""
    a, b = upper[..., 3:], lower[..., 3:] * (1 - upper[..., 3:])
    return np.dstack([(upper[..., :3] * a + lower[..., :3] * b) / np.maximum(a + b, 1e-4), a + b])


def main():
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    kit.start()
    build()
    daylight()
    unit, row = SWELL_FOOT
    stage.PANEL.set_up((unit - WIDE / 2, unit + WIDE / 2, row - TALL, row + UNDER), SCALE)
    model.engine(24)
    light = model.shot(os.path.join(out, "ice-light"), "RGBA")
    # (No line round it: on ice so pale it would be the only edge in the scene.)
    picture = brush.painted(light, SCALE, pen=0)
    picture = over(picture, frozen_foot(picture.shape))
    Image.fromarray((np.clip(picture, 0, 1) * 255 + 0.5).astype(np.uint8)).save(os.path.join(out, "panel-ice.png"))


if __name__ == "__main__":
    main()
