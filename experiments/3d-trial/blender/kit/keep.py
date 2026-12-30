"""What every build does the same: keep a sculpt until its sources change, and make the face's mesh."""
import hashlib
import pickle
from pathlib import Path

import numpy as np

from . import mesh

KIT = [f"kit/{m}.py" for m in ("mesh", "sdf", "lens", "fur", "wear")]


def kept(at, sources, more, make):
    """The model make() sculpts, and whether it is new: it is read from `at` while the sources stay as they were."""
    key = hashlib.sha1(b"".join(Path(p).read_bytes() for p in sources) + more.encode()).hexdigest()
    if at.exists():
        old, model = pickle.loads(at.read_bytes())
        if old == key:
            model.ob = mesh._object("voltkit", model.V, model.F)
            layer = model.ob.data.uv_layers.new(name="UVMap")
            layer.data.foreach_set("uv", model.uv.astype(np.float32).ravel())
            return model, False
    model = make()
    ob, model.ob = model.ob, None  # Blender's own objects cannot be kept
    at.write_bytes(pickle.dumps((key, model)))
    model.ob = ob
    return model, True


def face_model(decals):
    """Eyes and mouth as one small model, each piece one cell of a sheet of pictures."""
    face = mesh.Model(decals)
    face.V = np.concatenate([p.V for p in decals])
    face.N = np.concatenate([p.N for p in decals])
    face.loc = np.concatenate([p.loc for p in decals])
    at = np.cumsum([0] + [len(p.V) for p in decals])
    face.F = [[i + at[k] for i in q] for k, p in enumerate(decals) for q in p.F]
    return face


def face_object(face):
    """Blender's object for it; uv is the place in the cell."""
    face.ob = mesh._object("face", face.V, face.F)
    layer = face.ob.data.uv_layers.new(name="UVMap")
    for l in face.ob.data.loops:
        layer.data[l.index].uv = face.loc[l.vertex_index][:2] * 0.5 + 0.5
    return face


def which_piece(decals):
    """For each vertex: 0 the right eye, 1 the left, 2 the mouth."""
    return np.concatenate([np.full((len(p.V), 2), (k, 0.0)) for k, p in enumerate(decals)])
