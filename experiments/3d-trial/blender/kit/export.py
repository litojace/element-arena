"""A painted model, its bones and its clips, written as glTF by Blender."""
import bpy
import numpy as np


def object_from(model, name, *plain):
    """The model's own object, with exact normals and extra UV pairs of plain data."""
    o, me = model.ob, model.ob.data
    o.name = me.name = name
    me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    me.normals_split_custom_set_from_vertices(model.N.tolist())
    for i, pair in enumerate(plain):
        corner = np.empty(len(me.loops), dtype=np.int32)
        me.loops.foreach_get("vertex_index", corner)
        # glTF turns v upside down on the way out: hand it the other way up.
        data = np.column_stack([pair[:, 0], 1 - pair[:, 1]])[corner].astype(np.float32)
        me.uv_layers.new(name=f"data{i or ''}").data.foreach_set("uv", data.ravel())
    return o


def armature(bones):
    a = bpy.data.armatures.new("bones")
    o = bpy.data.objects.new("rig", a)
    bpy.context.scene.collection.objects.link(o)
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.mode_set(mode="EDIT")
    for name, (parent, at) in bones.items():
        b = a.edit_bones.new(name)
        b.head = at
        b.tail = (at[0], at[1] + 0.08, at[2])  # along y with no roll: the world's own axes
        b.parent = a.edit_bones[parent] if parent else None
    bpy.ops.object.mode_set(mode="OBJECT")
    for b in o.pose.bones:
        b.rotation_mode = "QUATERNION"
    return o


def skin(o, rig, W, names):
    """At most four bones a vertex."""
    W = W.copy()
    W[W < np.sort(W, axis=1)[:, [-4]]] = 0
    W /= W.sum(axis=1, keepdims=True)
    for j, n in enumerate(names):
        g = o.vertex_groups.new(name=n)
        for i in np.nonzero(W[:, j] > 0.004)[0]:
            g.add([int(i)], float(W[i, j]), "REPLACE")
    o.parent = rig
    o.modifiers.new("rig", "ARMATURE").object = rig


def animate(rig, clips, sample, names, fps):
    bpy.context.scene.render.fps = fps
    rig.animation_data_create()
    for c in clips:
        act = bpy.data.actions.new(c.name)
        act.use_fake_user = True
        rig.animation_data.action = act
        data = sample(c)
        for j, n in enumerate(names):
            b = rig.pose.bones[n]
            moved = np.ptp(data[:, j], axis=0) > 1e-6
            rest = np.abs(data[0, j] - [0, 0, 0, 1, 0, 0, 0, 1, 1, 1]) > 1e-6
            use = moved | rest
            last = None
            for f in range(len(data)):
                b.location = data[f, j, :3]
                q = data[f, j, 3:7]
                q = -q if last is not None and q @ last < 0 else q
                last = q
                b.rotation_quaternion = q
                b.scale = data[f, j, 7:]
                if use[:3].any():
                    b.keyframe_insert("location", frame=f)
                b.keyframe_insert("rotation_quaternion", frame=f)
                if use[7:].any():
                    b.keyframe_insert("scale", frame=f)
    rig.animation_data.action = None
    for b in rig.pose.bones:
        b.location, b.rotation_quaternion, b.scale = (0, 0, 0), (1, 0, 0, 0), (1, 1, 1)


def glb(path, objects, animated=False):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objects:
        o.select_set(True)
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format="GLB",
        use_selection=True,
        export_yup=True,
        export_materials="NONE",
        export_normals=True,
        export_texcoords=True,
        export_skins=animated,
        export_animations=animated,
        **(dict(export_animation_mode="ACTIONS", export_force_sampling=False, export_optimize_animation_size=True) if animated else {}),
    )
