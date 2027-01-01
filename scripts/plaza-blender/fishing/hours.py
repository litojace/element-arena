"""The close-up's two hours: the light each is rendered in and how it is
painted over. Both lights stand upper right, where the game hangs its sun and
its moon (LIGHT in apps/client/src/plaza/fight/scene-frame.ts)."""
from dataclasses import dataclass

import plazakit  # noqa: F401
from paint import Air, Sky

NOWHERE = (0, -9999, 1)  # the game lays the sun's and the moon's glow itself


@dataclass(frozen=True)
class Hour:
    sun: tuple      # its way, its strength, its color
    sky: tuple      # the color and strength of the light from all around
    water: tuple    # the water's body, by the row of the picture it lies on
    deep: str       # where it drifts darker
    net: tuple      # the light gathered on the sand at your feet, how strong
    air: Air        # haze, pen and tints
    above: Sky      # the sky itself
    deepest: str    # the far bank's darkest shade
    petals: float   # how much of a lily flower's color shows in its shade
    cloud_sun: tuple  # the same light on the strip of clouds: way, strength, color
    cloud_sky: tuple
    clouds: tuple   # their shade, body and light
    cloud_tones: tuple  # which of their points (of a hundred) take each


HOURS = {
    "day": Hour(
        sun=((-0.52, 0.46, -0.72), 3.4, "#fff0cf"),
        sky=("#c3daf2", 1.15),
        # The line is drawn over it: any paler where it crosses (rows 510 to
        # 620) and the line is lost, any darker over and under that and the
        # fish's shape is (tests/visual/plaza-fight-contrast.spec.ts).
        water=((345, "#3f8fae"), (430, "#2472a1"), (470, "#2676a5"), (515, "#1f70a4"), (600, "#1f6fa6"), (665, "#2d82b8"), (770, "#1d78a6"),
               (860, "#258ba8"), (980, "#4aaaad"), (1067, "#86c9b2")),
        deep="#14577f",
        net=("#e6fbf2", 0.30),
        # A warm sun, haze that pales the hills, a thin pen.
        air=Air(haze="#b7d3e2", near=14, far=60, least=0, most=0.78, lift="#050403", warm="#fff6e6",
                pen=0.75, sun=(0.08, 0.06, 0.01), shade=(0.01, 0.01, 0.04), rich=1.06, under=0.28, wander=0),
        above=Sky(colours=("#4f9fe0", "#76b7ea", "#a5d2ef", "#d6ebee"), bottom=300, glow="#fff3cf", glow_at=NOWHERE, cloud=()),
        deepest="#2f4038",
        petals=0.42,
        cloud_sun=((-0.55, 0.42, -0.72), 4.2, "#fff0d6"),
        cloud_sky=("#ccd5f0", 1.0),
        clouds=("#b7b7d4", "#f0e8e8", "#fffbf2"),
        cloud_tones=(1.5, 45, 99),
    ),
    "night": Hour(
        sun=((-0.52, 0.46, -0.72), 1.15, "#b4c8ff"),
        sky=("#4f68b0", 0.50),
        water=((345, "#20406c"), (430, "#1a3862"), (515, "#1c3e74"), (600, "#173a70"), (770, "#123468"), (900, "#183c70"), (1067, "#2a5080")),
        deep="#0f2b57",
        net=("#9db8ea", 0.07),
        air=Air(haze="#31456f", near=14, far=60, least=0, most=0.78, lift="#01030a", warm="#e2eaff",
                pen=0.75, sun=(0.02, 0.05, 0.12), shade=(0.0, 0.0, 0.02), rich=0.95, under=0.28, wander=0, ink=(0.03, 0.035, 0.08)),
        above=Sky(colours=("#131c48", "#1a2a60", "#24397a", "#3a5488"), bottom=300, glow="#5570b8", glow_at=NOWHERE, cloud=(), veil="#2b3d78", stars=260),
        deepest="#1a2745",
        petals=0.10,
        # The owner's night clouds (the issue #320, 31 Dec): dark, close to the
        # sky's own color, only their tops take a little of the moon.
        cloud_sun=((-0.50, 0.55, -0.66), 2.6, "#cfdcff"),
        cloud_sky=("#6f7fc0", 0.55),
        clouds=("#303c7a", "#4c5a9c", "#8794cf"),
        cloud_tones=(12, 74, 99.5),
    ),
}
