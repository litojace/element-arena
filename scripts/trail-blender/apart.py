"""Moves a land's trees out from behind its other things.

The layout sets each scene for itself, so now and then a tree stands right
behind a lantern line or a bridge and grows out of it in the picture."""


def stand_apart(placements, moves):
    """The placements, some moved along the lawn: `moves` tells by (scene,
    kind, row) how far, in painting units."""
    key = lambda p: (p["scene"], p["kind"], round(p["y"]))
    if missing := moves.keys() - {key(p) for p in placements}:
        raise SystemExit(f"apart.py: the layout has no longer {sorted(missing)}; look at that land's trees again")
    return [{**p, "x": p["x"] + moves.get(key(p), 0)} for p in placements]
