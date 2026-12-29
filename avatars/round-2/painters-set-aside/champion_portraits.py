"""
The avatars of the sets painted from a solid bust (portrait.py), so their heads
turn: a row each, its manner by its set. "Soft 3D" is light and fur with no
line, "Anime 2D" is a hard-edged cel.
"""
from dataclasses import dataclass
from pathlib import Path
from typing import Callable

import numpy as np
from PIL import Image

import champion_scenes as scenes
import pyranda_bust as pyranda
import tidefin_bust as tidefin
from brush import blur, lay, lighten
from bust_kit import cut_eyes
from portrait import Bust, cel, soft
from sculpt import View

Picture = np.ndarray


@dataclass(frozen=True)
class Portrait:
    scene: Callable[[], Picture]
    bust: Callable[[Path], Bust]  # from its folder of cutouts
    manner: Callable[[Bust, View], tuple[Picture, np.ndarray]]
    view: View
    halo: tuple[float, float, float] = (0, 0, 0)  # light round it, off the scene
    behind: Callable[[Picture, View, Path], Picture] | None = None  # laid on the scene first
    front: Callable[[Picture, View], Picture] | None = None


def pyranda_bust(parts: Path) -> Bust:
    eyes = cut_eyes(parts, *pyranda.EYES_CUT)
    return Bust(pyranda.bust(), pyranda.COLORS, pyranda.face(eyes), pyranda.INK, pyranda.hair_of, (pyranda.FLAME, (1, 0.62, 0.22), 190))


def tidefin_bust(parts: Path) -> Bust:
    eyes = tidefin.starred(cut_eyes(parts, *tidefin.EYES_CUT))
    return Bust(tidefin.bust(), tidefin.COLORS, tidefin.face(eyes), tidefin.INK)


def tidefin_gills(picture: Picture, view: View, parts: Path) -> Picture:
    art = np.asarray(Image.open(next(parts.glob("*-earFar.png"))).convert("RGBA")).astype(np.float32) / 255
    return tidefin.gills(art, picture, view)


PORTRAITS = {
    10: Portrait(scenes.lamplit_dusk, pyranda_bust, soft, View(1.57, 374, 428), halo=(0.18, 0.14, 0.14), front=pyranda.burning),
    29: Portrait(scenes.sunlit_water, tidefin_bust, cel, View(1.5, 392, 420), behind=tidefin_gills),
}


def portrayed(one: Portrait, parts: Path) -> Picture:
    """The whole picture, before it is cut round."""
    picture = one.scene()
    if one.behind:
        picture = one.behind(picture, one.view, parts)
    color, mask = one.manner(one.bust(parts), one.view)
    picture = lay(lighten(picture, one.halo, blur(mask, 30)), color, mask)
    return one.front(picture, one.view) if one.front else picture
