"""Paints over a comic backdrop's render with the trail maps' brush: their
light, haze, thin warm pen, sky, clouds and paper (trail-blender/paint.py),
read through a panel's perspective camera.

  python paint_scene.py <work folder> <place> [--camera panel] [--layers far,mid]

Leaves <camera>-<layer>.png beside the renders: `far` opaque with its sky, the
others see-through where nothing stands.
"""
import argparse
import importlib
import os
import sys
from dataclasses import replace

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import trailkit  # noqa: E402,F401
import cv2  # noqa: E402
import keeper_bands  # noqa: E402
import fog_brush  # noqa: E402
import halos  # noqa: E402
import numpy as np  # noqa: E402
import paint as trail  # noqa: E402
import smoke  # noqa: E402
import star_river  # noqa: E402
import thinning  # noqa: E402
from noise import mix, rgb  # noqa: E402
from PIL import Image  # noqa: E402

F = np.float32
# The pen's own idea of depth: it draws a line where depth jumps by so much,
# measured on a map whose rows lie evenly. In perspective a step of the same
# picture grows with distance, so depth is read against how far it is.
EVEN = 8.0


class PanelLayer(trail.Layer):
    def away(self, camera=None):
        """How far each point lies from us, in the layer's own units."""
        return self.true

    def for_the_pen(self):
        self.true = self.depth
        self.depth = np.where(self.depth > 0, EVEN * (1 + np.log(np.maximum(self.depth, 1e-3) / EVEN)) + 30, 0).astype(F)
        return self


def see_through(layer, sky):
    """The clouds alone: painted over black and over white, what differs is
    what shows between them."""
    on = lambda v: trail.paint_clouds(layer, sky, np.full((*layer.shape, 3), v, F))
    black, white = on(0.0), on(1.0)
    alpha = np.clip(1 - (white - black).mean(-1), 0, 1)
    return np.dstack([np.clip(black / np.maximum(alpha, 1e-3)[..., None], 0, 1), alpha])


def settled(layer, wide):
    """Thrown earth thins out into the ground it lies on over `wide` units,
    never with a rim."""
    there = (layer.kind > 0).astype(np.uint8)
    there[[0, -1], :] = there[:, [0, -1]] = 0
    inside = cv2.distanceTransform(there, cv2.DIST_L2, 5) / layer.scale
    ground = inside / wide + (layer.cloudy(9, 41, 3) - 0.5) * 0.9
    return np.where(layer.kind == trail.THING, 1.0, trail.smooth(0.0, 0.9, ground)).astype(F)


def skied(layer, sky, img, solid, box, sun=None, bank=None):
    """The sky behind a layer, all of it or but for a `box` (across from, to,
    rows from, to) left open; `sun`: its disc, as `with_sun` takes it; `bank`:
    the clouds before that sky. Gives the picture and what shows of it."""
    behind = trail.paint_sky(layer, sky)
    if bank is not None:
        behind = before_sky(starless(layer, sky, behind, bank), bank)
    whole = mix(with_sun(layer, behind, sun) if sun else behind, img, solid)
    if box is None:
        return whole, np.ones_like(solid)
    x0, x1, r0, r1 = box
    left, _, top, _ = layer.meta["window"]
    rows = np.arange(layer.shape[0]) / layer.scale + top
    cols = np.arange(layer.shape[1]) / layer.scale + left
    open_ = ((rows >= r0) & (rows <= r1))[:, None] & ((cols >= x0) & (cols <= x1))[None]
    # above an arch the box is sky again: open only what lies under a stone
    open_ &= np.cumsum(solid > 0.5, 0) > 0
    return whole, np.where(open_, solid, 1.0).astype(F)


FAR_OFF = 1e6


