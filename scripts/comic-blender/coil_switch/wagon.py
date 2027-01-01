"""A boxcar, one wide: a plank body on its frame, a sliding door, four
wheels."""
import trailkit  # noqa: F401
import kit
from coilworks import palette as P
from coilworks.machines import wheel
from kit import Shape


def boxcar(colour, dark, seed):
    s = Shape("boxcar", seed)
    n = 13
    for i in range(n):
        s.use(kit.timber(colour, dark)).box(((i - (n - 1) / 2) * 0.94 / n, 0, 0.255), (0.94 / n - 0.004, 0.30, 0.27), 0.004)
    s.use(P.iron()).box((0, 0, 0.105), (1.0, 0.28, 0.035), 0.006)
    for x in (-0.47, 0.47):
        s.box((x, -0.155, 0.255), (0.022, 0.012, 0.28), 0.003)
        s.lathe([(0.020, 0), (0.026, 0.004), (0.026, 0.020), (0.020, 0.024)], 12, (x * 1.09, 0, 0.09))
    s.use(P.steel(0)).box((0, 0, 0.405), (1.0, 0.36, 0.030), 0.010)
    s.use(kit.timber(dark, "#3a3440")).box((0, -0.160, 0.248), (0.25, 0.020, 0.25), 0.005)
    s.use(P.steel(1)).box((0, -0.166, 0.380), (0.52, 0.016, 0.014), 0.003)
    s.box((0.09, -0.176, 0.245), (0.012, 0.014, 0.06), 0.003)
    for x in (-0.36, -0.22, 0.22, 0.36):
        wheel(s, x, -0.13, 0.055, 0.055, closed=True)
    return s.mesh()
