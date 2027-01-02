"""The hours the story's world is painted in: what scene.py lights and
paint.py colors it with. `day` is the map the player flies over. `night` is the
same land, seen wider, for the comic (chapter 7's end, the finale's start):

    python scene.py 0.66 20 night && python paint.py night
"""
import sys
from dataclasses import dataclass


@dataclass(frozen=True)
class Look:
    # The picture, in ground units: where the core (layout.py) starts in it,
    # and its size. The rest is what bleeds past it.
    left: float
    top: float
    width: float
    height: float
    water: float        # the sea's side, and the x of its middle
    water_x: float
    sun: tuple          # its color, how strong
    sky: tuple          # the light from all round: its color, how strong
    lamps: float        # times what shines by itself has by day
    pen: float          # times the pen's widths
    air: tuple          # each land's: multiply, lift, how strong its colors stay
    sunlit: tuple       # what the sun adds to a side it falls on
    shaded: tuple       # and to one it doesn't
    haze: tuple         # on what is far: its color, how much on land, on sea
    waves: tuple        # a crest and the dark under it
    sea: tuple | None   # mixed into the sea: a color, how much
    wash: str           # laid over it all at the end
    edge: str | None    # the one color the sea turns to at the picture's edges


DAY = Look(
    left=5.0, top=3.7, width=44.0, height=22.4, water=60.0, water_x=8.0,
    sun=("#ffe6b8", 4.3), sky=("#a9c4f0", 0.60), lamps=1, pen=1,
    air=(("#fff2d0", "#120a00", 1.06), ("#fbffef", "#000c0a", 1.06), ("#e2d9ff", "#0d0820", 0.86), ("#ffeef6", "#0e0610", 1.0), ("#fbe6ff", "#0c0414", 0.98),
         ("#ffe4c8", "#160a02", 0.84), ("#d4deff", "#060a1c", 0.95), ("#cfd4f4", "#080a20", 0.95), ("#fffbe4", "#060800", 1.02)),
    sunlit=(0.42, 0.27, 0.06), shaded=(0.02, 0.00, 0.06), haze=("#cfe2f2", 0.36, 0.20),
    waves=("#ffffff", "#1f6f9c"), sea=None, wash="#fff0d2", edge="#3f8fbd",
)

# The moon stands where the sun did. Lamps, windows and the wax volcano are all
# that is warm.
NIGHT = Look(
    left=42.8, top=6.7, width=105.6, height=26.4, water=130.0, water_x=0.0,
    sun=("#a9bcff", 1.25), sky=("#3347a0", 0.42), lamps=5, pen=1.5,
    air=(("#f4f0ff", "#02030c", 1.0),) * 9,
    sunlit=(0.10, 0.14, 0.26), shaded=(0.0, 0.0, 0.03), haze=("#26336e", 0.30, 0.15),
    waves=("#8ea6e6", "#0c1540"), sea=("#1c2450", 0.5), wash="#e2e6ff", edge=None,
)

LOOKS = {"day": DAY, "night": NIGHT}


def asked():
    """The look named on the command line, the day if none is."""
    return next((LOOKS[a] for a in sys.argv[1:] if a in LOOKS), DAY)
