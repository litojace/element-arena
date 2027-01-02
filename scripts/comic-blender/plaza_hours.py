"""The Plaza's two hours in the story: the evening that ends chapter 4 and the
finale, and chapter 5's dead of night. Colors are the comic's own
(scenery/paint/heights-light.ts DUSK)."""
from dataclasses import replace

from hour import HORIZON, Hour, airs
from paint import Sky

# (Their far hills are built a tenth as large and as near: gardens_far.SMALL.)

_NEAR, _FAR = airs("#c08fb0", 0.34, lift="#0d0714", warm="#fff0e2", sun=(0.14, 0.08, 0.01), shade=(0.02, 0.01, 0.07), rich=1.08, ink=(0.090, 0.050, 0.085), bloom=0.75, wander=0.0)
EVENING = Hour(
    sky=Sky(colours=("#3b3383", "#5f4b9c", "#a06cae", "#e0939f", "#ffbd88", "#ffd79a"), bottom=HORIZON, glow="#ffdf9e", glow_at=(300, 470, 640),
            cloud=("#8b6cae", "#dd98ac", "#ffd3a6"), veil="#e8a2a0", stars=150),
    near=_NEAR, far=replace(_FAR, near=1.4, far=6.0, least=0.38, most=0.78), fill=("#b2a2ea", 0.80), sun=((0.80, 0.44, -0.44), 3.0, "#ffc890", 0.06), lit=True)

_NEAR, _FAR = airs("#40528f", 0.40, lift="#060a1c", warm="#f2f2ff", sun=(0.05, 0.05, 0.09), shade=(0.0, 0.01, 0.05), rich=1.04, ink=(0.040, 0.034, 0.080), bloom=0.9, wander=0.0)
NIGHT = Hour(
    sky=Sky(colours=("#0a1030", "#101a42", "#1b2a5a", "#293a70", "#3a4b82"), bottom=HORIZON + 10, glow="#5a70b0", glow_at=(2268, 153, 520),
            cloud=("#1c2852", "#2b3a6c", "#4e5f98"), veil="#26356a", stars=340),
    near=_NEAR, far=replace(_FAR, near=1.4, far=6.0, least=0.34, most=0.74), fill=("#6f80d0", 0.30), sun=((-0.50, 0.42, -0.74), 0.70, "#bccbff", 0.05), lit=True)
