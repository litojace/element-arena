"""The Beach Hut's air: a bright morning by the sea."""
import comickit  # noqa: F401
from paint import Air, Sky

ROOM = Air(haze="#cfeaf4", near=60.0, far=900.0, least=0.0, most=0.66, lift="#130a08", warm="#fffaf0", pen=0.72,
           sun=(0.10, 0.07, 0.02), shade=(0.03, 0.01, 0.02), rich=1.0, ink=(0.150, 0.085, 0.060), under=0.30,
           wander=0.0)
SKY = Sky(colours=("#2f8edb", "#3b99e0", "#5cb2ea", "#94d3f4", "#e9f5ee"), bottom=372, glow="#fff6d6", glow_at=(60, 40, 230),
          cloud=("#c9dcec", "#f0f4f4", "#ffffff"), veil="#ffffff")
TOP_DIM = 0.13  # how much darker its ceiling and the top of its wall are painted (as the Clubhouse)
