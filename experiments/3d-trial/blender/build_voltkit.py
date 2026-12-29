"""Sculpts, paints, rigs and exports Voltkit: out/voltkit.glb and out/voltkit.webp.

    python build_voltkit.py [texture size] [paint]   (paint: again, though the shape is unchanged)
"""
import hashlib
import pickle
import sys
import time
from pathlib import Path

import bpy
import numpy as np

from kit import export, mesh
from kit.paint import Canvas
from voltkit import clips, paint, rig, shape

OUT = "../out/"
SIZE = int(sys.argv[1]) if len(sys.argv) > 1 else 2048

# How a part answers light: (gloss 0..1, outline width 0..1).
FINISH = {
    "head": (0.0, 1), "body": (0.0, 1), "strap": (0.12, 0.8), "collar": (0.08, 0.9), "kerchief": (0.08, 0.8), "kerchiefBack": (0.08, 0.8),
    "bolt": (0.85, 0.55), "buckle": (0.8, 0.6), "buckleGem": (0.9, 0), "wingR": (0.25, 0.75), "wingL": (0.25, 0.75), "cap": (0.85, 0.7),
    "orb": (1.0, 0.55), "nose": (0.9, 0), "bridge": (0.8, 0.5), "rimR": (0.85, 0.8), "rimL": (0.85, 0.8), "glassR": (1.0, 0), "glassL": (1.0, 0),
}
CLOSE = {"rimR": 1.3, "rimL": 1.3, "glassR": 1.5, "glassL": 1.5, "bolt": 1.7, "buckle": 1.3, "buckleGem": 1.4, "head": 1.15}


def sculpted():
    """The model, and whether it changed: sculpting is kept until a file it comes from does."""
    src = [Path(p).read_bytes() for p in ("voltkit/shape.py", "kit/mesh.py", "kit/sdf.py")]
    key = hashlib.sha1(b"".join(src) + repr(CLOSE).encode()).hexdigest()
    keep = Path(OUT + "voltkit.sculpt.pickle")
    if keep.exists():
        old, model = pickle.loads(keep.read_bytes())
        if old == key:
            model.ob = mesh._object("voltkit", model.V, model.F)
            layer = model.ob.data.uv_layers.new(name="UVMap")
            layer.data.foreach_set("uv", model.uv.astype(np.float32).ravel())
            return model, False
    model = mesh.assemble("voltkit", shape.parts(), scales=CLOSE)
    ob, model.ob = model.ob, None  # Blender's own objects cannot be kept
    keep.write_bytes(pickle.dumps((key, model)))
    model.ob = ob
    return model, True


def main():
    t0 = time.time()
    said = lambda what: print(f"[voltkit] {what} {time.time() - t0:.1f}s", flush=True)
    mesh.bare_scene()
    model, fresh = sculpted()
    said(f"sculpted, {sum(len(f) - 2 for f in model.F)} triangles")
    if fresh or "paint" in sys.argv:
        canvas = Canvas(model, SIZE)
        paint.paint(canvas)
        canvas.save(OUT + "voltkit.webp", quality=92, alpha=True)
        said("painted")
    finish = np.array([FINISH[p.name] for p in model.parts])[model.pid]
    body = export.object_from(model, "voltkit", finish)
    weights = np.concatenate([rig.weights(p) for p in model.parts])

    # The face: its own small mesh, one cell of a picture sheet each. uv is the
    # place in the cell; data says which piece it is (0 right eye, 1 left, 2 mouth).
    decals = shape.face()
    face = mesh.Model(decals)
    face.V = np.concatenate([p.V for p in decals])
    face.N = np.concatenate([p.N for p in decals])
    face.loc = np.concatenate([p.loc for p in decals])
    at = np.cumsum([0] + [len(p.V) for p in decals])
    face.F = [[i + at[k] for i in q] for k, p in enumerate(decals) for q in p.F]
    face.ob = mesh._object("face", face.V, face.F)
    layer = face.ob.data.uv_layers.new(name="UVMap")
    for l in face.ob.data.loops:
        layer.data[l.index].uv = face.loc[l.vertex_index][:2] * 0.5 + 0.5
    kind = np.concatenate([np.full((len(p.V), 2), (k, 0.0)) for k, p in enumerate(decals)])
    face_ob = export.object_from(face, "face", kind)

    bones = export.armature(rig.BONES)
    export.skin(body, bones, weights, rig.NAMES)
    export.skin(face_ob, bones, np.concatenate([rig.weights(p) for p in decals]), rig.NAMES)
    export.animate(bones, clips.clips(), clips.sample, rig.NAMES, clips.FPS)
    said("moving")
    export.glb(OUT + "voltkit.glb", [bones, body, face_ob], animated=True)
    said("exported")


main()
