"""What lies where on the Plaza's map: how far a point is from the paths, the
square, the track, the pond. All in the game's px, over whole arrays."""
import numpy as np

F = np.float32


def oval(x, y, cx, cy, rx, ry):
    """1 on the oval's line, less inside it."""
    return np.hypot((x - cx) / rx, (y - cy) / ry)


def segment(x, y, a, b):
    vx, vy = b[0] - a[0], b[1] - a[1]
    t = np.clip(((x - a[0]) * vx + (y - a[1]) * vy) / max(vx * vx + vy * vy, 1e-6), 0, 1)
    return np.hypot(x - a[0] - vx * t, y - a[1] - vy * t)


class Map:
    def __init__(self, layout):
        self.layout = layout

    def square(self, x, y):
        """How far from the square's middle, in the px its long side is measured in."""
        s = self.layout["square"]
        return oval(x, y, s["x"], s["y"], s["rx"], s["ry"]) * s["rx"]

    def path(self, x, y):
        """Px to the edge of the nearest path or landing; below 0 on it."""
        gap = np.full(np.shape(x), 1e4, F)
        for p in self.layout["paths"]:
            for a, b in zip(p["pts"], p["pts"][1:]):
                gap = np.minimum(gap, segment(x, y, a, b) - p["w"] / 2)
        for l in self.layout["landings"]:
            gap = np.minimum(gap, (oval(x, y, l["x"], l["y"], l["rx"], l["ry"]) - 1) * l["ry"])
        return gap

    def track(self, x, y):
        """Px outside the lane's outer edge, and px inside its inner edge;
        both below 0 on the lane."""
        t = self.layout["track"]
        out = (oval(x, y, t["cx"], t["cy"], *t["ro"]) - 1) * t["ro"][1]
        inner = (1 - oval(x, y, t["cx"], t["cy"], *t["ri"])) * t["ri"][1]
        return out, inner

    def pond(self, x, y):
        """Px from the water's edge; below 0 on the water."""
        p = self.layout["pond"]
        return (oval(x, y, p["x"], p["y"], p["rx"], p["ry"]) - 1) * p["ry"]

    def pitch(self, x, y):
        """Px from the ball pitch; below 0 on it."""
        p = self.layout["pitch"]
        return np.maximum.reduce([p["x0"] - x, x - p["x1"], p["y0"] - y, y - p["y1"]])

    def meadow(self, x, y):
        """Px from the nearest thing that is not grass; below 0 where none grows."""
        out, inner = self.track(x, y)
        lane = np.maximum(out, inner) - 9   # the curb on either side is 8 wide
        s = self.layout["square"]
        kerb = (self.square(x, y) - s["rx"] - 12) * s["ry"] / s["rx"]
        return np.minimum.reduce([self.path(x, y), lane, kerb, self.pond(x, y) - 14])

    def built(self, x, y):
        """Px of ground to the nearest built edge that must read as one clean
        line: the track's two curbs and the square's kerb."""
        out, inner = self.track(x, y)
        s = self.layout["square"]
        kerb = (self.square(x, y) - s["rx"] - 12) * s["ry"] / s["rx"]
        return np.minimum(np.where(inner > 0, inner - 8, np.abs(out - 8)), np.abs(kerb))

    def feet(self):
        """Everything that stands still, as (x, y, how far its foot reaches)."""
        l = self.layout
        return ([(t["x"], t["y"], 26) for t in l["trees"]] + [(b["x"], b["y"], b["size"] / 2) for b in l["bushes"] + l["rocks"]]
                + [(b["x"], b["y"], 40) for b in l["benches"]] + [(p["x"], p["y"], 10) for p in l["lamps"]] + [(l["board"]["x"], l["board"]["y"], 66)])