def shafted(layer, img, beam):
    """Light falling through the air, soft at its sides, thinner lower down,
    in a few strands."""
    top, foot, row, half, colour, strong = beam
    left, _, up, _ = layer.meta["window"]
    rows = (np.arange(layer.shape[0]) / layer.scale + up)[:, None]
    cols = (np.arange(layer.shape[1]) / layer.scale + left)[None]
    down = np.clip(rows / row, 0, 1)
    off = (cols - (top + (foot - top) * down)) / (half * (0.75 + 0.6 * down))
    strands = 0.80 + 0.20 * np.sin(off * 7.0 + 1.3) * np.sin(off * 3.1)
    lit = np.exp(-(off ** 2) * 1.6) * strands * (1 - 0.45 * down) * trail.smooth(row + 40, row - 40, rows)
    return 1 - (1 - img) * (1 - rgb(colour) * (strong * lit)[..., None])


def glare(layer, blaze):
    """A light too bright to look into: across, row, how wide, how high, its
    colour, how strong. Gives its tint and how much of it lies on each point."""
    unit, row, wide, high, colour, strong = blaze
    left, _, up, _ = layer.meta["window"]
    rows = (np.arange(layer.shape[0]) / layer.scale + up - row)[:, None]
    cols = (np.arange(layer.shape[1]) / layer.scale + left - unit)[None]
    off = np.hypot(cols / wide, rows / high)
    lit = 0.62 * np.exp(-(off ** 2) * 2.2) + 0.38 * np.exp(-off * 9.0)
    return rgb(colour), np.minimum(strong * lit, 1).astype(F)


def blazing(layer, img, blaze):
    """It spills over what stands round it."""
    tint, much = glare(layer, blaze)
    return (1 - (1 - img) * (1 - tint * much[..., None])).astype(F)


def before(layer, other):
    """Where a layer stands nearer to us than another of the same camera."""
    theirs = np.where(other.kind > 0, other.depth, np.inf)
    # The pen's line runs just outside a thing: there it is as far as the thing.
    mine = np.where(layer.kind > 0, layer.depth, FAR_OFF).astype(F)
    reach = 2 * round(3 * layer.scale) + 1
    mine = np.where(layer.kind > 0, mine, cv2.erode(mine, np.ones((reach, reach), np.uint8)))
    return (mine < theirs + 0.12).astype(F)  # what a thing sits on doesn't cut into it


def with_sun(layer, sky, sun):
    """A sky with the sun's own disc in it: across, row, how big, colour."""
    unit, row, big, colour = sun
    left, _, top, _ = layer.meta["window"]
    rows = np.arange(layer.shape[0], dtype=F)[:, None] / layer.scale + top - row
    cols = np.arange(layer.shape[1], dtype=F)[None] / layer.scale + left - unit
    off = np.hypot(rows, cols) - big
    disc = np.clip(0.5 - off * layer.scale / 2, 0, 1) + 0.45 * np.exp(-np.clip(off, 0, None) / (0.45 * big))
    return mix(sky, rgb(colour), np.clip(disc, 0, 1))


def changed(new, old, scale):
    """Where one picture of a place is not the same as another, a little past
    it, its edge soft: what is laid over the other to make it this one."""
    off = np.abs(cv2.GaussianBlur(new[..., :3], (0, 0), 1.2 * scale) - cv2.GaussianBlur(old[..., :3], (0, 0), 1.2 * scale)).max(-1)
    off = np.maximum(off, np.abs(new[..., 3] - old[..., 3])) > 0.035
    count, spots, stats, _ = cv2.connectedComponentsWithStats(off.astype(np.uint8), connectivity=8)
    big = stats[:, cv2.CC_STAT_AREA] > 90 * scale * scale  # a render's own noise makes specks
    big[0] = False
    grown = cv2.dilate(big[spots].astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (int(9 * scale) | 1,) * 2))
    return np.dstack([new[..., :3], new[..., 3] * cv2.GaussianBlur(grown.astype(F), (0, 0), 1.5 * scale)])


