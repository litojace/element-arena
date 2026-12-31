"""The sea-stone ruins of the Shallows as a comic panel needs them: columns by
where they show, and walls of cut blocks."""
import trailkit  # noqa: F401
import kit
from kit import hue
from kinds import THING
from shallows import props

from paved import lengths

DRUM, PLINTH = 0.315, 0.08  # the trail map's column (shallows/props.py)


def columns(camera, spots, level):
    """Broken columns: across, the row the ground or water stands round them
    on, how tall they show (the picture's units), how many stones."""
    for i, (u, row, tall, drums) in enumerate(spots):
        away = camera.away_at(row, level)
        size = tall * away / camera.focal / (DRUM * drums)
        x, y = camera.spot(u, away)
        core = kit.Shape(f"column-core-{i}").use(hue("#5d5650", worn=0, vary=0))  # no light between its stones
        core.lathe([(0.13, 0.05), (0.13, PLINTH + DRUM * drums - 0.12)], 16)
        kit.stand(core.mesh(), (x, y, level - PLINTH * size), size, index=THING)
        kit.stand(props.ruin_column(drums, i + 1), (x, y, level - PLINTH * size), size, 0.4 * i, index=THING)


def wall(s, x0, x1, y, foot, courses, high, thick, long, materials, whole=False):
    """Courses of blocks up from `foot`, their joints broken (`whole`: from
    just x0 to just x1)."""
    for j in range(courses):
        for a, b in lengths(s.rnd, x0, x1, long, (0.8, 1.2), whole):
            s.use(s.rnd.choice(materials))
            s.box(((a + b) / 2, y + s.rnd.uniform(-0.006, 0.006), foot + high * (j + 0.5)), (b - a - 0.014, thick, high - 0.012), 0.014)
