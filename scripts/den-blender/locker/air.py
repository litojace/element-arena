"""The Locker Room's air: clean and cool, its pen light."""
import comickit  # noqa: F401
from paint import Air, Sky

ROOM = Air(haze="#e4edf0", near=5.0, far=60.0, least=0.03, most=0.78, lift="#0c1016", warm="#fdfeff", pen=0.72,
           sun=(0.08, 0.06, 0.02), shade=(0.02, 0.01, 0.04), rich=1.0, ink=(0.10, 0.115, 0.16), under=0.30,
           wander=0.0)
SKY = Sky(colours=("#6fb4e8", "#93cbf0", "#bfe2f4", "#e8f2ea", "#fdf0d2"), bottom=250, glow="#fff3cf", glow_at=(150, 110, 210),
          cloud=("#c9dcec", "#f0f4f4", "#ffffff"), veil="#ffffff")
TOP_DIM = 0.13  # how much darker its ceiling and the top of its wall are painted (as the Clubhouse)
