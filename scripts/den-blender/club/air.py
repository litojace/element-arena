"""The Clubhouse's air: near and clear, its pen light, its colours a little
quiet, so that the party stands out before it."""
import comickit  # noqa: F401
from paint import Air, Sky

ROOM = Air(haze="#f6e6cc", near=5.0, far=60.0, least=0.03, most=0.78, lift="#120c10", warm="#fffcf8", pen=0.72,
           sun=(0.10, 0.07, 0.02), shade=(0.03, 0.01, 0.03), rich=1.0, ink=(0.165, 0.095, 0.075), under=0.30,
           wander=0.0)
SKY = Sky(colours=("#6fb4e8", "#93cbf0", "#bfe2f4", "#e8f2ea", "#fdf0d2"), bottom=250, glow="#fff3cf", glow_at=(150, 110, 210),
          cloud=("#c9dcec", "#f0f4f4", "#ffffff"), veil="#ffffff")
TOP_DIM = 0.13  # how much darker its ceiling and the top of its wall are painted (owner, 31 Dec: "Clubhouse B")
