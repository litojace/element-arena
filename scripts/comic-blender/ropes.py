"""Rope wound round a post: round coils, one over the other."""
import math

import trailkit  # noqa: F401


def wound(s, x, y, heights, post, thick, many=28):
    """A coil at each height, in the material in use, bedded a little in the
    post (its radius `post`)."""
    r = post + thick * 0.55
    for z in heights:
        s.tube([(x + r * math.cos(a), y + r * math.sin(a), z) for a in (i * math.tau / many for i in range(many + 1))], thick, 8)
