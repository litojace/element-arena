"""A round paper lantern with a candle in it, hanging from a cord."""
import courtkit  # noqa: F401


def hang(s, x, y, up, r, cord, metal, paper):
    """One in the piece `s`: where its cord is tied (`up`: drawn px) and half as
    wide as it is; its three materials."""
    s.use(cord).rod([(x, y, up), (x, y, up - 4)], 0.6, 5)
    s.use(metal).round(x, y, [(0, up - 3.4), (r * 0.5, up - 4), (r * 0.5, up - 5.4), (0, up - 5.4)], n=14)
    s.use(paper).round(x, y, [(r * 0.45, up - 5.2), (r * 0.9, up - 5 - r * 0.45), (r, up - 5 - r * 0.9), (r * 0.9, up - 5 - r * 1.35), (r * 0.45, up - 5 - r * 1.8)], n=20, smooth=True)
    s.use(metal).round(x, y, [(0, up - 5 - r * 1.75), (r * 0.5, up - 5 - r * 1.75), (r * 0.5, up - 6.6 - r * 1.75), (0, up - 6.6 - r * 1.75)], n=14)
