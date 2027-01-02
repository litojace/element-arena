/** The bubble at a sleeper's nose, `k` of its size: thin, with the light and
 *  a little of the fire in it. */
import type { DrawsOn } from "../cast/roof-actors";

const RADIUS = 6.2;
/** From its neck in rig units: the nose, seen from the front. */
type Nose = { x: number; up: number };
/** Pyranda's. */
export const AT_ITS_NOSE: Nose = { x: 1.5, up: 1 };
/** The pen in the middle of a bubble of that radius, in rig units. */
function penInBubble(
  { c, studio, p }: Parameters<DrawsOn>[0],
  nose: Nose,
  r: number,
) {
  const neck = studio.figures.joint(p.id, "head"),
    unit = studio.sizeOf(p);
  c.translate(p.x + neck.x * unit, p.y + neck.y * unit);
  c.rotate(neck.turn + (p.turn ?? 0));
  c.scale(unit, unit);
  c.translate(nose.x + r * 0.72, -nose.up + r * 0.72);
}
export const sleepBubble =
  (nose: Nose, k = 1): DrawsOn =>
  (on) => {
    const { c } = on,
      r = RADIUS * k;
    c.save();
    penInBubble(on, nose, r);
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
/** So many pieces of its film fly off, each so long a share of its part of the
 *  ring at first. */
const PIECES = 7,
  PIECE = 0.62,
  /** How much wider the ring is at the end. */
  FLIES = 0.55;
/** The moment it bursts, `done` of the way (0 to 1): its film tears into short
 *  pieces that fly outward, shrink and fade. `k`: its size as it burst. */
export const burstBubble =
  (nose: Nose, k: number, done: number): DrawsOn =>
  (on) => {
    const { c } = on,
      r = RADIUS * k,
      part = (2 * Math.PI) / PIECES,
      long = part * PIECE * (1 - 0.7 * done);
    c.save();
    penInBubble(on, nose, r);
    c.globalAlpha *= 1 - 0.85 * done;
    c.lineCap = "round";
    for (const [color, wide] of [
      ["#4d6d96", 1.5],
      ["rgba(226, 244, 255, .95)", 0.8],
    ] as const) {
      c.strokeStyle = color;
      c.lineWidth = wide;
      for (let n = 0; n < PIECES; n++) {
        c.beginPath();
        const middle = n * part;
        c.arc(
          ...([0, 0, r * (1.05 + FLIES * done)] as const),
          ...([middle - long / 2, middle + long / 2] as const),
        );
        c.stroke();
      }
    }
    c.restore();
  };
