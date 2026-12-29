"""What an avatar of paint.py is made from: a champion's body and one picture's recipe."""
from dataclasses import dataclass
from typing import Callable

import numpy as np

from brush import Color

Layer = tuple[str, np.ndarray, np.ndarray]  # the rig part, its color, its alpha


@dataclass(frozen=True)
class Body:
    """What painting one champion needs to know of it."""

    ink: Color  # its outline's color
    flesh: Color | None  # what is behind its see-through parts; None: it has none
    shade: Color  # what a turned-away side is multiplied by
    glint: Color | None = None  # a thin light on a dark body's lit edge, top left


@dataclass(frozen=True)
class Lamp:
    """A flame or a lantern that lights what is near it, in picture pixels."""

    x: float
    y: float
    reach: float
    color: Color
    gain: float = 1


@dataclass(frozen=True)
class Avatar:
    champion: str
    scene: Callable[[], np.ndarray]  # what is behind it
    scale: float  # picture pixels per cutout pixel
    middle: float  # the cutout's x that goes to the picture's middle
    top: float  # where the cutout's top edge goes
    tilt: float = 0  # degrees, to the viewer's left
    rim: Color = (1, 1, 1)  # the light behind it, on its right edge
    outline: int = 0  # extra outline: the anime sets' bold line
    face: Callable[[list[Layer], Body], list[Layer]] | None = None
    front: Callable[[np.ndarray], np.ndarray] | None = None  # what is before it
    parts: str = ""  # its folder of cutouts, if not the avatar's number
    behind: "Avatar | None" = None  # one more in the picture, behind it
    coat: Callable[[str, np.ndarray, np.ndarray, Color], np.ndarray] | None = None  # what it is made of (coat.py)
    bare: tuple[str, ...] = ()  # parts that coat isn't on
    modeled: tuple[str, ...] = ()  # parts painted flat elsewhere (paint.py, FLAT) that are solid here
    painted_line: float = 0  # how far its thin ink takes the color beside it, 0 to 1
    lamp: Lamp | None = None
