import type { CourtArt } from "./types";

/** Crystal Hollow: placeholder, replaced by the full art. */
export const CRYSTAL_HOLLOW: CourtArt = {
  floor(c) {
    c.fillStyle = "#3d3858";
    c.fillRect(0, 0, 1600, 900);
  },
  block(c, f) {
    c.fillStyle = "#6a5aa8";
    c.fillRect(f.x, f.y, f.w, f.h);
  },
  stands(c) {
    c.fillStyle = "#1c1830";
    c.fillRect(0, -400, 1600, 400);
  },
  apron(c) {
    c.fillStyle = "#1c1830";
    c.fillRect(0, 900, 1600, 400);
  },
  beyond(c) {
    c.fillStyle = "#120f20";
    c.fillRect(0, -1200, 1600, 800);
  },
  surround(c) {
    c.fillStyle = "#120f20";
    c.fillRect(0, 0, 4000, 4000);
  },
};
