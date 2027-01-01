"""The avenue's glass vault that night, every pane warm with the lamps under it."""
import trailkit  # noqa: F401
import kit
from glass_town.long_roof import Vault
from kinds import LAMP, THING
from kit import Shape, hue

from .views import PANEL

VAULT = Vault(PANEL, eaves=640, ridge=428)
PANES = ("#ffcf80", "#f7bd70", "#ffd992", "#eeb06a")
LIT = (1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1)      # a lamp burns under these ribs


def stand():
    g, s = Shape("roof-glass", 5), Shape("roof-ribs", 5)

    def glass(i, j):
        lit = LIT[i % len(LIT)]
        col = PANES[g.rnd.randrange(4)] if lit else "#a58498"
        dim = (1.0, 0.85, 0.62, 0.42)[j] * (g.rnd.uniform(0.5, 0.62) if lit else 0.12)
        return hue(col, second="#ffe6b0", rough=0.3, glow=round(dim, 2), mottle=0.12, grain=3, bump=0.0, worn=0, vary=0)

    VAULT.panes(g, glass)
    VAULT.ribs(s)
    kit.stand(g.mesh(), (0, 0, 0), index=LAMP)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
