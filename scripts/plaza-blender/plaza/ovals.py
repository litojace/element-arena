"""Flat rings and discs on the ground, given in the game's px."""
import plazakit  # noqa: F401
import numpy as np
from game_view import place


def band(shape, at, inner, outer, up, n=512, turn=(0, np.pi * 2)):
    """A flat ring between two ovals (rx, ry)."""
    a = np.linspace(*turn, n + 1)
    row = lambda r: list(zip(*place(at[0] + r[0] * np.cos(a), at[1] + r[1] * np.sin(a), np.full(a.shape, float(up)))))
    return shape.sheet([row(inner), row(outer)][::-1])


def rise(shape, at, profile, n=64):
    """A round thing given as ovals (rx, ry, up) from its foot to its middle."""
    a = np.linspace(0, np.pi * 2, n + 1)
    return shape.sheet([list(zip(*place(at[0] + rx * np.cos(a), at[1] + ry * np.sin(a), np.full(a.shape, float(up))))) for rx, ry, up in profile])
