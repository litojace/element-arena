"""The arena's own floor, as fine as the poster's low camera needs it: finest
where it is near."""
import courtkit  # noqa: F401

import sand


def lay(court, layout, window, step, dressed=False):
    crevice = getattr(court, "CREVICE", sand.CREVICE)
    return sand.lay(lambda x, y: court.lie(x, y, layout, dressed), window, step, crevice)