def shining(layer, air, img, name, place):
    """The lamps' glow in the air round them, on the layers in the place's BLOOM."""
    return trail.bloom(layer, air, img) if name in getattr(place, "BLOOM", ()) else img


def starless(layer, sky, behind, bank):
    """The painted sky without the stars a bank of cloud hides, also where
    its edge is thin."""
    hid = np.zeros(layer.shape, F)
    rows = min(len(hid), len(bank))
    hid[:rows] = bank[:rows, :, 3] > 0.03
    around = cv2.dilate(hid, np.ones((3, 3), np.uint8), iterations=round(7 * layer.scale))
    return mix(behind, trail.paint_sky(layer, replace(sky, stars=0)), cv2.GaussianBlur(around, (0, 0), layer.scale))


def before_sky(sky, bank):
    """The sky with a bank of cloud in it (the place's BACKED): another
    layer's picture, both from the panel's top left corner."""
    if bank.shape[1] != sky.shape[1]:
        raise SystemExit(f"paint_scene: the clouds are {bank.shape[1]} wide, the sky {sky.shape[1]}: render both at one scale and window")
    rows = min(len(sky), len(bank))
    out = sky.copy()
    out[:rows] = mix(sky[:rows], bank[:rows, :, :3], bank[:rows, :, 3])
    return out


def painted(layer, name, place, other=None, fogged=None, bank=None):
    """One layer's picture. `other` is the layer that stands in front of it
    in places (its place's BEHIND); `fogged`: its clouds of fog
    (fog_brush.py); `bank`: the clouds behind a far layer's land."""
    air, sky, settle = place.AIR.get(name), getattr(place, "SKIES", {}).get(name, place.SKY), place.SETTLE
    seen = before(layer, other) if other else 1.0
    if name == "clouds":
        return see_through(layer, sky)
    layer.for_the_pen()
    away = trail.haze(layer, air, None)
    if name in getattr(place, "CLEAR", {}):  # kinds the haze leaves alone: a moon far behind hazy hills
        away = away * ~np.isin(layer.kind, place.CLEAR[name])
    img = trail.light(layer, air)
    if air.sea:
        img, _ = trail.paint_sea(layer, air, img)
    img = mix(img, rgb(air.haze), away)
    if name in getattr(place, "BLAZE", {}):
        img = blazing(layer, img, place.BLAZE[name])
    if name in getattr(place, "THIN", {}) and not fogged:
        img = thinning.thinned(layer, img, place.THIN[name])
    ink = trail.pen(layer, air.pen) * (1 - np.clip(away * 1.1, 0, 0.8))
    solid = trail.melted(layer, air, trail.covered(layer, np.zeros(layer.shape, F)) * seen)  # as it was, unless the air says `melt`
    ink = ink * seen
    if name == "far":
        behind = trail.paint_sky(layer, sky)
        if bank is not None:
            behind = starless(layer, sky, behind, bank)
        if getattr(place, "RIVER", None):
            behind = star_river.flow(layer, behind, place.RIVER)
        if getattr(place, "BANDS", None):
            behind = keeper_bands.hang(layer, behind, place.BANDS)
        if bank is not None:
            behind = before_sky(behind, bank)
        if getattr(place, "SUN", None):
            behind = with_sun(layer, behind, place.SUN)
        if name in getattr(place, "BLAZE", {}):
            behind = blazing(layer, behind, place.BLAZE[name])
        whole = mix(behind, img, solid)
        if name in getattr(place, "SHAFT", {}):
            whole = shafted(layer, whole, place.SHAFT[name])
        whole = shining(layer, air, whole, name, place)
        if fogged:
            whole, _ = fogged.over(air, whole, solid)
            ink = ink * (1 - fogged.cover)
        return trail.finish(layer, air, whole, ink)
    img = shining(layer, air, img, name, place)
    if name in getattr(place, "SKIED", {}):
        img, shown = skied(layer, sky, img, solid, place.SKIED[name], getattr(place, "SUNS", {}).get(name), bank)
        if fogged:
            img, shown = fogged.over(air, img, shown)
            ink = ink * (1 - fogged.cover)
        return np.dstack([trail.finish(layer, air, img, ink), np.maximum(shown, ink * (solid > 0))])
    if name in settle:
        solid, ink = solid * settled(layer, settle[name]), ink * settled(layer, settle[name])
    if fogged:
        img, solid = fogged.over(air, img, solid)
        ink = ink * (1 - fogged.cover)
    out = np.dstack([trail.finish(layer, air, img, ink), np.maximum(solid, ink * (solid > 0))])
    return smoked(layer, out, place.SMOKE[name]) if name in getattr(place, "SMOKE", {}) else out


