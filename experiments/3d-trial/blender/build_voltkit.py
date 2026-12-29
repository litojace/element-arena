"""Sculpts, paints, rigs and exports one Voltkit: out/<name>.glb and out/<name>.webp.

    python build_voltkit.py voltkit|voltkit_b [texture size] [paint]

voltkit is version A, voltkit_b version B. paint: again, though the shape is unchanged.
"""
import hashlib
import importlib
import importlib.util
import pickle
import sys
import time
from pathlib import Path

import bpy
import numpy as np

from kit import export, mesh
from kit.paint import Canvas

NAME = sys.argv[1]
OUT = f"../out/{NAME}"
SIZE = next((int(a) for a in sys.argv[2:] if a.isdigit()), 2048)
clips, finish, paint, rig, shape = (importlib.import_module(f"{NAME}.{m}") for m in ("clips", "finish", "paint", "rig", "shape"))
MADE_OF = [p for p in ("shape", "coat", "gear") if Path(f"{NAME}/{p}.py").exists()]
parts = importlib.import_module(f"{NAME}.{'model' if Path(f'{NAME}/model.py').exists() else 'shape'}")

PROPORTIONS = importlib.util.find_spec(f"{NAME}.proportions") and importlib.import_module(f"{NAME}.proportions")


def fitted(model):
    """The painted model, or his face, at his real proportions."""
    if PROPORTIONS:
        at = np.cumsum([0] + [len(p.V) for p in model.parts])
        for p, i, j in zip(model.parts, at, at[1:]):
            model.N[i:j] = PROPORTIONS.fit_normals(model.V[i:j], model.N[i:j], p.name)
            model.V[i:j] = PROPORTIONS.fit(model.V[i:j], p.name)
        if model.ob:
            model.ob.data.vertices.foreach_set("co", model.V.astype(np.float32).ravel())
            model.ob.data.update()
    return model


def sculpted():
    """The model, and whether it changed: sculpting is kept until a file it comes from does."""
    src = [Path(p).read_bytes() for p in (*(f"{NAME}/{m}.py" for m in MADE_OF), *(f"kit/{m}.py" for m in ("mesh", "sdf", "fur", "wear")))]
    key = hashlib.sha1(b"".join(src) + repr(finish.CLOSE).encode()).hexdigest()
    keep = Path(OUT + ".sculpt.pickle")
    if keep.exists():
        old, model = pickle.loads(keep.read_bytes())
        if old == key:
            model.ob = mesh._object("voltkit", model.V, model.F)
            layer = model.ob.data.uv_layers.new(name="UVMap")
            layer.data.foreach_set("uv", model.uv.astype(np.float32).ravel())
            return model, False
    model = mesh.assemble("voltkit", parts.parts(), scales=finish.CLOSE)
    ob, model.ob = model.ob, None  # Blender's own objects cannot be kept
    keep.write_bytes(pickle.dumps((key, model)))
    model.ob = ob
    return model, True


def main():
    t0 = time.time()
    said = lambda what: print(f"[{NAME}] {what} {time.time() - t0:.1f}s", flush=True)
    mesh.bare_scene()
    model, fresh = sculpted()
    said(f"sculpted, {sum(len(f) - 2 for f in model.F)} triangles")
    if fresh or "paint" in sys.argv:
        canvas = Canvas(model, SIZE)
        paint.paint(canvas)
        canvas.save(OUT + ".webp", quality=92, alpha=True)
        said("painted")
    weights = np.concatenate([rig.weights(p) for p in model.parts])
    fitted(model)
    feel = np.array([finish.of(p.name) for p in model.parts])[model.pid]
    body = export.object_from(model, "voltkit", feel)

    # The face: its own small mesh, one cell of a picture sheet each. uv is the
    # place in the cell; data says which piece it is (0 right eye, 1 left, 2 mouth).
    decals = parts.face()
    face = mesh.Model(decals)
    face.V = np.concatenate([p.V for p in decals])
    face.N = np.concatenate([p.N for p in decals])
    face.loc = np.concatenate([p.loc for p in decals])
    at = np.cumsum([0] + [len(p.V) for p in decals])
    face.F = [[i + at[k] for i in q] for k, p in enumerate(decals) for q in p.F]
    face.ob = None
    fitted(face)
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
    export.glb(OUT + ".glb", [bones, body, face_ob], animated=True)
    said("exported")


main()
