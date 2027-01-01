"""The Rooftop's air: a clear night over a warm, hazy city."""
import comickit  # noqa: F401
from paint import Air, Sky

ROOM = Air(haze="#7a5fa6", near=30.0, far=190.0, least=0.0, most=0.62, lift="#14102a", warm="#fff1dc", pen=0.72,
           sun=(0.07, 0.05, 0.03), shade=(0.02, 0.01, 0.06), rich=1.05, bloom=0.5, ink=(0.095, 0.070, 0.150), under=0.28,
           wander=0.0)
SKY = Sky(colours=("#12143a", "#1f2160", "#3a327f", "#74508f", "#d98a86"), bottom=420, glow="#f6e6c8", glow_at=(588, 206, 105),
          cloud=("#5a4f95", "#7a68ac", "#a78cc0"), veil="#8f86d8", veils=0.0, drift=0.0, stars=320, stars_from=-300)
# drift=0: the sky and the wall are two pictures of it, which must meet without a seam
TOP_DIM = 0.0  # the night above is darker than the Clubhouse's ceiling as it is
