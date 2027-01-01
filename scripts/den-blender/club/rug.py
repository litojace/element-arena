"""The braided oval rug the party stands on, in the Lobby's own ellipse
(lobby-dens/modeled/club.json)."""
import rugs
from pictures import places

# From the rim in: how many braids of each colour.
BANDS = (("#b5573f", 2), ("#d9c49a", 3), ("#cf9446", 3), ("#dccaa2", 6), ("#d3ab68", 2), ("#dfcfab", 99))


def build():
    rugs.braided(places("club")["rug"], BANDS, "#8f5a43")
