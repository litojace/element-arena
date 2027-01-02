"""The pale midnight, the avenue's long roof across it, the Sun Atrium's dome
over that and the light it pours up (mirror-garden-far)."""
import trailkit  # noqa: F401
import kit
from glass_town.long_roof import Vault
from glass_town.stone import polished
from kinds import GRASS, LITTLE, THING
from kit import Shape, hue
from promenade.atrium import atrium
from promenade.props import gilt

from promenade_hours import GARDEN

from .views import PANEL

PANES = ("#d3e6e0", "#c4dcd6", "#e0ece2", "#cddfd2")


def roof(vault):
    g, s = Shape("day-roof", 6), Shape("day-ribs", 6)
    vault.panes(g, lambda i, j: hue(PANES[g.rnd.randrange(4)], second="#f4f6ea", rough=0.16, glow=0.16, mottle=0.10, grain=3, bump=0.0, worn=0, vary=0))
    vault.ribs(s)
    low, x1 = vault.on(0, 0), 14.0
    k = vault.near / vault.camera.focal
    s.use(polished(1)).box((0, low[1] + 0.05, low[2] - 20 * k), (2 * x1 + 8, 0.5, 34 * k), 0.02)
    s.use(gilt()).box((0, low[1] - 0.21, low[2] - 12 * k), (2 * x1 + 8, 0.03, 7 * k), 0.005)
    for i in range(-12, 13):
        s.use(polished(i)).lathe([(0.16, -3.0), (0.14, low[2] - 36 * k)], 20, (i * 300 * k, low[1] + 0.05, 0))
    kit.stand(g.mesh(), (0, 0, 0), index=LITTLE)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def over_the_roofs(camera, unit):
    """All of it, the dome standing at `unit`."""
    roof(Vault(camera, eaves=520, ridge=346))
    dome(unit, 34.0, 1.75, 0.2)


def dome(unit, away, size, sunk):
    x, y = PANEL.spot(unit, away)
    kit.stand(atrium(True), (x, y, -sunk), size, index=THING)


def build(camera, look_only=False):
    over_the_roofs(camera, 2860)
    s = Shape("beyond").use(hue("#8fb868", second="#b4d482", mottle=0.16, grain=18, bump=0.4, worn=0, vary=0))
    s.sheet([[(x, y, 0) for x in (-60, 60)] for y in (4, 90)], smooth=False)
    kit.stand(s.mesh(), (0, 0, 0), index=GRASS)
    GARDEN.light(1.1)
    return camera
