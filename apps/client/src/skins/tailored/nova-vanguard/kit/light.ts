import { dot, flat, line } from "../../../../champion-redesign/kit";
import { lit } from "../../glow";

/**
 * The crew's one language: a seam that carries light, let into the cloth in a
 * dark channel, and the corps star, four points round a spark. The lights
 * breathe together, softly; none of them blinks.
 */
export const lightSeam = (
  d: string,
  color: string,
  channel: string,
  wide = 2,
) =>
  line(d, channel, wide + 2.6) +
  lit(line(d, color, wide) + line(d, "#ffffff", wide * 0.42, 0.9), color);

const STAR = "M0 -1Q.16 -.16 1 0Q.16 .16 0 1Q-.16 .16 -1 0Q-.16 -.16 0 -1Z";
export const starPath = (r: number) =>
  STAR.replace(/-?\.?\d+(\.\d+)?/g, (v) => `${+(Number(v) * r).toFixed(2)}`);
/** The corps badge, sewn on at (0, 0). */
export const corpsStar = (r: number, color: string, ground: string) =>
  dot(0, 0, r, r, ground) +
  dot(0, 0, r * 0.84, r * 0.84, "#ffffff", 0.16) +
  flat(starPath(r * 0.92), color) +
  dot(0, 0, r * 0.2, r * 0.2, "#ffffff");
