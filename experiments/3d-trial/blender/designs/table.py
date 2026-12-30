"""The four Voltkits to choose from, as numbers. All stand on the same short, round
body: one unit is 100 px of the game's 200 px drawing, z is up, x to our right."""
from dataclasses import dataclass, field, replace

import numpy as np


@dataclass(frozen=True)
class Head:
    at: float = 0.895  # height of its middle
    wide: float = 0.5
    deep: float = 0.45
    up: float = 0.44
    down: float = 0.38
    power: float = 2.03
    cheek: tuple = (0.235, -0.18, 0.75, 0.19, 0.21, 0.15)  # where (x, y, z), how big
    muzzle: tuple = (0.72, 0.17, 0.1, 0.108)  # height, half its width, depth and height
    blunt: float = 2.0  # the muzzle's own roundness: 2 an egg, more a soft button
    nose: float = 0.795
    nose_size: float = 1.0
    mouth: tuple = (0.0, 0.672, 0.1, 0.08)  # x, z, half its width and height
    dent: float = 0.026  # how deep the open mouth is let in
    calm: float = 0.0  # how far his face takes the light of a plain ball: 0 every small dent shades
    bridge: tuple = ()  # the middle of the face, leading between the eyes: (y, z), half its width, depth and height


@dataclass(frozen=True)
class Eye:
    x: float = 0.24
    z: float = 0.875
    wide: float = 0.145
    tall: float = 0.164
    bulge: float = 0.055
    sink: float = 0.026
    turn: float = 0.0  # degrees each eye looks outward, along the head's curve; 0: as the skin lies there
    y: float = 0.0  # with turn: how far forward its middle sits
    temple: tuple = ()  # the swell beyond its outer side, which closes the socket: where (x, y, z), how big


@dataclass(frozen=True)
class Ear:
    at: tuple = (0.45, 0.03, 1.27)
    size: tuple = (0.232, 0.1, 0.238)
    turn: float = 16
    dish: float = 0.77  # how much of its face is hollow
    light: float = 0.55  # how much light comes through its thin middle
    shallow: float = 1.32  # how far in front of the ear its hollow is cut from; more: a shallower bowl


@dataclass(frozen=True)
class Limbs:
    shoulder: tuple = (0.225, -0.02, 0.425)
    hang: float = 68  # degrees below level
    spread: float = 0.0  # with bones: degrees below level he is sculpted at, clear of his sides, for the clips to lower
    ahead: float = 0.16
    long: float = 0.205
    arm: float = 0.076
    mitt: float = 0.088
    foot: tuple = (0.13, 0.165, 0.09)
    apart: float = 0.152
    seam: float = 0.03  # how softly an arm runs into the body
    fingers: tuple = ()  # three and a thumb that can move (hand.py): (how thick, how far apart, how long)
    toes: tuple = ()  # three round ones on each foot: (how thick, how far apart, how far out)
    finer: float = 1.0  # how many times finer the mesh of his fingers and toes is


@dataclass(frozen=True)
class Tail:
    line: tuple = ((0.02, 0.15, 0.17), (0.16, 0.32, 0.13), (0.36, 0.4, 0.16), (0.52, 0.41, 0.28), (0.6, 0.39, 0.44), (0.605, 0.36, 0.6))
    fat: tuple = (0.1, 0.108, 0.113, 0.105, 0.09, 0.066)
    orb: float = 1.0


@dataclass(frozen=True)
class Goggles:
    x: float = 0.187
    z: float = 1.183
    size: float = 1.0
    pad: float = 0.0  # a leather cushion under the brass, as wide as this
    screws: bool = False
    strap: float = 0.047


@dataclass(frozen=True)
class Scarf:
    turns: tuple = ((0.462, 0.04, 0.056),)  # height, slant front to back, thickness
    point: float = 1.0  # the triangle on the chest
    streamers: tuple = ()  # (side, length, how far it blows out)
    bolt: float = 1.0


