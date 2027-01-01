"""No air on the moon: a dark sky of stars, light and shade as they are."""
from paint import Air, Sky

AIR = {"moon": Air(haze="#30285c", near=900.0, far=9000.0, least=0.0, most=0.1, lift="#04030a", warm="#fff8ea", pen=0.75,
                   sun=(0.10, 0.08, 0.03), shade=(0.02, 0.01, 0.07), rich=1.0, ink=(0.10, 0.07, 0.12))}
SKY = Sky(colours=("#12123a", "#1c1b50", "#2a2766", "#3a3478", "#463d86"), bottom=520, glow="#7468b8", glow_at=(1700, 480, 260),
          cloud=("#1c1b50", "#2a2766", "#3a3478"), veil="#1c1b50", stars=900)
SKIED = {"moon": None}
SETTLE = {}
