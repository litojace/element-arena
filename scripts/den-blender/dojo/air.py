"""The Dojo's air: warm wood and paper on a clear spring morning."""
import comickit  # noqa: F401
from paint import Air, Sky

ROOM = Air(haze="#dcebf0", near=12.0, far=95.0, least=0.0, most=0.62, lift="#130a08", warm="#fffaf0", pen=0.72,
           sun=(0.10, 0.07, 0.02), shade=(0.03, 0.01, 0.02), rich=1.0, ink=(0.150, 0.085, 0.060), under=0.30,
           wander=0.0)
SKY = Sky(colours=("#6fb4e8", "#93cbf0", "#bfe2f4", "#e8f2ea", "#fdf0d2"), bottom=400, glow="#fff3cf", glow_at=(150, 110, 210),
          cloud=("#c9dcec", "#f0f4f4", "#ffffff"), veil="#ffffff")
TOP_DIM = 0.13  # how much darker its ceiling and the top of its wall are painted (as the Clubhouse)
