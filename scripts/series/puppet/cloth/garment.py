"""A garment as it is cut: one net of points round a body at rest, in rig units
from the neck (a figure's `at`), before it falls.

Its measures are in garments.json. A body piece is closed in front and has two
armholes; a sleeve grows out of each; a collar out of the neckline; and a slit
in the back, from the hem up, lets the tail out.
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
    #: The points that stay on the neck.
    pinned: list = field(repr=False)
    #: Points by where they are: `hem`, `cuffL`, `cuffR`, `collar`, each in order.
    edges: dict = field(repr=False)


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


def _hole(it: Cutter, rows, side: str) -> tuple[range, range]:
    """Which rows and columns of faces an armhole leaves out."""
    top, foot, half = it.cut["armhole"]
    downs = rows[:, 0]
    high, low = (int(np.argmin(abs(downs - at))) for at in (top, foot))
    middle = it.cut["around"] * (0.25 if side == "L" else 0.75)
    wide = round(it.cut["around"] * half / 360)
    return range(high, low), range(round(middle) - wide, round(middle) + wide)


def _rim(net, rows: range, columns: range) -> list:
    """The points round a hole, one way round."""
    top, foot, left, right = rows.start, rows.stop, columns.start, columns.stop
    return (
        [net[top, k] for k in range(left, right)]
        + [net[k, right] for k in range(top, foot)]
        + [net[foot, k] for k in range(right, left, -1)]
        + [net[k, left] for k in range(foot, top, -1)]
    )


def _sleeve(it: Cutter, rim: list, side: str):
    """A wide tube along the arm at rest, sewn to the armhole."""
    cut = it.cut["sleeve"]
    out = SIDES[side]
    root, way = np.array(cut["root"], float), np.array(cut["way"], float)
    root[0], way[0] = root[0] * out, way[0] * out
    way /= np.linalg.norm(way)
    edge = np.array([it.points[k] for k in rim])
    # (The rim's own turn about the arm, so that no thread runs askew.)
    across = np.array([0.0, 1.0, 0.0])
    up = np.cross(way, across)
    flat = edge - edge.mean(0)
    turn = np.unwrap(np.arctan2(flat @ up, flat @ across))
    even = turn[0] + np.sign(turn[-1] - turn[0]) * np.linspace(0, 2 * np.pi, len(rim), endpoint=False)
    even += (turn - even).mean()
    rows = _rings(cut["line"], it.cut["step"])
    before, cuff = rim, len(rows) - round(cut["cuff"] / it.cut["step"])
    for k, (far, wide) in enumerate(rows):
        share = min(1, (k + 1) / 4)
        round_it = root + way * far + wide * (np.outer(np.cos(even), across) + np.outer(np.sin(even), up))
        out_of = edge + way * (k + 1) * it.cut["step"]
        ring = it.add(out_of * (1 - share) + round_it * share)
        piece = f"cuff{side}" if k >= cuff else f"sleeve{side}"
        for i, j in zip(range(len(ring)), [*range(1, len(ring)), 0]):
            it.face(piece, (before[i], before[j], ring[j], ring[i]))
        before = ring
    it.edges[f"cuff{side}"] = before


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


def _without_loose(it: Cutter, pinned: list) -> Garment:
    """Points no face has (inside the armholes) would fall on their own."""
    used = sorted({int(k) for face in it.faces for k in face})
    now = {k: i for i, k in enumerate(used)}
    renamed = lambda points: [now[int(k)] for k in points]
    return Garment(
        points=np.array(it.points)[used],
        faces=[tuple(renamed(face)) for face in it.faces],
        piece_of=it.piece_of,
        pieces=it.pieces,
        pinned=renamed(pinned),
        edges={name: renamed(points) for name, points in it.edges.items()},
    )


def cut_out(name: str, tail_turn: float = 0) -> Garment:
    """`tail_turn`: how many degrees from the back's middle toward x over 0 the
    tail comes out, and so where the slit is."""
    if name not in GARMENTS:
        raise ValueError(f"wears: no garment {name!r}; there are {', '.join(GARMENTS)}")
    it = Cutter(GARMENTS[name])
    cut, around = it.cut, it.cut["around"]
    net, rows = _body(it)
    ring = np.concatenate([net, net[:, :1]], axis=1)
    holes = {side: _hole(it, rows, side) for side in SIDES} if "sleeve" in cut else {}
    slit, column = {}, None
    if "slit" in cut:
        column = round(around * (0.5 + tail_turn / 360)) % around
        slit = _slit_open(it, net, rows, column, cut["slit"]["top"])
    left_out = {(r, c) for rows_, cols in holes.values() for r in rows_ for c in cols}
    hem = len(rows) - 1 - max(1, round(cut["hem"] / cut["step"]))
    for r in range(len(rows) - 1):
        for c in range(around):
            if (r, c) in left_out:
                continue
            corners = [ring[r, c], ring[r, c + 1], ring[r + 1, c + 1], ring[r + 1, c]]
            if c == column:
                corners = [corners[0] if r not in slit else slit[r], *corners[1:]]
                corners[3] = slit.get(r + 1, corners[3])
            it.face("hem" if r >= hem else "body", corners[::-1])
    for side, (rows_, cols) in holes.items():
        _sleeve(it, _rim(ring, rows_, cols), side)
    if "collar" in cut:
        _collar(it, list(net[0]))
    it.edges["hem"] = list(net[-1])
    return _without_loose(it, list(net[0]))