@dataclass(frozen=True)
class Fur:
    """Colours of the coat, how it is drawn, and the locks that stand off it."""

    light: str = "#fff0bb"
    gold: str = "#ffd05a"
    deep: str = "#eeb243"
    cream: str = "#fffaea"
    cream_low: str = "#f4d3a4"
    mark: str = "#9c6c2c"
    shade: str = "#c98242"
    strokes: float = 0.0
    edge: float = 0.008  # how softly one colour turns into the next
    velvet: float = 0.0  # length of real hair standing on the skin
    brush: float = 0.0  # and on the tail, if longer
    cheeks: float = 0.0  # size of the fluff on his cheeks
    tuft: float = 0.0  # and of the swirl on his crown
    socket: float = 0.4  # how much the skin darkens towards the eyes
    brows: tuple = ()  # one height for his right brow, one for his left
    gloss: float = 0.0


@dataclass(frozen=True)
class Design:
    name: str
    head: Head = field(default_factory=Head)
    eye: Eye = field(default_factory=Eye)
    ear: Ear = field(default_factory=Ear)
    belly: tuple = (0.292, 0.262, 0.24)
    limbs: Limbs = field(default_factory=Limbs)
    tail: Tail = field(default_factory=Tail)
    goggles: Goggles = field(default_factory=Goggles)
    scarf: Scarf = field(default_factory=Scarf)
    wings: str = "printed"  # printed | ribbed | cape
    wing_size: float = 0.66
    wing_sweep: float = 30  # degrees they reach back; more: more of them seen from the side
    cloth: str = "smooth"  # smooth | twill | knit
    fur: Fur = field(default_factory=Fur)
    bones: bool = False  # chosen: he moves
    head_faces: int = 7600  # quads asked for; a fighter's body stays near 37,000 triangles
    body_faces: int = 4200
    grain: float = 0.0095  # how finely his body is measured before it is meshed
    feel: float = 2e-3  # how wide a patch his skin's normals are taken over
    even: int = 0  # how many times each of them is then evened with its neighbours', so no dent makes a flat step of shade


MOCHI = Design(
    "mochi",
    head=Head(wide=0.54, deep=0.475, up=0.435, down=0.37, power=2.04, cheek=(0.24, -0.18, 0.74, 0.2, 0.22, 0.15), muzzle=(0.715, 0.16, 0.08, 0.1), mouth=(0.0, 0.68, 0.09, 0.073)),
    ear=Ear(at=(0.465, 0.03, 1.25), size=(0.235, 0.118, 0.235), dish=0.74, light=0.75),
    belly=(0.31, 0.275, 0.245),
    fur=Fur(light="#fff3c2", gold="#ffd35c", deep="#f7b545", gloss=0.3, edge=0.007),
)

ANIME = Design(
    "anime",
    head=Head(
        wide=0.49, deep=0.455, up=0.445, down=0.385, power=2.0, cheek=(0.23, -0.17, 0.755, 0.18, 0.21, 0.15),
        muzzle=(0.718, 0.16, 0.115, 0.107), blunt=2.2, nose=0.79, nose_size=0.72, mouth=(0.0, 0.687, 0.1, 0.09), dent=0.005,
        bridge=(-0.3, 0.86, 0.115, 0.2, 0.25),
        calm=0.6,
    ),
    eye=Eye(x=0.222, z=0.872, wide=0.17, tall=0.17, bulge=0.028, sink=0.0, turn=31, y=-0.38, temple=(0.297, -0.157, 0.85, 0.19, 0.17, 0.225)),
    ear=Ear(at=(0.42, 0.03, 1.285), size=(0.215, 0.1, 0.235), turn=20, dish=0.8, light=0.6, shallow=1.6),
    limbs=Limbs(shoulder=(0.228, -0.02, 0.4), hang=60, spread=30, ahead=0.18, seam=0.05, mitt=0.08, fingers=(0.031, 0.043, 0.066), foot=(0.118, 0.13, 0.085), toes=(0.041, 0.077, 0.052), finer=2.4),
    goggles=Goggles(size=0.86, z=1.2, x=0.165, pad=0.014, strap=0.036),
    scarf=Scarf(turns=((0.462, 0.05, 0.054),)),
    wings="ribbed",
    wing_size=0.9,
    wing_sweep=52,
    head_faces=4800,
    body_faces=5100,
    grain=0.0065,
    feel=9e-3,
    even=4,
    bones=True,
    cloth="twill",
    fur=Fur(light="#fff2b4", gold="#ffdc6e", deep="#fbbf5a", cream="#fffaec", cream_low="#f8dfb8", mark="#a8662e", shade="#c4703a", edge=0.005, socket=0.04, cheeks=1.1, tuft=0.95, brows=(1.072, 1.072)),
)

