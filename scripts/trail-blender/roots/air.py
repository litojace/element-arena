"""The finale's air: a deep blue night over the Vale, blue haze under it."""
from camera import FAR, GROUND
from paint import Air, Sky

CAMERAS = {"ground": GROUND, "far": FAR}
NIGHT = dict(lift="#04040c", sun=(0.05, 0.07, 0.16), shade=(0.0, 0.0, 0.05), rich=1.12, ink=(0.040, 0.030, 0.065))
AIR = {
    "ground": Air(haze="#35426f", near=4.4, far=13.0, least=0.0, most=0.62, bloom=0.85, warm="#eef0ff", **NIGHT),
    "far": Air(haze="#3d4a90", near=0.0, far=17.0, least=0.16, most=0.74, pen=0.5, bloom=0.7, warm="#bccaff", **NIGHT),
}
SKY = {"sky": Sky(colours=("#0f1740", "#17235c", "#24357c", "#3d53a0", "#6478bc"), bottom=330, glow="#a9bcf4", glow_at=(772, 78, 150),
                  cloud=("#27346c", "#4a5a9c", "#8a9ad4"), veil="#5468b0", stars=430)}
