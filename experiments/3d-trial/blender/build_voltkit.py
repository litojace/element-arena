"""Sculpts, paints, rigs and exports one Voltkit: out/<name>.glb and out/<name>.webp.

    python build_voltkit.py voltkit|voltkit_b [texture size] [paint]

voltkit is version A, voltkit_b version B. paint: again, though the shape is unchanged.
"""
import importlib
import importlib.util
import sys
import time
from pathlib import Path

import bpy
import numpy as np

from kit import export, keep, mesh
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


def made():
    src = [f"{NAME}/{m}.py" for m in MADE_OF] + keep.KIT
    return keep.kept(Path(OUT + ".sculpt.pickle"), src, repr(finish.CLOSE), lambda: mesh.assemble("voltkit", parts.parts(), scales=finish.CLOSE))


def main():
    t0 = time.time()
    said = lambda what: print(f"[{NAME}] {what} {time.time() - t0:.1f}s", flush=True)
    mesh.bare_scene()
    model, fresh = made()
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

    decals = parts.face()
    face = keep.face_model(decals)
    fitted(face)
    face_ob = export.object_from(keep.face_object(face), "face", keep.which_piece(decals))

    bones = export.armature(rig.BONES)
    export.skin(body, bones, weights, rig.NAMES)
    export.skin(face_ob, bones, np.concatenate([rig.weights(p) for p in decals]), rig.NAMES)
    export.animate(bones, clips.clips(), clips.sample, rig.NAMES, clips.FPS)
    said("moving")
    export.glb(OUT + ".glb", [bones, body, face_ob], animated=True)
    said("exported")


main()
