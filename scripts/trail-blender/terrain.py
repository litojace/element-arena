"""The ground a trail runs over: one grid of heights and one picture of its
colours, that a land fills in (vale/land.py) and this lays out, reads and
turns into a mesh.
"""
import bpy
import cv2
import numpy as np

import kinds
import kit
from camera import GROUND, UNIT
from noise import fbm, smooth

F = np.float32
# How finely the ground is cut, in Blender units; its picture is finer.
STEP = 0.028
PAINT_X, PAINT_Y = 130, 64  # the picture's points to a unit: we see its depth squashed
SOUTH, NORTH = -5.6, 17.0   # how far it reaches toward us and away
MARGIN = 1.2                # past the picture's two sides


class Terrain:
    def __init__(self, layout):
        self.layout = layout
        self.width = layout["width"] / UNIT
        self.x0, self.x1 = -MARGIN, self.width + MARGIN
        self.xs = np.arange(self.x0, self.x1, STEP, F)
        self.ys = np.arange(SOUTH, NORTH, STEP, F)
        self.shape = (len(self.ys), len(self.xs))
        road = np.array(layout["road"], F)
        self._rx = road[:, 0] / UNIT
        self._ry = (GROUND.row0 - road[:, 1]) / UNIT / GROUND.sin
        self._rh = road[:, 2] / UNIT / GROUND.sin
        self.z = np.zeros(self.shape, F)

    # ---- the road, in the ground's own units
    def road_y(self, x):
        return np.interp(x, self._rx, self._ry)

    def road_half(self, x):
        return np.interp(x, self._rx, self._rh)

    def grid(self, fine=False):
        """Every point's x and y, as rows (south first) and columns."""
        if not fine:
            return np.meshgrid(self.xs, self.ys)
        w = int((self.x1 - self.x0) * PAINT_X)
        h = int((NORTH - SOUTH) * PAINT_Y)
        return np.meshgrid(np.linspace(self.x0, self.x1, w, dtype=F), np.linspace(SOUTH, NORTH, h, dtype=F))

    def noise(self, shape, size, seed, octaves=5, flat=1.0):
        """Noise with blobs `size` units wide; `flat` > 1 stretches them along x."""
        return fbm(shape, ((NORTH - SOUTH) / size, (self.x1 - self.x0) / size / flat), seed, octaves)

    # ---- reading it
    def ground(self, x, y):
        """The height of the ground at a point, or at many."""
        i = np.clip((np.asarray(y, F) - SOUTH) / STEP, 0, self.shape[0] - 1.001)
        j = np.clip((np.asarray(x, F) - self.x0) / STEP, 0, self.shape[1] - 1.001)
        i0, j0 = i.astype(int), j.astype(int)
        u, v, z = i - i0, j - j0, self.z
        return (z[i0, j0] * (1 - u) + z[i0 + 1, j0] * u) * (1 - v) + (z[i0, j0 + 1] * (1 - u) + z[i0 + 1, j0 + 1] * u) * v

    def foot(self, px, row, lower=0):
        """The point of the ground we see at a place of the picture: where a
        thing the layout sets there has to stand, whatever the land does.
        Over the last ground we see, the nearest up to `lower` rows below."""
        x = min(max(px / UNIT, 0), self.width)
        ys = np.arange(SOUTH, NORTH, 0.01, F)
        rows = GROUND.row(ys, self.ground(np.full_like(ys, x), ys))
        hit = next((h for h in (np.nonzero(rows <= row + k)[0] for k in range(lower + 1)) if len(h)), ())
        if not len(hit):
            raise ValueError(f"terrain: no ground is seen at ({px:.0f}, {row:.0f})")
        y = float(ys[hit[0]])
        return x, y, float(self.ground(x, y))

    def seen(self, x, y):
        """Whether nothing of the ground itself hides these points from us."""
        crest = np.minimum.accumulate(GROUND.row(self.ys[:, None], self.z), 0)
        i = np.clip(((np.asarray(y) - SOUTH) / STEP).astype(int), 0, self.shape[0] - 1)
        j = np.clip(((np.asarray(x) - self.x0) / STEP).astype(int), 0, self.shape[1] - 1)
        return GROUND.row(np.asarray(y), self.z[i, j]) <= crest[i, j] + 1.5

    # ---- making it
    def mesh(self, colours, rock, *, at=None, floor=None, cliffs=None):
        """The ground in the scene, wearing its picture. The picture's fourth
        channel says where bare rock shows: there its beds are drawn, `rock` =
        (colour, second colour, how many to a unit). `at` moves its points
        sideways (x, y), `floor` leaves out what lies lower, and under
        `cliffs` it is all bare rock."""
        x, y = at or self.grid()
        co = np.stack([x, y, self.z], -1).reshape(-1, 3)
        h, w = self.shape
        i = np.arange(h * w).reshape(h, w)
        faces = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)
        if floor is not None:
            faces = faces[self.z.reshape(-1)[faces].min(1) > floor]
        me = kit.raw_mesh("ground", co, faces, self._material(colours, rock, cliffs))
        return kit.stand(me, (0, 0, 0), index=kinds.GROUND)

    def _material(self, colours, rock, cliffs):
        m = bpy.data.materials.new("ground")
        n = kit.Nodes(m)
        h, w, _ = colours.shape
        im = bpy.data.images.new("ground", w, h, alpha=True)
        im.alpha_mode = "CHANNEL_PACKED"
        im.pixels.foreach_set(np.clip(colours, 0, 1).astype(F).ravel())
        im.pack()
        at = n.add("NewGeometry").outputs["Position"]
        size = (1 / (self.x1 - self.x0), 1 / (NORTH - SOUTH), 0)
        uv = n.add("VectorMath", {0: at, 1: size, 2: (-self.x0 * size[0], -SOUTH * size[1], 0)}, operation="MULTIPLY_ADD").outputs[0]
        picture = n.add("TexImage", {0: uv}, image=im, extension="EXTEND")
        big = n.add("TexNoise", {"Vector": at, "Scale": 1.1, "Detail": 6}).outputs[0]
        high = n.add("SeparateXYZ", {0: at}).outputs[2]
        bare = picture.outputs[1]
        if cliffs is not None:
            bare = n.math("MAXIMUM", bare, n.ramp(high, cliffs - 0.05, cliffs, 1, 0))
        bed = n.strata(high, big, rock[2])
        stone = n.blend(kit.linear(rock[0]), kit.linear(rock[1]), n.ramp(bed, 0.42, 0.60, 0, 1))
        col = n.blend(picture.outputs[0], stone, bare)
        grit = n.add("TexNoise", {"Vector": at, "Scale": 11, "Detail": 7}).outputs[0]
        col = n.add("HueSaturation", {"Color": col, "Value": n.ramp(grit, 0.3, 0.7, 0.92, 1.08)}).outputs[0]
        ao = n.add("AmbientOcclusion", {"Distance": 0.5}, samples=8).outputs["AO"]
        n.set("Base Color", n.blend(col, kit.linear("#3f2a2c"), n.ramp(ao, 0.82, 0.25, 0, 0.6)))
        rough = n.math("ADD", grit, n.math("MULTIPLY", n.math("MULTIPLY", bed, bare), 2.4))
        n.set("Normal", n.add("Bump", {"Height": rough, "Strength": 0.35, "Distance": 0.05}).outputs[0])
        n.set("Roughness", 0.95)
        n.set("Specular IOR Level", 0.12)
        return m


