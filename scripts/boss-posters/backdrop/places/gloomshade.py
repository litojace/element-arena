"""Behind Inkpurr: its ink studio at the evening's end (raid_lantern_yard), the
paper windows lit, and the last lamp burning beside it on the slabs."""
import courtkit  # noqa: F401
from built import Built
import numpy as np
from light import Light
from noise import mix, rgb, smooth
from paint import Air
from raid_lantern_yard import court, palette, walls

from . import clouds, ground

LIGHT = Light(sun=0.35, sun_colour="#b9b0ff", soft=0.20, sky=0.42, sky_colour="#8d86e0", front=0.22, front_colour="#a99be0")
SUN = (0.30, -0.50, -0.70)
FOG_LIGHT = Light(sun=2.6, sun_colour="#e7c8ff", sky=0.45, sky_colour="#8d86e0"), (0.30, -0.80, 0.20)
AIR = Air(haze="#6b5cb0", near=16, far=60, least=0, most=0.25, lift="#06041a", warm="#fff0e6", pen=1.15,
          sun=(0.03, 0.02, 0.02), shade=(0.006, 0.004, 0.04), rich=1.06, under=0.30, sea=("#4a3f8f", "#7a63b4", "#c79fd0"))
TONES = 8, 52, 97
GRAIN = 0.022
TOP, MID, LOW = "#171238", "#3c2f78", "#a070b0"
CLOUDS = (((-30, 12, 70), 42, 30, 0.44), ((36, 16, 74), 46, 32, 0.40))


def build(view, coarse):
    ground.lay(court, view["layout"], (-300, 1900, -200, 620), 1.3 * coarse)
    court.stand_round(view["layout"], "court")
    clouds.stand(view, CLOUDS)


def lamps(view):
    x, y, z = view["places"]["lantern"]
    return {"lantern": ((x, y + 0.3, z), 0.5, 60 * view["units"] ** 2 * 6, "#ffb45a")}


def sky(layer, across, up):
    img = mix(rgb(LOW), rgb(MID), smooth(0.02, 0.30, up))
    return mix(img, rgb(TOP), smooth(0.26, 0.75, up)).astype(np.float32)
