"""A garment as it is cut: nets of points round a body at rest, in rig units
from the neck (a figure's `at`), before it falls.

Its measures are in garments.json. A body piece is closed in front; a collar
grows out of its neckline; and a slit in the back, from the hem up, lets the
tail out. Each sleeve is a net of its own that goes with its arm and begins
inside the body piece: sewn to it, it would be caught between the arm and the
belly it lies against, or left behind by a paw that is raised.
"""

import json
from dataclasses import dataclass, field
from pathlib import Path

import numpy as np

GARMENTS = json.loads((Path(__file__).parent / "garments.json").read_text())
GARMENTS.pop("//")
SIDES = {"L": -1, "R": 1}


@dataclass
class Garment:
    points: np.ndarray
    faces: list = field(repr=False)
    #: Which piece each face belongs to: a number in `pieces`.
    piece_of: list = field(repr=False)
    pieces: list
    #: How firmly each point goes with what it is on, 0 to 1: the neck; or, of a
    #: sleeve, the arm.
    held: np.ndarray = field(repr=False)
    #: Points by where they are: `hem`, `cuff`, `collar`, each in order.
    edges: dict = field(repr=False)
    #: Of a sleeve, each point by its arm: how far along it from the shoulder, and
    #: how far off its bone, toward the back and upward.
    by_arm: np.ndarray | None = field(default=None, repr=False)
    sleeves: dict = field(default_factory=dict, repr=False)


class Cutter:
    """Collects the points and faces of the pieces."""

    def __init__(self, cut: dict):
        self.cut = cut
        self.points: list = []
        self.faces: list = []
        self.piece_of: list = []
        self.pieces: list = []
        self.edges: dict = {}

    def add(self, points) -> list:
        first = len(self.points)
        self.points.extend(np.asarray(points, dtype=float))
        return list(range(first, len(self.points)))

    def face(self, piece: str, corners):
        if piece not in self.pieces:
            self.pieces.append(piece)
        self.faces.append(tuple(corners))
        self.piece_of.append(self.pieces.index(piece))


def _rings(line, step: float) -> np.ndarray:
    """Measures down a piece (each row: how far, then what is there), eased and
    cut into rows about `step` apart."""
    line = np.array(line, dtype=float)
    along = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(line[:, :2], axis=0), axis=1))])
    at = np.linspace(0, along[-1], round(along[-1] / step) + 1)
    return np.array([np.interp(at, along, column) for column in line.T]).T


def _body(it: Cutter) -> tuple[np.ndarray, list]:
    """Columns go round from the front's middle over its own left (x below 0);
    returns the net's numbers (rows, columns) and the rows' measures."""
    cut, around = it.cut, it.cut["around"]
    rows = _rings(cut["body"], cut["step"])
    turn = np.linspace(0, 2 * np.pi, around, endpoint=False)
    net = []
    for down, wide, deep, back in rows:
        ring = np.stack([-wide * np.sin(turn), back - deep * np.cos(turn), 0 * turn + down], axis=1)
        net.append(it.add(ring))
    return np.array(net), rows


def _sleeve(whole: dict, side: str) -> Garment:
    """A wide tube round the arm: held at its root, and toward the cuff less."""
    it, cut = Cutter(whole), whole["sleeve"]
    rows, around = _rings(cut["line"], whole["step"]), cut["around"]
    turn = np.linspace(0, 2 * np.pi, around, endpoint=False)
    cuff = len(rows) - round(cut["cuff"] / whole["step"])
    before = None
    for k, (along, wide) in enumerate(rows):
        ring = it.add(np.stack([along + 0 * turn, wide * np.cos(turn), wide * np.sin(turn)], 1))
        for i in range(around) if before else ():
            j = (i + 1) % around
            piece = f"cuff{side}" if k >= cuff else f"sleeve{side}"
            it.face(piece, (before[i], before[j], ring[j], ring[i]))
        before = ring
    root, end = cut["held"]
    held = np.repeat(np.linspace(root, end, len(rows)), around)
    held[:around] = 1
    points = np.array(it.points)
    return Garment(points, it.faces, it.piece_of, it.pieces, held, {"cuff": before}, points)


