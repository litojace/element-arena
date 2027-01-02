"""The still water of the square, one clear blue in the basin, its bowls and
the King's pond. From a champion's height water only mirrors the houses, and
reads as mud: here it keeps its own color, and the hour tints it."""
import kit
import numpy as np
from noise import mix, rgb, smooth, to_linear

import world_noise as wn

SHALLOW, LIGHT, DEEP = "#5fb1da", "#8bd0ee", "#2579ae"


def blue(evening):
    """Its stuff: what it shows is mostly its own."""
    m = kit.tinted("square-water", rough=0.6)
    n = m.node_tree.nodes
    b = next(k for k in n if k.type == "BSDF_PRINCIPLED")
    tint = next(k for k in n if k.type == "ATTRIBUTE")
    m.node_tree.links.new(tint.outputs[0], b.inputs["Emission Color"])
    b.inputs["Emission Strength"].default_value = 0.42 if evening else 0.12
    b.inputs["Specular IOR Level"].default_value = 0.0
    return m


def fill(o, evening, out):
    """Pours it into `o`, a still sheet. `out`: for each point how far it lies
    from the middle, 1 at the wall. Long thin ripples lie across it."""
    at = np.array([tuple(o.matrix_basis @ v.co) for v in o.data.vertices])
    ripple = wn.at(at[:, 0] * 0.30, at[:, 1] * 1.6, 0.16, 771, 3)
    c = mix(rgb(SHALLOW), rgb(DEEP), smooth(0.25, 1.05, out)[None] * 0.8)
    c = mix(c, rgb(LIGHT), smooth(0.56, 0.70, ripple)[None] * 0.55)
    c = mix(c, rgb(DEEP), smooth(0.44, 0.32, ripple)[None] * 0.45)
    lin = np.concatenate([to_linear(c[0]), np.ones((len(at), 1))], 1).astype(np.float32)
    o.data.color_attributes["tint"].data.foreach_set("color", lin.ravel())
    o.data.materials.clear()
    o.data.materials.append(blue(evening))


def fill_all(things, evening):
    """Every pool among them: they are round, so half their width is their wall."""
    for o in things:
        if o.name.startswith("pool"):
            at = np.array([tuple(v.co) for v in o.data.vertices])
            at = at[:, :2] - (at[:, :2].min(0) + at[:, :2].max(0)) / 2
            fill(o, evening, np.hypot(*(at / np.abs(at).max(0)).T))
