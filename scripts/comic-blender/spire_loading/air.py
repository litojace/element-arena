"""The comic's air before the Spire, its sky fitted to the taller frame."""
from dataclasses import replace

from spire_view.air import AIR as COMIC
from spire_view.air import SETTLE  # noqa: F401
from spire_view.air import SKY as COMIC_SKY
from trails_end.air import AIR as VALE

from .views import BACK, here

AIR = {**COMIC, "clouds_low": VALE["cumulus"]}
SKY = replace(COMIC_SKY, bottom=here(0, COMIC_SKY.bottom)[1], glow_at=(*here(*COMIC_SKY.glow_at[:2]), COMIC_SKY.glow_at[2] * BACK))
BACKED = {"far": "clouds_low"}
UPRIGHT = ("clouds_low",)
SOFT_RIM = True
