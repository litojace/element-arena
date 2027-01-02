"""Behind Lumiwick: its campsite on the volcano's rim (raid_sky_terrace), the
sun just down. The crater's light comes up behind the camp, clouds stand round
it, and Lumiwick's own coals light the stone under it."""
import courtkit  # noqa: F401
import numpy as np
from light import Light
from noise import mix, rgb, smooth
from paint import Air
from raid_sky_terrace import camp, corners, court, crater, growth, lumber
from raid_sky_terrace import columns

from . import clouds, ground

LIGHT = Light(sun=1.5, sun_colour="#ffc08a", soft=0.10, sky=0.95, sky_colour="#b9a0dc", front=0.95, front_colour="#d9b6c8")
SUN = (-0.70, -0.42, -0.30)
FOG_LIGHT = Light(sun=3.4, sun_colour="#ffc79a", sky=0.45, sky_colour="#a68fd8"), (-0.45, -0.70, 0.30)
AIR = Air(haze="#c98a94", near=18, far=70, least=0, most=0.35, lift="#0a0610", warm="#ffeeda", pen=1.15,
          sun=(0.06, 0.04, 0.01), shade=(0.012, 0.006, 0.04), rich=1.08, under=0.30, sea=("#7a5590", "#d98b8d", "#ffdcae"))
TONES = 8, 52, 97
GRAIN = 0.022
TOP, HIGH, MID, LOW = "#4a3674", "#8a5487", "#dd8479", "#ffc98d"
# The crater's own light: where it is strongest (across the sky), how wide, how high.
GLOW = "#ff9440", 0.30, 0.62, 0.34
CLOUDS = (((-26, 1, 62), 44, 34, 0.62), ((34, 3, 66), 50, 38, 0.66), ((6, -6, 50), 46, 30, 0.40), ((-44, 16, 90), 40, 24, 0.34), ((52, 24, 96), 36, 20, 0.34))


def build(view, coarse):
    ground.lay(court, view["layout"], (-300, 1700, -330, 640), 1.1 * coarse)
    columns.stand()
    for part in (crater, lumber, camp, corners, growth):
        part.build()
    camp.firelight()
    clouds.stand(view, CLOUDS)


def lamps(view):
    at = view["bosses"][0]
    fire = view["places"]["crater"]
    far = view["units"] ** 2
    return {"fire": ((fire[0], fire[1] + 3.5, fire[2] - 1.0), 1.5, 2600 * far, "#ff8a3c"),
            "coals": ((at["at"][0], at["at"][1] - 0.3 * at["tall"], -0.4), 0.9, 4200 * far, "#ff9a48")}


def sky(across, up):
    img = mix(rgb(LOW), rgb(MID), smooth(0.02, 0.16, up))
    img = mix(img, rgb(HIGH), smooth(0.14, 0.38, up))
    img = mix(img, rgb(TOP), smooth(0.34, 0.72, up))
    colour, at, wide, high = GLOW
    return mix(img, rgb(colour), 0.75 * np.exp(-(((across - at) / wide) ** 2) - (up / high) ** 2)).astype(np.float32)
