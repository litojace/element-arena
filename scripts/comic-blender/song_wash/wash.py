"""The water of one moment: a sheet over the edge of the sea, as high as the
swells in it, clear where it is thin, white where it breaks."""
import numpy as np

import trailkit  # noqa: F401
import world_noise as wn
from noise import mix, rgb, smooth
from shallows_water import water
from standing import faces_of

from .stage import PANEL, SHORE, WASHES, WINDOW

F = np.float32
DEEP, BODY, GLOW, CLEAR = "#1f8fa9", "#3db3b6", "#bff0dc", "#8fdccb"
WHITE, FOAM_SHADE, WET = "#eef4ee", "#7fbccb", "#7a6744"
COMES_FROM = 3.4   # how far out a swell is first seen
UP_S, BACK_S = 0.62, 1.35  # how long its foam runs up the sand, and back
DRIES_S = 1.9      # the sand it wetted is dry again so long after


def over(under, col, cover):
    """Lay a colour that hides so much over what is there: (colour, cover)."""
    c, a = under
    out = cover + a * (1 - cover)
    return (col * cover[..., None] + c * (a * (1 - cover))[..., None]) / np.maximum(out, 1e-5)[..., None], out


def reach(t):
    """How far up the sand its front is at t seconds, of all it runs: thrown up
    it slows down, and slides back ever faster, as anything on a slope."""
    if t < UP_S:
        return 1 - (1 - t / UP_S) ** 2
    return 1 - min(1.0, (t - UP_S) / BACK_S) ** 1.7


def tongues(u, seed):
    """The front of a wash: round tongues side by side, of different lengths,
    with soft notches between them. 0.5 to about 1."""
    r = np.random.default_rng(seed)
    at, most = WINDOW[0] - 200.0, []
    while at < WINDOW[1] + 200:
        broad = r.uniform(90, 210)
        at += broad * 0.8
        most.append(r.uniform(0.74, 1.0) - 0.34 * ((u - at) / broad) ** 2)
        at += broad * 0.8
    soft = 0.045
    return np.maximum(soft * np.log(sum(np.exp(np.clip(m, -3, 2) / soft) for m in most)), 0.45)


def one(w, n, t, u, out):
    """A wash at t seconds from when it breaks: how high the water stands, its
    body's cover, its white, the white of its wash, the thin water's cover, how
    near the crest, and the wet it leaves. `out`: how far seaward of the still
    sea's edge each point is."""
    s = (u - w.middle) / w.half
    wide = np.clip(1 - np.abs(s) ** 2.6, 0, 1)
    lace = wn.at(u / 290 + 7 * n, out * 1.5, 0.30, 811 + n, 4) - 0.5
    fine = wn.at(u / 290 + 7 * n, out * 1.5, 0.10, 821 + n, 3) - 0.5

    # The swell: it comes in, stands up as it gets shallow, and falls.
    crest = max(0.0, -t) ** 0.9 * COMES_FROM - 0.12 + 0.55 * s ** 2 + 0.16 * (wn.at(s * 2, s * 0, 0.5, 831 + n, 2) - 0.5)
    grows = smooth(-0.95, -0.12, t) * smooth(0.36, 0.02, t)
    across = out - crest
    hump = np.where(across < 0, smooth(-0.34 - 0.10 * (t < 0), 0, across), smooth(1.15, 0, across)) * wide ** 0.8
    high = w.high * grows * hump * (0.72 + 0.56 * wn.at(u / 290, u * 0, 0.9, 835 + n, 2))
    body = smooth(0.06, 0.45, hump) * smooth(-0.95, -0.55, t) * smooth(0.30, 0.0, t)
    # White first along its crest, then all down its face.
    breaks = smooth(-0.42, 0.14, t)
    edge = 1.12 - 1.05 * breaks
    lip = smooth(edge - 0.10, edge + 0.12, hump + (lace * 0.9 + fine * 0.6) * (0.25 + 0.75 * breaks)) * smooth(0, 0.15, breaks) * smooth(0.06, 0.25, hump) * smooth(0.36, 0.12, t)
    flat = np.zeros_like(high)
    if t <= -0.02:
        return high, body, lip, flat, flat, hump, flat

    # The wash: a thin sheet with a rim of foam, in tongues.
    far = w.runs * wide ** 0.55 * tongues(u, 841 + n)
    now = np.where(t < UP_S + BACK_S, far * reach(t), 0.0)
    depth = out + now          # how far behind its front
    under = smooth(-0.01, 0.03, depth) * smooth(0.02, 0.10, wide)
    gone = smooth(UP_S + BACK_S + 0.25, UP_S + BACK_S - 0.45, t)
    thin = under * smooth(0.55, -0.10, out) * gone * 0.62
    flows = depth * 1.4        # the foam goes with the water
    lace = wn.at(u / 290 + 3 * n, flows, 0.26, 851 + n, 4) - 0.5
    fine = wn.at(u / 290 + 3 * n, flows, 0.08, 861 + n, 3) - 0.5
    spent = smooth(0.30, 1.35, t)
    rim_wide = (0.30 - 0.20 * spent) * (0.5 + 0.5 * wide)
    rim = under * smooth(1.0, 0.0, (depth - rim_wide) / 0.10 + 0.5 + (lace * 1.6 + fine) * 1.4)
    open_ = under * smooth(0.10 - 0.055 * spent, 0.02, np.abs(lace * 1.1 + fine * 0.5)) * smooth(1.9 - 0.7 * spent, 0.2, depth) * smooth(0.9, 0.1, out)
    white = np.maximum(rim, open_ * (1 - 0.45 * spent)) * smooth(0.0, 0.10, t) * gone
    top = far if t > UP_S else far * reach(t)
    since = max(0.0, t - UP_S)
    wet = smooth(-0.02, 0.05, out + top) * smooth(0.25, 0.0, out) * smooth(0.02, 0.10, wide) * smooth(UP_S + DRIES_S, UP_S + 0.5, since + UP_S) * 0.42
    # Flat water: its rim swells softly, or each tongue would read as a slab.
    high = high + 0.016 * smooth(0.0, 0.30, depth) * smooth(0.02, 0.30, wide) * smooth(0.5, 0.0, out) * gone + 0.006 * white * smooth(0.02, 0.12, depth)
    return high, body, lip, white, np.maximum(thin, 0), hump, wet


