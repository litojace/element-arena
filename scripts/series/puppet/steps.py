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


def _moved(pose: dict, by: tuple[float, float]) -> dict:
    """The pose so far along and behind."""
    out = copy.deepcopy(pose)
    in_the_room = [
        it[n] for f in ("paws", "feet") for it in out[f].values() for n in IN_THE_ROOM if n in it
    ]
    for spot in [out["hips"], *in_the_room]:
        spot[0] += by[0]
        spot[1] += by[1]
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
                    "figure": _moved(pose, (n * steps["ahead"], 0)),
                }
            )
    return {k: v for k, v in act.items() if k != "steps"} | {"keys": keys}


def in_the_middle(act: dict, place: str) -> dict:
    """The act in another place, under its eye in the first picture it `shows`."""
    act = stepped(act)
    first = next((key for key in act["keys"] if key["at"] == act["shows"][0]), None)
    if first is None:
        raise ValueError(f"{act['about']!r}: its first picture, {act['shows'][0]}, is not a key")
    along, behind, _ = first["figure"]["hips"]
    keys = [key | {"figure": _moved(key["figure"], (-along, -behind))} for key in act["keys"]]
    return act | {"place": place, "keys": keys}
