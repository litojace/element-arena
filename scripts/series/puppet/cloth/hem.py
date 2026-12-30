"""How late a hem follows: where it is, against one that would be stiff."""

import numpy as np
from wear import Wearing, Worn

#: The parts of a hem, by the way they lie from its middle on the figure.
WHERE = {"front": (0, -1), "back": (0, 1), "its right": (1, 0), "its left": (-1, 0)}
#: How near that way, as a cosine.
NEAR = 0.8


def stiff(it: Wearing, played: dict[int, Worn], frame: int) -> np.ndarray:
    """The hem as it would be, had it kept its shape of the first frame."""
    points = it.garment.points[it.garment.edges["hem"]]
    moved = it.hung(points, it.starts + frame) - it.hung(points, it.starts)
    return played[0].coat[it.garment.edges["hem"]] + moved


def lags(it: Wearing, played: dict[int, Worn]) -> list[dict]:
    """For every frame and each part of the hem: how far it is above the stiff
    one, and how far behind it (below 0: under, before it), in rig units."""
    cut = it.garment.points[it.garment.edges["hem"]][:, :2]
    ways = cut - cut.mean(0)
    ways /= np.linalg.norm(ways, axis=1, keepdims=True)
    out = []
    for frame, worn in sorted(played.items()):
        off = (worn.coat[it.garment.edges["hem"]] - stiff(it, played, frame)) / worn.figure.unit
        back = np.array(worn.figure.turned)[:, 1]
        row = {"frame": frame}
        for name, way in WHERE.items():
            part = off[ways @ np.array(way) > NEAR].mean(0)
            row[name] = {"above": round(float(part[2]), 1), "behind": round(float(part @ back), 1)}
        out.append(row)
    return out
