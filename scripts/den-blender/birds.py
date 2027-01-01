"""A small songbird. The dens' birds stand still (owner, 8 Dec)."""
import comickit  # noqa: F401
import kit
import materials as M
from kinds import THING
from room import on_wall


def songbird(name, u, row, out, coat, breast, wing, beak="#e6ab3f", size=1.0):
    """It stands with its feet where (u, row) shows, `out` in front of the
    wall, looking left; its colours are (colour, deeper) or one."""
    s = on_wall(name, u, row, 8, out=out)
    s.m = s.m @ s.m.__class__.Scale(size, 4)
    s.use(M.cloth(*coat)).ball((0, 0, 14), 1, (14, 9, 10), 4)
    s.ball((-10, 0, 22), 8, n=4)
    s.box((17, 0, 15), (18, 7, 3), 1, (0, 0.25, 0))
    s.use(M.cloth(breast)).ball((-3, -4, 11), 1, (9, 6.5, 7), 4)
    s.use(M.cloth(wing)).ball((4, -6, 15), 1, (10, 4, 5.5), 3)
    s.use(M.plain(beak, worn=0)).tube([(-16.5, -1, 21.5), (-20, -1, 20.8), (-24.5, -1, 20)], [2.9, 2.0, 0.3], 10)
    s.use(M.iron()).ball((-12, -7, 24), 1.5, n=2)
    for x in (-3, 3):
        s.tube([(x, 0, 5), (x, 0, -1)], 0.9, 6)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
