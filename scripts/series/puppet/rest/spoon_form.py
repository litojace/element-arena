"""Makes the table of the spoon's form from a few measures (spoon.json):

    <venv>/bin/python scripts/series/puppet/rest/spoon_form.py

`props/spoon-form.json` has a row for each slice across it, from its handle's end
to its bowl's tip: `at` along it; half as wide as it is there; how far it goes
down `under` its middle line and up `over` it; and of its hollow, half as wide and
how deep under its lip. The film draws the spoon from it, Blender builds it.
"""

import json
from pathlib import Path

import numpy as np

SPOON = json.loads((Path(__file__).parent / "spoon.json").read_text())
FORM = Path(__file__).parents[2] / "props" / "spoon-form.json"


def smooth(keys, at: np.ndarray) -> np.ndarray:
    """Through all the keys, with no corner and no swing past any of them."""
    x, y = np.array(keys, float).T
    steps, slopes = np.diff(x), np.diff(y) / np.diff(x)
    lean = np.zeros(len(x))
    for k in range(1, len(x) - 1):
        a, b = slopes[k - 1], slopes[k]
        if a * b > 0:
            one, other = 2 * steps[k] + steps[k - 1], steps[k] + 2 * steps[k - 1]
            lean[k] = (one + other) / (one / a + other / b)
    k = np.clip(np.searchsorted(x, at) - 1, 0, len(steps) - 1)
    t, h = (at - x[k]) / steps[k], steps[k]
    return (
        (2 * t**3 - 3 * t**2 + 1) * y[k]
        + (t**3 - 2 * t**2 + t) * h * lean[k]
        + (3 * t**2 - 2 * t**3) * y[k + 1]
        + (t**3 - t**2) * h * lean[k + 1]
    )


def measure(it: dict, at: np.ndarray) -> np.ndarray:
    """Between its two rounded ends through its keys, then round to nothing."""
    (first, last), (low, high) = it["round"], SPOON["ends"]
    inside = smooth(it["keys"], np.clip(at, first, last))
    past = np.where(at < first, (first - at) / (first - low), (at - last) / (high - last))
    return inside * np.sqrt(np.clip(1 - np.clip(past, 0, 1) ** 2, 0, 1))


def stations() -> np.ndarray:
    """Closer together where it, and its hollow, round off to their two ends."""
    ends = lambda it, n: it[0] + (it[1] - it[0]) * (1 - np.cos(np.linspace(0, np.pi, n))) / 2
    whole, cut = (ends(it["ends"], it["stations"]) for it in (SPOON, SPOON["hollow"]))
    level = np.linspace(*SPOON["ends"], SPOON["stations"])
    at = np.sort(np.concatenate([whole, cut, level]))
    # (No two so near that a slope between them means nothing.)
    kept = [at[0]]
    for one in at[1:]:
        if one - kept[-1] > 0.02:
            kept.append(one)
    return np.array([*kept[:-1], at[-1]])


def hollow(at: np.ndarray, wide: np.ndarray, over: np.ndarray, deep: float):
    """An oval its rim's breadth inside the bowl, deepest where that is."""
    it = SPOON["hollow"]
    (first, last), middle = it["ends"], it["deepest"]
    off = np.where(at < middle, (middle - at) / (middle - first), (at - middle) / (last - middle))
    share = np.sqrt(np.clip(1 - np.clip(off, 0, 1) ** 2.2, 0, 1))
    widest = np.interp(middle, at, wide) - it["rim"]
    half = np.minimum(widest * share, np.maximum(wide - it["rim"], 0))
    lip = over * np.sqrt(np.clip(1 - (half / np.maximum(wide, 1e-6)) ** 2, 0, 1))
    return half, lip, deep * share


def form(bowl_deep: float | None = None) -> dict[str, np.ndarray]:
    """With its bowl as deep as it is, or as asked."""
    at = stations()
    wide, under, over = (measure(SPOON[name], at) for name in ("wide", "under", "over"))
    deep = SPOON["hollow"]["deep"]
    if bowl_deep is not None:
        full = SPOON["under"]["keys"][-1][1]
        # (Only the bowl: the handle keeps its thickness.)
        share = np.clip((at - SPOON["neck"]) / (30 - SPOON["neck"]), 0, 1)
        under = under * (1 + (bowl_deep / full - 1) * share)
        deep += bowl_deep - full
    half, lip, deeper = hollow(at, wide, over, deep)
    rows = {"at": at, "wide": wide, "under": under, "over": over}
    return rows | {"hollow": half, "lip": lip, "deep": deeper}


def main():
    rows = form()
    table = {
        "about": "Made by puppet/rest/spoon_form.py from puppet/rest/spoon.json; don't edit it here.",
        **{name: np.round(row, 4).tolist() for name, row in rows.items()},
    }
    FORM.write_text(json.dumps(table) + "\n")
    print(f"{FORM}: {len(rows['at'])} slices")


if __name__ == "__main__":
    main()
