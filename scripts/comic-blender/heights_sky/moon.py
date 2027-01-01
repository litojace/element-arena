"""The crescent over the Heights."""
import trailkit  # noqa: F401
import kit
from heights.crescent import crescent
from kinds import FIRE
from kit import Shape, hue

AWAY = 40.0


def hang(camera, unit, row, r, shine=0.80, turn=0.6, colours=("#fff6dc", "#f6d69a")):
    k = AWAY / camera.focal
    s = Shape("moon").use(hue(colours[0], second=colours[1], glow=shine, mottle=0.06, worn=0, vary=0))
    crescent(s, (0, 0, 0), r * k, 0.02, turn)
    x, y = camera.spot(unit, AWAY)
    o = kit.stand(s.mesh(), (x, y, camera.eye + (camera.horizon - row) * k), index=FIRE)
    o.visible_shadow = o.visible_diffuse = False
