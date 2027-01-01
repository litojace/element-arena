"""The draft's first colors: honey sand for what is built, cooler wet sand for
the floor, so that Crabalot's own castle stands out on it."""
import courtkit  # noqa: F401
import kit

FLOOR, FLOOR_DAMP = "#94866e", "#8a7f6b"
BEACH, BEACH_DAMP = "#c9b083", "#ae9a76"
POOL, SEA, WAVE_TOP, FOAM = "#5fa9a8", "#2f9d9c", "#8fe0cf", "#f4f9f2"
SKY_LOW, SKY_HIGH = "#d8eef0", "#7cc4e4"


def dry():
    return kit.hue("#dcbb7a", vary=0.03, mottle=0.10)


def shell():
    return kit.hue("#f3e3dc", vary=0, mottle=0.04)


def wood():
    return kit.timber("#9a6b47")


def toy():
    return kit.hue("#4f93d6", vary=0, mottle=0)


def flag():
    return kit.hue("#55b87a", vary=0, mottle=0)
