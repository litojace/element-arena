"""Crowns and bushes: soft lobes of leaves, lit from above."""
import math

import plazakit  # noqa: F401
import kit
from kit import TAU

from . import palette as P


def tones(kind):
    return [kit.painted("leaf" + c, c, rough=0.9, mottle=0.12, grain=18, bump=0.15, worn=0, vary=0) for c in P.LEAVES[kind]]


def leaf_on(s, at, out, long):
    """One broad leaf lying on its lobe like a shingle: it hangs from its
    stalk, its tip lifted a little off the leaves under it."""
    from mathutils import Vector
    r, out = s.rnd, Vector(out).normalized()
    down = Vector((r.uniform(-0.7, 0.7), r.uniform(-0.7, 0.7), -1.0))
    way = (down - out * down.dot(out)).normalized()
    way = (way + out * r.uniform(0.25, 0.6)).normalized()
    side = way.cross(out).normalized() * long * 0.40
    p, fold = Vector(at), out * long * 0.10
    s.add([p, p + way * long * 0.32 + side, p + way * long * 0.70 + side * 0.78, p + way * long, p + way * long * 0.70 - side * 0.78, p + way * long * 0.32 - side, p + way * long * 0.5 + fold],
          [(0, 1, 6), (1, 2, 6), (2, 3, 6), (3, 4, 6), (4, 5, 6), (5, 0, 6)], True)


def lobe(s, at, size, leaf, many, long):
    """A soft lobe: leaves over one another, dark under it and light on top."""
    r = s.rnd
    s.use(leaf[0]).ball(at, size * 0.86, (1, 1, 0.92), 2, 0.0)
    # Spaced evenly over it, then nudged: strewn by chance they leave it bare
    # in places.
    for i in range(many):
        a = i * 2.39996 + r.uniform(-0.25, 0.25)
        up = min(1, max(-0.8, -0.8 + 1.8 * (i + 0.5) / many + r.uniform(-0.08, 0.08)))
        flat = math.sqrt(1 - up * up)
        out = (flat * math.cos(a), flat * math.sin(a), up * 0.92)
        s.use(leaf[2 if up > r.uniform(0.20, 0.95) else 1 if up > r.uniform(-0.7, 0.1) else 0])
        leaf_on(s, [at[i] + out[i] * size * 0.93 for i in range(3)], out, r.uniform(*long))


def crown(s, half, middle, leaf, lobes, long, share=0.44, leaves=5600):
    """Lobes over an egg: `half` its half sizes, `middle` its height. The
    lobes reach the egg's skin, so its outline is the crown's."""
    r, out = s.rnd, []
    for i in range(lobes):
        up = 1 - 2 * (i + 0.5) / lobes
        a = i * 2.39996 + r.uniform(-0.25, 0.25)
        flat = math.sqrt(1 - up * up)
        size = share * half[0] * r.uniform(0.74, 1.05)
        at = [flat * math.cos(a) * (half[0] - size), flat * math.sin(a) * (half[1] - size * 0.8), middle + up * (half[2] - size * 0.92)]
        out.append((at, size))
        lobe(s, at, size, leaf, int(leaves * size * size), long)
    # One on the top, where the others would leave a dip.
    size = share * half[0] * 0.95
    at = [0, 0, middle + half[2] - size * 0.92]
    out.append((at, size))
    lobe(s, at, size, leaf, int(leaves * size * size), long)
    s.use(leaf[0]).ball((0, 0, middle), 1, [h * 0.66 for h in half], 2, 0.1)
    return out


def on_top(s, lobes, many, apart, low=-0.2):
    """Spots on the crown's skin that we can see, not too near each other."""
    r, spots = s.rnd, []
    for _ in range(4000):
        if len(spots) == many:
            break
        at, size = lobes[r.randrange(len(lobes))]
        a, up = r.uniform(math.pi, TAU), r.uniform(low, 0.85)
        flat = math.sqrt(1 - up * up)
        out = (flat * math.cos(a), flat * math.sin(a), up)
        p = [at[i] + out[i] * size * 1.03 for i in range(3)]
        buried = any(math.dist(p, b) < q * 1.0 for b, q in lobes if b is not at)
        if not buried and all(math.dist(p, q) > apart for q, _ in spots):
            spots.append((p, out))
    return spots
