"""The breaker cut through, from the sand before it, up its face, round under
the lip, over the crest and down its back. Each moment of its life is eleven
points (ahead, high) in shares of its height; what is between is one curve, so
a place on it is the same water from one moment to the next."""
import numpy as np
from scipy.interpolate import CubicSpline, PchipInterpolator

#        toe         face: low, middle, high      under the lip  its tip     over it     crest       back                     its end
LIFE = {
    0.0: ((.95, 0), (.62, .05), (.42, .12), (.27, .18), (.16, .22), (.07, .245), (.0, .255), (-.10, .26), (-.50, .19), (-1.0, .07), (-1.6, 0)),
    1.0: ((.60, 0), (.34, .10), (.19, .30), (.11, .50), (.08, .64), (.06, .73), (.01, .775), (-.10, .78), (-.46, .56), (-.98, .20), (-1.6, 0)),
    2.0: ((.52, 0), (.19, .09), (.02, .33), (.03, .61), (.17, .79), (.34, .85), (.29, .93), (.05, 1.0), (-.42, .76), (-.98, .27), (-1.6, 0)),
    3.0: ((.56, 0), (.16, .05), (-.08, .28), (-.07, .60), (.20, .80), (.66, .55), (.60, .74), (.20, .98), (-.38, .79), (-.98, .29), (-1.6, 0)),
    4.0: ((.62, 0), (.22, .03), (-.05, .22), (-.05, .50), (.26, .71), (.88, .02), (.82, .40), (.32, .83), (-.34, .73), (-.98, .28), (-1.6, 0)),
    5.0: ((1.15, 0), (1.05, .08), (.92, .15), (.76, .22), (.60, .28), (.44, .33), (.24, .36), (.0, .37), (-.45, .31), (-1.0, .14), (-1.6, 0)),
    6.0: ((1.75, 0), (1.55, .018), (1.3, .026), (1.05, .03), (.8, .032), (.55, .034), (.3, .035), (.0, .035), (-.5, .03), (-1.0, .018), (-1.6, 0)),
}
AGES = np.array(sorted(LIFE))
_POINTS = PchipInterpolator(AGES, np.array([LIFE[a] for a in AGES]))
# How far along the curve each of the eleven lies: the same at every age.
PARTS = np.array([0, .11, .22, .33, .42, .52, .58, .66, .78, .90, 1.0])
LIP, CREST = PARTS[5], PARTS[7]


def cut(ages, v):
    """Ahead and high, for each age (n,) at each part of the curve v (m,)."""
    points = _POINTS(np.clip(ages, 0, AGES[-1]))  # n, 11, 2
    return np.moveaxis(CubicSpline(PARTS, points, axis=1)(v), -1, 0)  # 2, n, m
