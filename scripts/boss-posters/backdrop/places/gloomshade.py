"""Behind Inkpurr: its ink studio at the evening's end (raid_lantern_yard), the
paper windows lit, and the last lamp burning beside it on the slabs."""
import courtkit  # noqa: F401
from built import Built, at
import numpy as np
from light import Light
from noise import mix, rgb, smooth
from paint import Air
from raid_lantern_yard import court, palette

from eye import on_floor

from . import clouds, ground

LAMP = 2.1  # how tall the lamp beside it stands, in the poster's units
LIGHT = Light(sun=0.35, sun_colour="#b9b0ff", soft=0.20, sky=0.60, sky_colour="#8d86e0", front=0.40, front_colour="#a99be0")
SUN = (0.30, -0.50, -0.70)
FOG_LIGHT = Light(sun=2.6, sun_colour="#e7c8ff", sky=0.45, sky_colour="#8d86e0"), (0.30, -0.80, 0.20)
AIR = Air(haze="#6b5cb0", near=16, far=60, least=0, most=0.25, lift="#06041a", warm="#fff0e6", pen=1.15,
          sun=(0.03, 0.02, 0.02), shade=(0.006, 0.004, 0.04), rich=1.12, bloom=0.55, under=0.30, sea=("#4a3f8f", "#7a63b4", "#c79fd0"))
TONES = 8, 52, 97
GRAIN = 0.022
TOP, MID, LOW = "#171238", "#3c2f78", "#a070b0"
CLOUDS = (((-30, 12, 70), 42, 30, 0.44), ((36, 16, 74), 46, 32, 0.40))


def paper_lamp(s, x, y, tall):
    """A standing lamp like the yard's own, near enough to see how it is made:
    paper in a frame of thin bars, on four feet, under a little roof."""
    k = tall * 100  # px across
    half, up = 0.27 * k, lambda part: part * tall * 76
    deep = half * 0.65
    s.use(palette.lamp()).block(x - half * 0.90, x + half * 0.90, y - deep * 0.90, y + deep * 0.90, up(0.13), up(0.78))
    s.use(palette.wood())
    for side in (-1, 1):
        for front in (-1, 1):
            s.rod([(x + side * half, y + front * deep, 0), (x + side * half, y + front * deep, up(0.80))], 0.030 * k, 8)
    for front in (-1, 1):
        for high, thick in ((0.11, 0.030), (0.33, 0.012), (0.56, 0.012), (0.79, 0.030)):
            s.rod([(x - half, y + front * deep, up(high)), (x + half, y + front * deep, up(high))], thick * k, 8)
            s.rod([(x + front * half, y - deep, up(high)), (x + front * half, y + deep, up(high))], thick * k, 8)
        for across in (-0.34, 0.34):
            s.rod([(x + across * half, y + front * deep, up(0.11)), (x + across * half, y + front * deep, up(0.79))], 0.012 * k, 8)
            s.rod([(x + front * half, y + across * deep, up(0.11)), (x + front * half, y + across * deep, up(0.79))], 0.012 * k, 8)
    s.use(palette.tile())
    wide, back = half * 1.42, deep * 1.42
    eaves = [(x - wide, y + back, up(0.81)), (x + wide, y + back, up(0.81)), (x + wide, y - back, up(0.81)), (x - wide, y - back, up(0.81))]
    for a, b in zip(eaves, eaves[1:] + eaves[:1]):
        s.face([a, b, (x, y, up(0.97))])
        s.rod([a, b], 0.022 * k, 8)
        s.rod([a, (x, y, up(0.97))], 0.018 * k, 8)
    s.use(palette.gilt()).ball(at(x, y, up(0.985)), 0.045 * tall)


def build(view, coarse):
    ground.lay(court, view["layout"], (-300, 1900, -200, 620), 1.3 * coarse)
    court.stand_round(view["layout"], "court")
    lamp = Built("lamp")
    paper_lamp(lamp, *on_floor(view, view["places"]["lantern"]), LAMP * view["units"])
    lamp.done()
    clouds.stand(view, CLOUDS)


def lamps(view):
    x, y, z = view["places"]["lantern"]
    return {"lantern": ((x, y + 0.3, z), 0.5, 420 * view["units"] ** 2, "#ffb45a")}


def sky(across, up):
    img = mix(rgb(LOW), rgb(MID), smooth(0.02, 0.30, up))
    return mix(img, rgb(TOP), smooth(0.26, 0.75, up)).astype(np.float32)
