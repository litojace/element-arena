import { f, fill, lit, oval, stroke } from "../../kit";
import type { LookDraw, SkinLook } from "../look";
import { domeOf, overDome } from "./dome";

/** Rings going out from a drop at (x, y). */
const rings = (x: number, y: number, r: number) =>
  [1, 0.64, 0.3]
    .map(
      (k, i) =>
        `<ellipse cx="${x}" cy="${y}" rx="${f(r * k)}" ry="${f(r * k * 0.62)}" fill="none" stroke="#ffffff" stroke-width="${f(1.5 + i * 0.25)}" opacity="${f(0.6 + i * 0.15)}"/>`,
    )
    .join("");
/** Sunlight wobbling on the bottom of the outer pools. */
const LIGHT =
  "M23 48Q26 44 29 47T35 45M23 63Q27 60 30 63T37 62M66 46Q69 43 72 46T77 47M64 63Q67 60 71 63T78 63M44 66Q47 63 50 66T57 66";

/** Lagoon: every plate a clear pool, a drop's rings going out in the middle. */
const draw: LookDraw = (p, view) => {
  const { x, half } = domeOf(view);
  const foam = Array.from({ length: 13 }, (_, i) => {
    const n = -1.08 + i * 0.18;
    return oval(x + n * half, 73.6 - 5.4 * n * n, half * 0.105, 2.7, "#ffffff");
  }).join("");
  return {
    body: {
      shell: {
        dome: lit(p.c.body, 0.9),
        on: overDome(
          view,
          fill("M12 62Q24 56 36 60T62 60T90 62V80H12Z", p.c.body, 0.3) +
            stroke(LIGHT, lit(p.c.belly, 0.5), 1.8, 0.75) +
            rings(50, 44, 10.6),
        ),
        rim: lit(p.c.body, 0.35),
        onRim: foam,
      },
    },
  };
};
export const lagoon: SkinLook = { draw };
