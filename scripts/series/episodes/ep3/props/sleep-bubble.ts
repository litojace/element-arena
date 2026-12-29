/** The bubble at a sleeper's nose, `k` of its size: thin, with the light and
 *  a little of the fire in it. */
import type { DrawsOn } from "../cast/roof-actors";

const RADIUS = 6.2;
/** From its neck in rig units: the nose, seen from the front. */
export const sleepBubble =
  (nose: { x: number; up: number }, k = 1): DrawsOn =>
  ({ c, studio, p }) => {
    const neck = studio.figures.joint(p.id, "head"),
      unit = studio.sizeOf(p),
      r = RADIUS * k;
    c.save();
    c.translate(p.x + neck.x * unit, p.y + neck.y * unit);
    c.rotate(neck.turn + (p.turn ?? 0));
    c.scale(unit, unit);
    c.translate(nose.x + r * 0.72, -nose.up + r * 0.72);
    const film = c.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.2, 0, 0, r);
    film.addColorStop(0, "rgba(255, 255, 255, .22)");
    film.addColorStop(0.7, "rgba(190, 226, 255, .34)");
    film.addColorStop(1, "rgba(226, 244, 255, .75)");
    c.fillStyle = film;
    c.beginPath();
    c.arc(0, 0, r, 0, 7);
    c.fill();
    c.strokeStyle = "#4d6d96";
    c.lineWidth = 0.75;
    c.stroke();
    c.lineCap = "round";
    c.strokeStyle = "rgba(255, 255, 255, .95)";
    c.lineWidth = 1.2;
    c.beginPath();
    c.arc(0, 0, r * 0.68, Math.PI * 1.05, Math.PI * 1.45);
    c.stroke();
    c.strokeStyle = "rgba(255, 186, 110, .8)";
    c.lineWidth = 0.9;
    c.beginPath();
    c.arc(0, 0, r * 0.74, Math.PI * 0.1, Math.PI * 0.42);
    c.stroke();
    c.restore();
  };
