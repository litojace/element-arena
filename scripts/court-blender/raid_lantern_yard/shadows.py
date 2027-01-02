"""What the lamp throws on the studio's paper: him, three times, and a branch of
plum. They are painted there and keep still, so nobody takes one for the boss.
Each is drawn round the middle of its screen, 76 px wide at the most."""
import math


def blob(s, y, x, up, wide, tall, turn=0.0):
    """An oval lying on the paper."""
    c, n = math.cos(turn), math.sin(turn)
    ring = [(wide * math.cos(a), tall * math.sin(a)) for a in (math.tau * k / 20 for k in range(20))]
    s.face([(x + a * c - b * n, y, up + a * n + b * c) for a, b in ring])


def head(s, y, x, up, r):
    """His head: two big ears."""
    blob(s, y, x, up, r, r * 0.86)
    s.face([(x - r * 0.95, y, up + r * 0.1), (x - r * 0.1, y, up + r * 0.7), (x - r * 0.85, y, up + r * 1.65)])
    s.face([(x + r * 0.95, y, up + r * 0.1), (x + r * 0.85, y, up + r * 1.65), (x + r * 0.1, y, up + r * 0.7)])


def in_his_pot(s, x, y, foot):
    """Looking out of his pot, tail up behind him."""
    blob(s, y, x, foot + 17, 23, 16)
    s.block(x - 16, x + 16, y - 0.2, y, foot, foot + 5, 0)
    s.block(x - 17, x + 17, y - 0.2, y, foot + 29, foot + 34, 0)
    head(s, y, x - 2, foot + 44, 12)
    s.rod([(x + 12, y, foot + 32), (x + 24, y, foot + 42), (x + 27, y, foot + 56), (x + 20, y, foot + 64)], 2.6, 6)


def strolling(s, x, y, foot):
    """Walking by, his tail a hook in the air."""
    blob(s, y, x + 2, foot + 24, 21, 10)
    for dx, lean in ((-13, -5), (-8, 3), (14, -4), (19, 4)):
        s.rod([(x + dx, y, foot + 20), (x + dx + lean, y, foot + 2)], 2.9, 6)
    head(s, y, x - 22, foot + 36, 10)
    s.rod([(x + 21, y, foot + 27), (x + 31, y, foot + 38), (x + 31, y, foot + 54), (x + 23, y, foot + 60)], 2.5, 6)


def writing(s, x, y, foot):
    """Sitting up over his work, a brush in his raised paw."""
    blob(s, y, x + 8, foot + 15, 17, 15)
    blob(s, y, x + 4, foot + 30, 10, 16, 0.25)
    head(s, y, x, foot + 50, 11)
    s.rod([(x + 20, y, foot + 7), (x + 33, y, foot + 6), (x + 36, y, foot + 16)], 2.6, 6)
    s.rod([(x, y, foot + 34), (x - 13, y, foot + 30), (x - 22, y, foot + 36)], 3.0, 6)
    s.rod([(x - 18, y, foot + 56), (x - 27, y, foot + 18)], 1.4, 6)
    s.face([(x - 30, y, foot + 18), (x - 29, y, foot + 6), (x - 24, y, foot + 18)])


def plum(s, x, y, foot):
    """A branch of plum in a vase: three strokes and their buds."""
    s.rod([(x - 6, y, foot + 1), (x - 6, y, foot + 14)], 5.5, 8)
    s.rod([(x - 6, y, foot + 12), (x - 2, y, foot + 34), (x + 12, y, foot + 52), (x + 18, y, foot + 68)], 1.6, 5)
    s.rod([(x - 2, y, foot + 34), (x - 18, y, foot + 52)], 1.3, 5)
    for dx, up in ((18, 68), (12, 52), (-18, 52), (4, 42), (-11, 44), (16, 60)):
        blob(s, y - 0.1, x + dx, foot + up, 3.6, 3.4)


SHADOWS = dict(in_his_pot=in_his_pot, strolling=strolling, writing=writing, plum=plum)
