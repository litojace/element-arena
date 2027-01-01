"""Through the telescope: a very long lens, so the moon looks as round as it
does from here."""
from panel_camera import PanelCamera

PANEL = PanelCamera(focal=17400.0)
VIEWS = {"panel": PANEL}
