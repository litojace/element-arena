"""The air at sunset: peach low down, violet above."""
from paint import Air, Sky

_DUSK = dict(lift="#0c0410", warm="#ffecd6", sun=(0.26, 0.13, 0.01), shade=(0.03, 0.0, 0.07), rich=1.0, ink=(0.115, 0.060, 0.090))
AIR = {"mid": Air(haze="#eab49c", near=11.0, far=75.0, least=0.04, most=0.52, pen=0.85, **_DUSK),
       "far": Air(haze="#d99aa8", near=16.0, far=58.0, least=0.30, most=0.78, pen=0.6, **_DUSK)}
SKY = Sky(colours=("#6a6cae", "#9a82ba", "#d79ab0", "#f8b48c", "#ffd698"), bottom=490, glow="#ffe3a0", glow_at=(770, 392, 620),
          cloud=("#9a7cb4", "#eba6a6", "#ffdcae"), veil="#ffc4a8", stars=0)
SUN = (770, 392, 62, "#fff3cf")
SETTLE = {}
