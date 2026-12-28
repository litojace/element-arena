/**
 * The bubble at a sleeper's nose: clear, with a thin rim, a soft shine on
 * the dusk sun's side and a glint. It hangs from its neck, at its upper left,
 * where the nose is; the comic swells and shrinks it from there.
 */
import { css, hex, pen, type Ctx } from "./brush";
import { HEIGHTS } from "./heights-light";

/** Painted in a box of 60 by 60. */
export function sleepBubble(c: Ctx) {
  const x = 33,
    y = 33,
    r = 22;
  const film = c.createRadialGradient(x - 6, y - 7, 3, x, y, r);
  film.addColorStop(0, "rgba(255,255,255,0.16)");
  film.addColorStop(0.7, "rgba(226,214,255,0.3)");
  film.addColorStop(1, "rgba(246,236,255,0.72)");
  c.beginPath();
  // Round, drawn to a small neck at the nose.
  c.arc(x, y, r, Math.PI * 1.36, Math.PI * 1.14);
  c.quadraticCurveTo(x - 21, y - 16, 7, 7);
  c.quadraticCurveTo(x - 16, y - 21, x - r * 0.426, y - r * 0.905);
  c.closePath();
  c.fillStyle = film;
  c.fill();
  c.lineJoin = "round";
  c.lineWidth = pen(2.6);
  c.strokeStyle = css(HEIGHTS.plumDeep, 0.85);
  c.stroke();
  // The light along its left side, and the glint.
  c.beginPath();
  c.arc(x, y, r * 0.72, Math.PI * 0.72, Math.PI * 1.08);
  c.lineWidth = pen(4.6);
  c.lineCap = "round";
  c.strokeStyle = css(hex("#ffffff"), 0.92);
  c.stroke();
  c.beginPath();
  c.arc(x + 9, y - 10, 2.6, 0, Math.PI * 2);
  c.fillStyle = css(hex("#ffffff"), 0.8);
  c.fill();
}
