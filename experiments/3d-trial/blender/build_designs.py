"""Sculpts, paints and exports the Voltkits to choose from: out/design_<name>.glb and
.webp. They stand still; the chosen one has bones and version A's clips.

    python build_designs.py mochi|anime|plush|pilot [texture size] [paint]
"""
import sys
import time
from pathlib import Path

import numpy as np

from designs import clips, coat, finish, gear, paint, rig
from designs.shape import Shape
from designs.table import DESIGNS
from kit import export, keep, mesh, sdf
from kit.paint import Canvas

NAME = sys.argv[1]
OUT = f"../out/design_{NAME}"
SIZE = next((int(a) for a in sys.argv[2:] if a.isdigit()), 2048)


def main():
    t0 = time.time()
    said = lambda what: print(f"[{NAME}] {what} {time.time() - t0:.1f}s", flush=True)
    mesh.bare_scene()
    sh = Shape(DESIGNS[NAME])
    src = [f"designs/{m}.py" for m in ("shape", "hand", "coat", "gear")] + ["voltkit_b/gear.py", "voltkit_b/coat.py", *keep.KIT]
    # Colours and materials may change without sculpting again.
    form = repr([v for k, v in vars(sh.d).items() if k not in ("fur", "bones")]) + repr((sh.d.fur.tuft, sh.d.fur.brows, finish.CLOSE))

    def make():
        parts = sh.sculpted() + coat.locks(sh) + gear.parts(sh)
        model = mesh.assemble("voltkit", parts, scales=finish.CLOSE)
        for p in model.parts:
            p.shape = p.shape and p.name  # a function cannot be kept
        return model

    model, fresh = keep.kept(Path(OUT + ".sculpt.pickle"), src, form, make)
    for p in model.parts:
        p.shape = {"head": sh.smooth_head, "body": sh.body}.get(p.shape)
    skin = model.pid == next(i for i, p in enumerate(model.parts) if p.name == "head")
    model.N[skin] = sdf.normals(sh.smooth_head, model.V[skin], 4e-3)
    if sh.d.bones:
        finish.shut_lids(model, skin, sh)
        finish.calm_face(model, skin, sh)
    said(f"sculpted, {sum(len(f) - 2 for f in model.F)} triangles")
    if fresh or "paint" in sys.argv:
        canvas = Canvas(model, SIZE)
        paint.paint(canvas, sh)
        canvas.save(OUT + ".webp", quality=92, alpha=True)
        said("painted")
    feel = np.concatenate([finish.of(p, sh) for p in model.parts])
    hair = np.concatenate([finish.hair(p, sh) for p in model.parts])
    body = export.object_from(model, "voltkit", feel, np.column_stack([hair, hair]))
    decals = gear.face(sh)
    face = export.object_from(keep.face_object(keep.face_model(decals)), "face", keep.which_piece(decals))
    if sh.d.bones:
        skeleton = clips.skeleton(sh)
        bones, names = export.armature(skeleton.bones), skeleton.names
        for ob, parts in ((body, model.parts), (face, decals)):
            export.skin(ob, bones, np.concatenate([rig.weights(p, sh, names) for p in parts]), names)
        export.animate(bones, clips.clips(), clips.sampler(skeleton, sh), names, clips.FPS)
        export.glb(OUT + ".glb", [bones, body, face], animated=True)
    else:
        export.glb(OUT + ".glb", [body, face])
    said("exported")


main()
