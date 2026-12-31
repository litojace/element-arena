"""Pearlwater Shallows by day, for every place of chapter 2: the trail map's
sun and sky (trail-blender/shallows), a little higher and from further to the
left, so that a thing's shade lies to the right as the cast's does
(backdrops/shallows-ground.ts, DAY_SUN)."""
import trailkit  # noqa: F401
import model
from paint import Air, Sky

SUN = dict(way=(0.72, 0.28, -0.78), energy=4.2, colour="#ffedc8")
SKYLIGHT = ("#b4d4f4", 0.72)


def daylight():
    model.sun(**SUN)
    model.sky(*SKYLIGHT)


NEAR_AIR = Air(haze="#cfe6e2", near=12.0, far=60.0, least=0.03, most=0.46, lift="#060808", warm="#fff6e2",
               sun=(0.26, 0.20, 0.08), shade=(0.0, 0.02, 0.07), pen=0.85, rich=1.0)
# The far sea is built a tenth as large and as near as it lies.
FAR_AIR = Air(haze="#c6e2e6", near=2.5, far=60.0, least=0.05, most=0.40, lift="#060808", warm="#fff6e2",
              sun=(0.26, 0.20, 0.08), shade=(0.0, 0.02, 0.07), pen=0.42, rich=0.98)
SKY = Sky(colours=("#5fa8e2", "#86c2ec", "#b4dcf0", "#dcedea", "#fdf0d6"), bottom=504, glow="#fff4d2", glow_at=(60, 150, 430),
          cloud=("#a9bfdd", "#e6eef6", "#fffdf6"))
