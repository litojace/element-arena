"""Cloud that thins out into what lies under it, never with a cut edge.

  THIN = {"whirl": 9}   # a layer's cloud fades over so many units
"""
import trailkit  # noqa: F401
import numpy as np
from kinds import CLOUDSEA
from noise import mix, smooth


def _spread(layer, img, mask, units):
    """What a mask covers, its colours carried out past its edge."""
    held = np.maximum(layer.blur(mask, units), 1e-3)
    return np.dstack([layer.blur(img[..., i] * mask, units) for i in range(3)]) / held[..., None]


def thinned(layer, img, units):
    cloud = (layer.kind == CLOUDSEA).astype(np.float32)
    wisps = (layer.cloudy(units * 1.6, 77, 3) - 0.5) * 0.35
    much = smooth(0.34, 0.98, layer.blur(cloud, units) + wisps)[..., None]
    over = mix(_spread(layer, img, cloud, units), img, cloud[..., None])
    under = _spread(layer, img, 1 - cloud, units * 1.5)
    return mix(under, over, much)
