"""Flat shapes cut out of gold, enamel or stone: stars, crescents, suns; standing
on their edge to face us, or let into something level."""
import math

import courtkit  # noqa: F401
from built import at


def star_line(x, up, r, points=5, inner=0.42, turn=0.0):
    """A star's outline, counterclockwise from its right side."""
    line = []
    for k in range(points * 2):
        far, t = r * (1 if k % 2 == 0 else inner), math.pi / 2 + turn + math.pi * k / points
        line.append((x + far * math.cos(t), up + far * math.sin(t)))
    return line


def crescent_line(x, up, r, bite=0.80, off=0.33, parts=24):
    """A crescent's outline, its horns up and to the right."""
    tip = math.acos((1 + off * off - bite * bite) / (2 * off))      # where the two circles meet
    inner = math.acos((bite * bite + off * off - 1) / (2 * bite * off))
    lean = math.radians(25)
    out = [(math.cos(lean + t), math.sin(lean + t)) for t in (tip + (math.tau - 2 * tip) * n / parts for n in range(parts + 1))]
    back = [(off * math.cos(lean) + bite * math.cos(lean + t), off * math.sin(lean) + bite * math.sin(lean + t)) for t in (math.pi + inner - 2 * inner * n / parts for n in range(1, parts))]
    return [(x + r * a, up + r * b) for a, b in out + back]


def standing(s, line, front, back):
    """A flat thing that stands facing us: its outline (x, up)."""
    return s.solid(*([(a, d, u) for a, u in line] for d in (front, back)))


def lying(s, x, y, up, r, points=4, inner=0.30, thick=0.8, turn=0.0):
    """A star let into something level: middle, half its width (px of ground)."""
    line = star_line(0, 0, r, points, inner, turn)
    top = [at(x + a, y - b * 0.65, up + thick) for a, b in line]
    return s.add([*top, at(x, y, up + thick)], [(k, (k + 1) % len(top), len(top)) for k in range(len(top))])


def sun_line(x, up, r, rays=12, inner=0.62):
    """A sun's outline: short broad rays round its face."""
    return star_line(x, up, r, rays, inner)


def standing_round(s, x, up, r, front, back, parts=36):
    """A flat disc that faces us."""
    return standing(s, [(x + r * math.cos(math.tau * n / parts), up + r * math.sin(math.tau * n / parts)) for n in range(parts)], front, back)
