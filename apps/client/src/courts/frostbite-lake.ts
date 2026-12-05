import type { CourtArt } from "./types";

/** Frostbite Lake: placeholder, replaced by the full art. */
export const FROSTBITE_LAKE: CourtArt = {
  floor(c) {
    c.fillStyle = "#e6eef6";
    c.fillRect(0, 0, 1600, 900);
    c.fillStyle = "#bfe3f6";
    c.beginPath();
    c.arc(800, 450, 150, 0, Math.PI * 2);
    c.fill();
  },
  block(c, f) {
    c.fillStyle = "#9cc4e0";
    c.fillRect(f.x, f.y, f.w, f.h);
  },
  stands(c) {
    c.fillStyle = "#dfe8f1";
    c.fillRect(0, -400, 1600, 400);
  },
  apron(c) {
    c.fillStyle = "#dfe8f1";
    c.fillRect(0, 900, 1600, 400);
  },
  beyond(c) {
    c.fillStyle = "#9db6cf";
    c.fillRect(0, -1200, 1600, 800);
  },
  surround(c) {
    c.fillStyle = "#c9d8e8";
    c.fillRect(0, 0, 4000, 4000);
  },
};
