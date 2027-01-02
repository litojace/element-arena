"""The near side of the heap: over its feet and no higher."""
from . import leaves
from .leaves import sides

BRIM = lambda unit: 800 - 190 * sides(unit, 560) + 120 * sides(unit, 1500)


def build(camera, look_only=False):
    leaves.bank(lambda unit: BRIM(unit) + 30, 4.9, 5.7, 936)
    leaves.heaped(BRIM, 330, 4.9, 5.7, 330, 230, 1251)
    leaves.light()
    return camera