def grass(name, at, z, tall, tint, seed, lean=0.35):
    """Blades of grass, one for each point: their roots `at` (x, y), height
    `tall` and the colour of the ground they grow from (`tint`, linear), darker
    at the root and paler at the tip."""
    r = np.random.default_rng(seed)
    n = len(at)
    a = r.uniform(0, 2 * np.pi, n)
    face = r.uniform(-0.7, 0.7, n)
    wide = tall * r.uniform(0.05, 0.085, n)
    side = np.stack([np.cos(face), np.sin(face), np.zeros(n)], -1) * wide[:, None]
    bend = np.stack([np.cos(a), np.sin(a) * 0.6, np.zeros(n)], -1) * (tall * r.uniform(0.1, lean * 2, n))[:, None]
    root = np.concatenate([at, z[:, None] - 0.01], -1)
    up = np.zeros((n, 3))
    up[:, 2] = tall
    co = np.stack([root - side, root + side, root + bend * 0.3 + up * 0.55 - side * 0.7, root + bend * 0.3 + up * 0.55 + side * 0.7, root + bend + up], 1)
    k = np.arange(n)[:, None] * 5
    faces = np.concatenate([k + [0, 1, 3], k + [0, 3, 2], k + [2, 3, 4]], 1).reshape(-1, 3)
    shade = np.array([0.72, 0.72, 1.08, 1.08, 1.5])[None, :, None]
    vary = r.uniform(0.82, 1.2, n)[:, None, None]
    col = np.clip(tint[:, None, :] * shade * vary, 0, 1)
    me = kit.raw_mesh(name, co.reshape(-1, 3), faces, kit.tinted("blades"), col.reshape(-1, 3))
    return kit.stand(me, (0, 0, 0), index=kinds.GRASS)


def stand_landmark(mesh, at, scale, layout):
    """A land's tallest thing, which has to stay clear of the star bar over
    the trail (layout.ts, LANDMARK_TOP): stops the render when it doesn't."""
    top = min(GROUND.row(at[1] + v.co.y * scale, at[2] + v.co.z * scale) for v in mesh.vertices)
    if top < layout["landmarkTop"]:
        raise SystemExit(f"terrain.py: {mesh.name} of {layout['chapter']} reaches row {top:.0f}, behind the star bar; keep it below {layout['landmarkTop']}")
    print(f"{mesh.name} reaches row {top:.0f}, the bar ends above {layout['landmarkTop']}")
    return kit.stand(mesh, at, scale, index=kinds.THING)
