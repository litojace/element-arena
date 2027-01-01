/** A low heap of coals and ash, seen from before it, all along `wide` units:
 *  what logs and flames stand in (oven-logs.ts, oven-flames.ts). */
import { CM, painted } from "./surfaces";

const COLORS = ["#3d1210", "#b5401c", "#6a2016", "#ff9a3c", "#8d8078"],
  /** One lump's half width, and how far on the next one is, in cm. */
  LUMP = 1.9,
  STEP = 2.1;
export const coals = (wide: number, high: number) =>
  painted(wide * CM, high * CM, 12, (c) => {
    const h = high * CM;
    for (let i = 0; i * STEP < wide * CM; i++) {
      c.fillStyle = COLORS[(i * 3) % COLORS.length];
      c.beginPath();
      c.ellipse(i * STEP, h, LUMP, h * (0.5 + 0.1 * ((i * 7) % 5)), 0, 0, 7);
      c.fill();
    }
  });
