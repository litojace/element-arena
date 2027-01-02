"""Tiled roofs in the game's px: rows of round tiles that run down to their
ends, corners that sweep up a little."""
import courtkit  # noqa: F401
from built import at

from .looks import brass, tile, tile_end, wood


def hipped(s, x, y, a, b, top, eave, high, lift=5.0, pitch=6.5, thick=1.5):
    """A roof on four sides: its middle, its half sizes at the eaves and (`top`)
    where it ends, how high (drawn px) it begins and ends."""
    def spot(side, u, v):
        """`side`: front, right, back, left; `u` -1 to 1 along it; `v` from the eaves up."""
        ha, hb = a + (top[0] - a) * v, b + (top[1] - b) * v
        up = eave + (high - eave) * v ** 1.3 + lift * abs(u) ** 5 * (1 - v) ** 2
        return ((x + u * ha, y + hb, up), (x + ha, y - u * hb, up), (x - u * ha, y - hb, up), (x - ha, y + u * hb, up))[side]

    rise = (0, 0.18, 0.4, 0.65, 1.0)
    for side, half in enumerate((a, b, a, b)):
        many = max(4, round(2 * half / pitch))
        across = [2 * i / many - 1 for i in range(many + 1)]
        s.use(tile(0)).sheet([[at(*spot(side, u, v)) for u in across] for v in rise], smooth=False)
        for u in across[1:-1]:
            s.use(tile(1)).rod([(c, d, up + 0.5) for c, d, up in (spot(side, u, v) for v in rise)], thick, 6)
            s.use(tile_end()).ball(at(*spot(side, u, 0)), thick * 1.15 / 100, n=1)
        s.use(tile(0)).rod([(c, d, up + 1) for c, d, up in (spot(side, 1, v) for v in rise)], thick * 1.6, 8)
        s.use(tile_end()).ball(at(*spot(side, 1, 0)), thick * 1.9 / 100, n=2)
        s.use(wood(1)).rod([(c, d, up - 1.4) for c, d, up in (spot(side, u, 0) for u in across)], thick, 6)
    s.use(wood(1)).block(x - a * 0.92, x + a * 0.92, y - b * 0.92, y + b * 0.92, eave - 1, eave + 0.6, 0.004)


def ridge(s, x0, x1, y, up, curl=4.0, thick=2.4):
    """The tiles along a roof's top, their ends curled up."""
    s.use(tile(0)).rod([(x0, y, up), (x1, y, up)], thick, 8)
    s.use(tile_end()).rod([(x0, y, up + thick), (x1, y, up + thick)], thick * 0.5, 6)
    for end, way in ((x0, -1), (x1, 1)):
        s.use(brass()).tube([at(end + way * d * thick, y, up + e * curl) for d, e in ((-0.6, 0), (0.5, 0.25), (0.9, 0.95))], [thick * 1.15 / 100, thick * 0.9 / 100, 0.004], 8)


def saddle(s, x0, x1, back, front, eave, high, pitch=8.5, thick=1.9):
    """A roof along a wall that runs away from us: it slopes to the left and to
    the right, its ridge in the middle."""
    x, many = (x0 + x1) / 2, max(3, round((front - back) / pitch))
    step = (front - back) / many
    for edge, way in ((x0, -1), (x1, 1)):
        slope = lambda y: [(x, y, high), ((x + edge) / 2, y, eave + (high - eave) * 0.42), (edge - way * thick, y, eave)]
        grid = [[at(*spot) for spot in slope(y)] for y in (front, back)]
        s.use(tile(0)).sheet(grid if way > 0 else grid[::-1], smooth=False)
        for k in range(many):
            y = back + step * (k + 0.5)
            s.use(tile(1)).rod([(a, b, up + 0.6) for a, b, up in slope(y)], thick, 6)
            s.use(tile_end()).ball(at(edge - way * thick, y, eave), thick * 1.1 / 100, n=1)
    s.use(tile(0)).rod([(x, back, high + 0.8), (x, front, high + 0.8)], 3.4, 8)
    s.use(tile_end()).ball(at(x, front - 0.6, high + 0.8), 0.036, n=2)
