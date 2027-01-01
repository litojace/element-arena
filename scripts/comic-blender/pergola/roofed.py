"""The pergola without its hammocks, by day or from farther along."""
from . import stones, timbers, vines
from .views import BENCH, END, OPEN, POSTS, spans, standing

LATTICES = ((-200, OPEN[0]), (OPEN[1], END))


def stand(along):
    walls = spans(LATTICES, along)
    if along:  # its mirror goes on from its end: one lattice, not two
        walls = merged(walls)
    stones.lay()
    timbers.frame(standing(POSTS, along))
    timbers.lattice(walls)
    for unit in standing((BENCH,), along)[:1]:
        timbers.bench(unit)
        stones.dark_under(unit)
    vines.roof()
    vines.trailing()
    vines.climbing(walls)


def merged(walls):
    out = [walls[0]]
    for a, b in walls[1:]:
        if a <= out[-1][1] + 1:
            out[-1] = (out[-1][0], max(b, out[-1][1]))
        else:
            out.append((a, b))
    return out
