"""How the Plaza is painted over: a clear morning, no haze, a light pen. What
is built runs straight: neither the brush strays nor the pen's press varies."""
import plazakit  # noqa: F401
import numpy as np
from paint import Air

AIR = Air(haze="#ffffff", near=0, far=1, least=0, most=0, lift="#050402", warm="#fffaf0",
          pen=0.8, sun=(0.03, 0.03, 0.01), shade=(0.01, 0.01, 0.03), rich=1.02, under=0.30, wander=0)


PRESS = 61  # the sheet paint.pen takes its uneven press from


def air(layer, img):
    """No haze. The pen comes next: on this layer it presses evenly, so the
    edge of a built thing is one even line."""
    sheet = layer.cloudy
    layer.cloudy = lambda units, seed, octaves=4: 0.5 if seed == PRESS else sheet(units, seed, octaves)
    return img, np.zeros(layer.shape, np.float32)
