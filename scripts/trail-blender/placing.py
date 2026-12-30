"""Stands the layout's props in a land, each on its own spot."""
from kinds import LITTLE, THING
from kit import stand


def place(terrain, placements, kinds, *, turns=None, shapes=None, little=(), skip=(), foot=None):
    """`kinds` builds each kind at size 1 from a seed. `turns` says how far a
    kind may turn as it stands (radians each way), `shapes` how many shapes of
    it there are, so no two neighbors match, `little` which kinds the pen
    leaves alone, `skip` which ones the land makes itself. `foot` finds the
    point a prop stands on, when that isn't the bare ground."""
    made, count = {}, {}
    find = foot or (lambda p: terrain.foot(p["x"], p["y"]))
    for p in placements:
        kind = p["kind"]
        if kind in skip:
            continue
        if kind not in kinds:
            raise SystemExit(f"placing.py: no model for a {kind} ({p['scene']})")
        i = count[kind] = count.get(kind, -1) + 1
        shape = i % (shapes or {}).get(kind, 1)
        if (kind, shape) not in made:
            made[kind, shape] = kinds[kind](shape + 1)
        turn = (turns or {}).get(kind, 0) * (((p["seed"] * 0.618) % 1) * 2 - 1)
        stand(made[kind, shape], find(p), p["k"], turn, LITTLE if kind in little else THING, mirror=p["flip"])
