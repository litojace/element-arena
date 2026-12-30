"""An act that repeats itself: one step, told once, then the same step on the
other side, further on.

`steps` in an act says how many `times`, how far each brings the figure
(`ahead`, rig units) and how many frames it takes (`lasts`). The act's own keys
are the first step; the last picture is the start of one more.
"""

import copy

#: What a pose has once on each side, and what turns the other way in a mirror.
SIDED, TURNS_OVER = ("paws", "feet", "ears"), ("lean", "turn")
OTHER = {"L": "R", "R": "L"}
#: A spot in the room: along, behind, up.
IN_THE_ROOM = ("sole", "knee")


def _mirrored(pose: dict) -> dict:
    """The same pose with its two sides changed over, about the line it goes on."""
    out, line = copy.deepcopy(pose), pose["hips"][1]
    for name in SIDED:
        if name in out:
            out[name] = {OTHER[side]: it for side, it in out[name].items()}
            for it in out[name].values():
                for spot in IN_THE_ROOM:
                    if spot in it:
                        it[spot][1] = 2 * line - it[spot][1]
    for name in ("roots", "squash"):
        if name in out:
            out[name] = {
                (k[:-1] + OTHER[k[-1]] if k[-1] in OTHER else k): it for k, it in out[name].items()
            }
    for part in ("body", "head"):
        for turn in TURNS_OVER:
            if turn in out.get(part, {}):
                out[part][turn] *= -1
    return out


def _further(pose: dict, by: float) -> dict:
    out = copy.deepcopy(pose)
    out["hips"][0] += by
    for name in ("paws", "feet"):
        for it in out[name].values():
            for spot in IN_THE_ROOM:
                if spot in it:
                    it[spot][0] += by
    return out


def stepped(act: dict) -> dict:
    """The act with every one of its steps written out as keys."""
    if "steps" not in act:
        return act
    steps, keys = act["steps"], []
    for n in range(steps["times"] + 1):
        for key in act["keys"] if n < steps["times"] else act["keys"][:1]:
            pose = _mirrored(key["figure"]) if n % 2 else key["figure"]
            keys.append(
                key
                | {
                    "at": key["at"] + n * steps["lasts"],
                    "figure": _further(pose, n * steps["ahead"]),
                }
            )
    return {k: v for k, v in act.items() if k != "steps"} | {"keys": keys}