def smoked(layer, out, plumes):
    """Smoke from its chimneys, before whatever stands behind them."""
    colour, hides = smoke.puffs(layer, plumes)
    alpha = hides + out[..., 3] * (1 - hides)
    share = hides / np.maximum(alpha, 1e-4)
    return np.dstack([mix(out[..., :3], colour, share), alpha])


def only(layer, out, kinds):
    """The part of a picture that is of these kinds, its edge clean."""
    mine = np.isin(layer.kind, kinds).astype(np.uint8)
    mine = cv2.morphologyEx(mine, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
    return np.dstack([out[..., :3], np.minimum(out[..., 3], cv2.GaussianBlur(mine.astype(F), (0, 0), 0.6 * layer.scale))])


def save(out, path):
    Image.fromarray((np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8)).save(path)


def main():
    a = argparse.ArgumentParser()
    a.add_argument("work")
    a.add_argument("place")
    a.add_argument("--camera", default="panel")
    a.add_argument("--layers", default="far,clouds,mid,near")
    o = a.parse_args()
    place = importlib.import_module(o.place + ".air")
    rim = getattr(place, "SOFT_RIM", False)  # its clouds of fog take the light of what is behind their thin edge
    hued = lambda clouds: getattr(place, "HUED", {}).get(clouds, 0.0)  # how much of their light's own hue they keep
    for name in o.layers.split(","):
        of, kinds = getattr(place, "PART", {}).get(name, (name, None))
        layer, bank = PanelLayer(o.work, f"{o.camera}-{of}"), None
        backed = getattr(place, "BACKED", {}).get(of)
        if backed:
            far_off = PanelLayer(o.work, f"{o.camera}-{backed}")
            bank = painted(far_off, backed, place, fogged=fog_brush.read(far_off, os.path.join(o.work, f"{o.camera}-{backed}"), None, rim=rim, hued=hued(backed)))
        front = getattr(place, "BEHIND", {}).get(name)
        other = PanelLayer(o.work, f"{o.camera}-{front}") if front else None
        lies = None if of in getattr(place, "UPRIGHT", ()) else importlib.import_module(o.place + ".views").VIEWS[o.camera]
        fogged = fog_brush.read(layer, os.path.join(o.work, f"{o.camera}-{of}"), lies, shine=getattr(place, "SHINE", {}).get(of), rim=rim, hued=hued(of))
        out, under = painted(layer, of, place, other, fogged, bank), getattr(place, "CHANGED", {}).get(name)
        if under:
            out = changed(out, painted(PanelLayer(o.work, f"{o.camera}-{under}"), under, place), layer.scale)
        if kinds:
            out = only(layer, out, kinds)
        if name in getattr(place, "DAZZLE", {}):  # a BLAZE that fills the open air too
            out = halos.over(out, *glare(layer, place.DAZZLE[name]))
        if name in getattr(place, "HALOS", {}):
            out = halos.shone(layer, out, place.HALOS[name])
        save(out, os.path.join(o.work, f"{o.camera}-{name}.png"))
        print("painted", name, layer.shape, flush=True)


if __name__ == "__main__":
    main()
