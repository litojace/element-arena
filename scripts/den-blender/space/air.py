"""The Space Deck's air: clear and cool, its pen light."""
import comickit  # noqa: F401
from paint import Air, Sky

ROOM = Air(haze="#8f9bd0", near=8.0, far=80.0, least=0.0, most=0.5, lift="#10132a", warm="#f6fbff", pen=0.72,
           sun=(0.05, 0.05, 0.05), shade=(0.01, 0.01, 0.06), rich=1.04, bloom=0.35, ink=(0.085, 0.080, 0.160), under=0.28,
           wander=0.0)
# Nothing shows it: each porthole has its own piece of space (outside.py).
SKY = Sky(colours=("#0a0b22", "#0a0b22"), bottom=420, glow="#0a0b22", glow_at=(800, 200, 10), cloud=("#0a0b22", "#0a0b22", "#0a0b22"), veils=0.0)
TOP_DIM = 0.08  # its ceiling and the top of its wall, for the top bar
