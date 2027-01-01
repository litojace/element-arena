"""The court's cover: two block towers, each an L of two footprints, two toy
trains, and the toy box that rises and sinks (the last piece, `comes`)."""
from . import blocks, box, train


def cover(layout):
    out, towers, trains = [], {True: 0, False: 0}, 0
    for i, o in enumerate(layout["cover"]):
        foot, name = (o["x"], o["y"], o["w"], o["h"]), f"cover-{i}"
        if i == layout.get("comes"):
            out.append(box.chest(name, foot))
        elif o["w"] > 200:
            out.append(train.train(name, foot, trains))
            trains += 1
        else:
            long = o["w"] > o["h"]
            out.append(blocks.tower(name, foot, (blocks.LONG if long else blocks.SHORT)[towers[long]]))
            towers[long] += 1
    return out
