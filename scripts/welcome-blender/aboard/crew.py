"""Who is always aboard, as shapes the camera doesn't see: they lay the crew's
own shade on the boards. Whoever leaves the sign-in screen (crew.ts `signIn`)
is not here, or its shade would stay behind."""
import comickit  # noqa: F401
import kit
from kinds import THING
from measure import Place

from . import paints
from .hull import HIGH


def stands(crew):
    for one in crew:
        p = Place(one["x"], one["up"], HIGH if one["up"] > 140 else 0.0)
        s, k = p.shape("crew", 51, 1.0), one["size"]
        s.use(paints.flat("#b9a0b0"))
        s.ball((0, 0, 22 * k), 26 * k, (1, 1, 0.86), 3)
        s.ball((0, 0, 82 * k), 42 * k, (1, 0.9, 0.86), 3)
        kit.stand(s.mesh(), (0, 0, 0), index=THING)