def _collar(it: Cutter, neckline: list):
    """It lies turned down over the shoulders, open in front."""
    cut = it.cut["collar"]
    rows = _rings(cut["line"], it.cut["step"])
    around, gap = len(neckline), cut["open"]
    columns = list(range(gap, around - gap + 1))
    turn = np.array(columns) * 2 * np.pi / around
    before = [neckline[k % around] for k in columns]
    for down, wide in rows[1:]:
        deep = wide * cut["deep"]
        ring = np.stack(
            [-wide * np.sin(turn), cut["back"] - deep * np.cos(turn), 0 * turn + down], axis=1
        )
        now = it.add(ring)
        for i in range(len(columns) - 1):
            it.face("collar", (before[i + 1], before[i], now[i], now[i + 1]))
        before = now
    it.edges["collar"] = before


def _slit_open(it: Cutter, net, rows, column: int, top: float):
    """From the hem up to `top` the net is two edges there; returns the second
    one's numbers by row."""
    first = int(np.argmin(abs(rows[:, 0] - top))) + 1
    second = {}
    for k in range(first, len(rows)):
        second[k] = it.add([it.points[net[k, column]]])[0]
    return second


def hooked(garment: Garment, hook: dict) -> np.ndarray:
    """Lets something hold the garment by a spot of its back, `at` so far across
    and up, `wide` round; returns how far each point is pulled from the body."""
    at, points = np.array(hook["at"]), garment.points
    near = np.linalg.norm(points[:, [0, 2]] - at, axis=1) < hook["wide"]
    near &= points[:, 1] > 0
    if not near.any():
        raise ValueError(f"hook: no cloth of the back within {hook['wide']} of {hook['at']}")
    garment.held[near] = 1
    return near[:, None] * np.array(hook["pulls"], dtype=float)


def cut_out(name: str, tail_turn: float | None = None) -> Garment:
    """`tail_turn`: how many degrees from the back's middle toward x over 0 the
    tail comes out, and so where the slit is; None for one without a tail."""
    if name not in GARMENTS:
        raise ValueError(f"wears: no garment {name!r}; there are {', '.join(GARMENTS)}")
    it = Cutter(GARMENTS[name])
    cut, around = it.cut, it.cut["around"]
    net, rows = _body(it)
    ring = np.concatenate([net, net[:, :1]], axis=1)
    slit, column = {}, None
    if "slit" in cut and tail_turn is not None:
        column = round(around * (0.5 + tail_turn / 360)) % around
        slit = _slit_open(it, net, rows, column, cut["slit"]["top"])
    hem = len(rows) - 1 - max(1, round(cut["hem"] / cut["step"]))
    for r in range(len(rows) - 1):
        for c in range(around):
            corners = [ring[r, c], ring[r, c + 1], ring[r + 1, c + 1], ring[r + 1, c]]
            if c == column:
                corners = [corners[0] if r not in slit else slit[r], *corners[1:]]
                corners[3] = slit.get(r + 1, corners[3])
            it.face("hem" if r >= hem else "body", corners[::-1])
    if "collar" in cut:
        _collar(it, list(net[0]))
    it.edges["hem"] = list(net[-1])
    if slit:
        # (Round from one side of the slit to the other.)
        it.edges["hem"] = [slit[len(rows) - 1], *np.roll(net[-1], -column - 1).tolist()]
    held = np.zeros(len(it.points))
    held[net[0]] = 1
    garment = Garment(np.array(it.points), it.faces, it.piece_of, it.pieces, held, it.edges)
    if "sleeve" in cut:
        garment.sleeves = {side: _sleeve(cut, side) for side in SIDES}
    return garment
