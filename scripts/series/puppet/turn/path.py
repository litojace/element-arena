"""The outline of a drawing's path (`M`, `L`, `H`, `V`, `Q`, `C`, `Z`, all with
places of the drawing), as points."""

import re

import numpy as np

STEPS = 24
TAKES = {"M": 2, "L": 2, "H": 1, "V": 1, "Q": 4, "C": 6, "Z": 0}


def points_of(path: str) -> np.ndarray:
    """Along it, x and y; a closed one does not have its first point twice."""
    line: list[np.ndarray] = []
    for letter, numbers in re.findall(r"([A-Za-z])([^A-Za-z]*)", path):
        if letter not in TAKES:
            raise ValueError(f"path: {letter!r} is none of {', '.join(TAKES)} in {path!r}")
        values = [float(n) for n in re.findall(r"-?\d*\.?\d+", numbers)]
        takes = TAKES[letter]
        if (len(values) % takes if takes else len(values)) or (takes and not values):
            raise ValueError(f"path: {letter} with {len(values)} numbers in {path!r}")
        for i in range(0, len(values), takes or 1):
            line += _piece(letter, values[i : i + takes], line[-1] if line else None)
    if len(line) > 1 and np.allclose(line[0], line[-1]):
        line.pop()
    return np.array(line)


def _piece(letter, v, last) -> list[np.ndarray]:
    if letter == "H":
        return [np.array([v[0], last[1]])]
    if letter == "V":
        return [np.array([last[0], v[0]])]
    if letter in "ML":
        return [np.array(v)]
    k = np.linspace(0, 1, STEPS + 1)[1:, None]
    if letter == "Q":
        a, b = np.array(v[:2]), np.array(v[2:])
        return list((1 - k) ** 2 * last + 2 * k * (1 - k) * a + k**2 * b)
    a, b, c = (np.array(v[i : i + 2]) for i in (0, 2, 4))
    return list((1 - k) ** 3 * last + 3 * k * (1 - k) ** 2 * a + 3 * k**2 * (1 - k) * b + k**3 * c)
