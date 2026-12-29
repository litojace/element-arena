"""Sculpts, paints and exports the marsh's pieces: out/marsh.glb and out/marsh.webp.

    python build_marsh.py [texture size]
"""
import sys
import time

import numpy as np

from kit import export, mesh
from kit.paint import Canvas
from marsh import paint, shape

OUT = "../out/"
SIZE = int(sys.argv[1]) if len(sys.argv) > 1 else 2048
# Texture for each part against its real size: what is near the camera gets more.
CLOSE = {"frog": 1.35, "sack": 1.7, "pot": 1.3, "crown": 0.34, "trunk": 0.6, "bank": 0.8, "log": 1.05}
for i in range(1, 12):
    CLOSE[f"cap{i}"] = 1.8


def split(model):
    """One object a piece, out of the one that shared its unwrapping."""
    pieces = sorted({p.data["piece"] for p in model.parts})
    of = np.array([pieces.index(p.data["piece"]) for p in model.parts])[model.pid]
    starts = np.cumsum([0] + [len(f) for f in model.F])
    out = []
    for k, name in enumerate(pieces):
        keep = np.nonzero(of == k)[0]
        new = np.full(len(model.V), -1)
        new[keep] = np.arange(len(keep))
        rows = [i for i, f in enumerate(model.F) if of[f[0]] == k]
        piece = mesh.Model([], model.V[keep], model.N[keep], F=[[int(new[v]) for v in model.F[i]] for i in rows])
        piece.ob = mesh._object(name, piece.V, piece.F)
        uv = np.concatenate([model.uv[starts[i] : starts[i + 1]] for i in rows])
        piece.ob.data.uv_layers.new(name="UVMap").data.foreach_set("uv", uv.astype(np.float32).ravel())
        out.append(export.object_from(piece, name))
        print(f"[marsh]   {name}: {sum(len(f) - 2 for f in piece.F)} triangles")
    return out


def main():
    t0 = time.time()
    said = lambda what: print(f"[marsh] {what} {time.time() - t0:.1f}s", flush=True)
    mesh.bare_scene()
    model = mesh.assemble("marsh", shape.parts(), margin=0.003, scales=CLOSE)
    said(f"sculpted, {sum(len(f) - 2 for f in model.F)} triangles")
    canvas = Canvas(model, SIZE)
    paint.paint(canvas)
    canvas.save(OUT + "marsh.webp", quality=90)
    said("painted")
    export.glb(OUT + "marsh.glb", split(model))
    said("exported")


main()
