"""Round paper lanterns with a candle in them, each hanging from a cord; and the
posts that hold some over a platform's light, behind its edge."""
import courtkit  # noqa: F401
from built import Built, at

from .tower import WALK

# x of each lantern, and which side of it its post stands on: over the two lamps
# of the far edge (lamps.py), and over its corners.
POSTS = (98, 1), (420, -1), (1180, 1), (1502, -1)
# Where the light of those at the corners falls, and as much at the near ones.
HUNG = (98, 92), (1502, 92), (98, 814), (1502, 814)
BEHIND, HIGH, ARM = -9, 62, 17     # how far behind the edge (y); drawn px; how far the arm reaches


def hang(s, x, y, up, r, cord, metal, paper):
    """One in the piece `s`: where its cord is tied (`up`: drawn px) and half as
    wide as it is; its three materials."""
    s.use(cord).rod([(x, y, up), (x, y, up - 4)], 0.6, 5)
    s.use(metal).round(x, y, [(0, up - 3.4), (r * 0.5, up - 4), (r * 0.5, up - 5.4), (0, up - 5.4)], n=14)
    s.use(paper).round(x, y, [(r * 0.45, up - 5.2), (r * 0.9, up - 5 - r * 0.45), (r, up - 5 - r * 0.9), (r * 0.9, up - 5 - r * 1.35), (r * 0.45, up - 5 - r * 1.8)], n=20, smooth=True)
    s.use(metal).round(x, y, [(0, up - 5 - r * 1.75), (r * 0.5, up - 5 - r * 1.75), (r * 0.5, up - 6.6 - r * 1.75), (0, up - 6.6 - r * 1.75)], n=14)


def posts(wood, metal, cord, paper, r=11):
    """They stand on the walk below, behind the edge, where nobody walks."""
    s = Built("posts")
    for x, side in POSTS:
        a = x + side * ARM
        s.use(wood).rod([(a, BEHIND, WALK), (a, BEHIND, HIGH)], 2.7, 8)
        s.use(metal).ball(at(a, BEHIND, HIGH + 1.5), 0.036, n=2)
        s.use(wood).rod([(a + side * 5, BEHIND, HIGH - 7), (x - side * 3, BEHIND, HIGH - 7)], 1.8, 6)
        s.rod([(a, BEHIND, HIGH - 19), (a - side * 10, BEHIND, HIGH - 8)], 1.4, 6)
        hang(s, x, BEHIND, HIGH - 8, r, cord, metal, paper)
    s.done()
