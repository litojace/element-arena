"""A den's pictures: what each shows, how sharp it is kept and how small it is
saved. The game loads them as painted/<den>/den-<den>-<name>.webp."""
import importlib
from dataclasses import dataclass, field

from room import Window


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
    clouds: bool = field(default=False)  # a cloud alone, painted as the maps' are


def wanted(den, only=""):
    """The den's pictures, or those named `a,b`."""
    pictures = importlib.import_module(den + ".pictures").PICTURES
    names = [n for n in only.split(",") if n]
    unknown = set(names) - {p.name for p in pictures}
    if unknown:
        raise SystemExit(f"{den} has no picture {', '.join(sorted(unknown))}: it has {', '.join(p.name for p in pictures)}")
    return [p for p in pictures if not names or p.name in names]
