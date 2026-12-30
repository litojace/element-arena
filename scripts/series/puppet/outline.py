"""The line round what a picture shows, as few points as tell it."""

import numpy as np

#: The eight ways from a pixel to the next, clockwise.
AROUND = ((1, 0), (1, 1), (0, 1), (-1, 1), (-1, 0), (-1, -1), (0, -1), (1, -1))


def traced(there: np.ndarray) -> np.ndarray:
    """Round the outside of the piece that has the topmost pixel: x, y of each."""
    rows, columns = np.nonzero(there)
    if not len(rows):
        raise ValueError("outline: the picture shows nothing of it")
    whole = np.pad(there, 1)
    start = (int(columns[0]) + 1, int(rows[0]) + 1)
    at, came, line = start, 6, [start]
    while True:
        for k in range(1, 9):
            way = (came + k) % 8
            x, y = at[0] + AROUND[way][0], at[1] + AROUND[way][1]
            if whole[y, x]:
                break
        else:
            break
        at, came = (x, y), (way + 4) % 8
        if at == start:
            break
        line.append(at)
    return np.array(line) - 1


def simplified(line: np.ndarray, off: float) -> np.ndarray:
    """The points without which it would be more than `off` from the line."""
    keep = np.zeros(len(line), bool)
    far = int(np.hypot(*(line - line[0]).T).argmax())
    keep[[0, far, -1]] = True
    todo = [(0, far), (far, len(line) - 1)]
    while todo:
        a, b = todo.pop()
        if b - a < 2:
            continue
        way = (line[b] - line[a]).astype(float)
        off_it = line[a + 1 : b] - line[a]
        long = np.hypot(*way)
        apart = (
            np.abs(off_it[:, 0] * way[1] - off_it[:, 1] * way[0]) / long
            if long
            else np.hypot(*off_it.T)
        )
        k = int(apart.argmax())
        if apart[k] > off:
            keep[a + 1 + k] = True
            todo += [(a, a + 1 + k), (a + 1 + k, b)]
    return line[keep]
