"""A den's pictures: what each shows, how sharp it is kept and how small it is
saved. The game loads them as painted/<den>/den-<den>-<name>.webp."""
import importlib
import json
import os
from dataclasses import dataclass, field

from room import Window

PLACES = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../apps/client/src/lobby-dens/modeled")


def places(den):
    """Where a den's pictures lie, and what else its drawing and its model
    share: lobby-dens/modeled/<den>.json, which the Lobby reads too."""
    with open(os.path.join(PLACES, den + ".json")) as f:
        return json.load(f)


def window(place):
    return Window(place["x"], place["x"] + place["w"], place["y"], place["y"] + place["h"])


@dataclass(frozen=True)
class Shade:
    """The soft shadow a moving piece lays on the wall behind it. It moves
    with the piece, so it is in the piece's own picture. In drawing units:
    how far right and down, how soft; `strong` 0 to 1; `clear` a window it
    does not fall on (the glass)."""
    right: float
    down: float
    soft: float
    strong: float
    clear: Window | None = None


@dataclass(frozen=True)
class Picture:
    name: str
    window: Window       # drawing units
    scale: float         # pixels kept to a drawing unit
    shows: tuple         # which groups of the scene the camera sees
    whole: bool = False  # filled to its edges, the sky behind it
    quality: int = 82
    shade: Shade | None = None
    clouds: bool = field(default=False)  # a cloud alone (fair_weather.py)
    reaches: tuple = ()  # the sides it goes on past: a door's hinges, a stem in its soil (whole.py)


def wanted(den, only=""):
    """The den's pictures, or those named `a,b`."""
    pictures = importlib.import_module(den + ".pictures").PICTURES
    names = [n for n in only.split(",") if n]
    unknown = set(names) - {p.name for p in pictures}
    if unknown:
        raise SystemExit(f"{den} has no picture {', '.join(sorted(unknown))}: it has {', '.join(p.name for p in pictures)}")
    return [p for p in pictures if not names or p.name in names]