PLUSH = Design(
    "plush",
    head=Head(wide=0.505, deep=0.47, up=0.44, down=0.385, power=2.0, cheek=(0.24, -0.18, 0.75, 0.195, 0.22, 0.155), muzzle=(0.725, 0.185, 0.125, 0.12), nose=0.812, nose_size=1.12, mouth=(0.0, 0.69, 0.088, 0.07)),
    eye=Eye(x=0.228, z=0.89, wide=0.122, tall=0.134, bulge=0.075, sink=0.02),
    ear=Ear(at=(0.43, 0.03, 1.26), size=(0.222, 0.115, 0.222), dish=0.72, light=0.5),
    belly=(0.31, 0.28, 0.245),
    limbs=Limbs(arm=0.084, mitt=0.095, foot=(0.138, 0.17, 0.095)),
    goggles=Goggles(size=0.92, z=1.19, x=0.18, pad=0.024, screws=True, strap=0.044),
    scarf=Scarf(turns=((0.45, 0.04, 0.062), (0.49, -0.05, 0.05)), point=1.0),
    wings="ribbed",
    cloth="knit",
    fur=Fur(light="#ffeaa8", gold="#ffcb5a", deep="#eba543", cream="#fff3da", cream_low="#ecc797", mark="#8a5526", shade="#a8622a", strokes=1.0, edge=0.014, velvet=0.021),
)

PILOT = Design(
    "pilot",
    head=Head(wide=0.495, deep=0.45, up=0.435, down=0.375, power=2.03, muzzle=(0.725, 0.165, 0.11, 0.108), nose=0.802, nose_size=0.95, mouth=(0.022, 0.682, 0.115, 0.08)),
    eye=Eye(x=0.226, z=0.868, wide=0.138, tall=0.15),
    ear=Ear(at=(0.45, 0.04, 1.24), size=(0.222, 0.095, 0.228), turn=22),
    tail=Tail(
        line=((0.02, 0.15, 0.17), (0.19, 0.33, 0.15), (0.42, 0.42, 0.2), (0.62, 0.42, 0.38), (0.69, 0.4, 0.63), (0.6, 0.38, 0.86)),
        fat=(0.085, 0.1, 0.13, 0.15, 0.135, 0.075), orb=1.05,
    ),
    goggles=Goggles(size=1.22, z=1.25, x=0.218, pad=0.026, screws=True, strap=0.056),
    scarf=Scarf(turns=((0.445, 0.03, 0.072), (0.505, -0.06, 0.062)), streamers=((-1, 0.74, 1.0),), point=1.12, bolt=1.25),
    wings="cape",
    cloth="twill",
    fur=Fur(light="#ffedb0", gold="#ffcb52", deep="#eda53c", mark="#8f5a26", strokes=0.6, edge=0.009, socket=0.25, brush=0.075, tuft=1.25, brows=(1.03, 1.066)),
)

DESIGNS = {d.name: d for d in (MOCHI, ANIME, PLUSH, PILOT)}
