"""The Snow Cabin's air: a warm room on a clear winter night."""
import comickit  # noqa: F401
from paint import Air, Sky

ROOM = Air(haze="#6d7fb8", near=40.0, far=700.0, least=0.0, most=0.55, lift="#150b0a", warm="#fff1dc", pen=0.72,
           sun=(0.09, 0.05, 0.01), shade=(0.02, 0.01, 0.03), rich=1.0, ink=(0.140, 0.080, 0.065), under=0.30,
           wander=0.0)
SKY = Sky(colours=("#1d2a5e", "#2a3a78", "#46529a", "#7a74b4", "#c49bbd"), bottom=330, glow="#f3d9e0", glow_at=(1056, 196, 60),
          cloud=("#8f8fc0", "#b9b0d6", "#d9cfe6"), veil="#cfc6ea")
TOP_DIM = 0.13  # how much darker its ceiling and the top of its wall are painted (as the Clubhouse)
