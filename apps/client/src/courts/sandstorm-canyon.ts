import type { CourtArt } from "./types";

/** Sandstorm Canyon: placeholder, replaced by the full art. */
export const SANDSTORM_CANYON: CourtArt = {
  floor(c, layout) {
    c.fillStyle = "#c98a55";
    c.fillRect(0, 0, 1600, 900);
    c.fillStyle = "rgba(240,200,140,0.5)";
    for (const h of layout.hazards)
      if (h.rect) c.fillRect(h.rect.x, h.rect.y, h.rect.w, h.rect.h);
  },
  block(c, f) {
    c.fillStyle = "#b4553a";
    c.fillRect(f.x, f.y, f.w, f.h);
  },
  stands(c) {
    c.fillStyle = "#8f3f24";
    c.fillRect(0, -400, 1600, 400);
  },
  apron(c) {
    c.fillStyle = "#8f3f24";
    c.fillRect(0, 900, 1600, 400);
  },
  beyond(c) {
    c.fillStyle = "#e8a070";
    c.fillRect(0, -1200, 1600, 800);
  },
  surround(c) {
    c.fillStyle = "#7a3b22";
    c.fillRect(0, 0, 4000, 4000);
  },
};
