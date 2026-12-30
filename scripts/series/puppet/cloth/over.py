"""Which piece of a garment lies over what, in one picture."""

import film_view
import numpy as np

#: What is less than this share of the picture is a line's width, not a cover.
LEAST = 0.0004


def what_lies_over(parts, first: int, camera, size, scratch, whole: np.ndarray) -> dict:
    """For each piece of the garment (numbered from `first`), the parts right
    under it, and how much of the piece lies on each (from 0.05 up)."""
    out = {}
    for number, part in enumerate(parts[first - 1 :], start=first):
        own = whole == number
        if own.sum() < LEAST * own.size:
            continue
        film_view.leave_out({part.name})
        behind = film_view.which_parts(camera, size, scratch)
        film_view.leave_out({part.name}, False)
        under, times = np.unique(behind[own], return_counts=True)
        shares = {
            parts[n - 1].name if n else "nothing": round(float(count / own.sum()), 2)
            for n, count in zip(under, times, strict=True)
        }
        out[part.name] = {k: v for k, v in shares.items() if v >= 0.05}
    return out