def build(ms):
    u = np.linspace(WINDOW[0], WINDOW[1], 1100, dtype=F)
    # Even steps out at sea, for the swells' faces; even rows up the sand.
    away = np.concatenate([np.linspace(13.8, SHORE + 0.05, 320), PANEL.away_at(np.linspace(715, 846, 230))]).astype(F)
    U, A = np.meshgrid(u, away, indexing="ij")
    shore = SHORE + 0.16 * (wn.at(U / 300, U * 0, 1.3, 801, 3) - 0.5)
    out = A - shore
    washes = [one(w, n, (ms - w.breaks) / 1000, U, out) for n, w in enumerate(WASHES)]
    high = np.maximum.reduce([it[0] for it in washes])
    wet = np.maximum.reduce([it[6] for it in washes])
    done = over((np.full((*U.shape, 3), 0.5, F), np.zeros(U.shape, F)), rgb(WET), wet)
    # Foam tumbles in rolls, one over the next, each bright on top and blue
    # under it; they come down with the wave, and fine lace breaks them up.
    falls = out * 2.2 + high * 6 - ms / 1000 * 1.1
    heaps = wn.at(U / 290, falls, 0.42, 871, 3) + 0.45 * (wn.at(U / 290, falls, 0.12, 872, 3) - 0.5)
    foam = mix(rgb(FOAM_SHADE), rgb(WHITE), smooth(0.36, 0.60, heaps))
    for _, body, lip, white, thin, hump, _ in washes:
        done = over(done, mix(rgb(CLEAR), rgb(BODY), smooth(0.0, 0.5, out)), thin)
        tint = mix(rgb(BODY), rgb(DEEP), smooth(0.75, 0.15, hump) * 0.8)
        tint = mix(tint, rgb(GLOW), smooth(0.62, 0.95, hump) * 0.55)
        done = over(done, tint, body * 0.92)
        done = over(done, foam, lip * 0.97)
        done = over(done, mix(foam, rgb(WHITE), 0.5), white * 0.97)
    col, cover = done
    x, y = PANEL.spot(U, A)
    p = np.stack([x, y, high + 0.004], -1)
    return water.stand("wash", p.reshape(-1, 3), faces_of(U.shape), col.reshape(-1, 3), cover.ravel())
