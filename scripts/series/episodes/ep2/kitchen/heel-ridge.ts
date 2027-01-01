/** The little wall of flour that two heels push up behind them as they give
 *  way: it stands on the bench, at the heels. */
import { newCanvas } from "../../../engine/paint";
import type { Place } from "./lens";
import type { InRoom } from "./room";
import { standing } from "./surfaces";

/** As the flour that lies about (fallen-flour.ts): white, in shade below. */
const WHITE = "#ffffff",
  SHADE = "#d9d2e6",
  EDGE = "#d3c8da";
/** Its outline from the heel back (to the left), in cm: steep at the heel,
 *  running out in one low fold. */
const RIDGE = new Path2D(
  "M3 1C2.5-3 1-7.5-2.5-8.5C-6-9.3-8-6.5-10.5-4.6C-12.5-5-14-3.4-15-1.8C-16.5-1.2-18-.2-21 1Z",
);
const ART = { x: -32, y: -16, w: 40, h: 20 } as const,
  DENSE = 12;

export function createHeelRidge() {
  const { canvas, c } = newCanvas(ART.w * DENSE, ART.h * DENSE);
  c.scale(DENSE, DENSE);
  c.translate(-ART.x, -ART.y);
  const fill = c.createLinearGradient(0, -11, 0, 1);
  fill.addColorStop(0.4, WHITE);
  fill.addColorStop(1, SHADE);
  c.fillStyle = fill;
  c.strokeStyle = EDGE;
  c.lineWidth = 0.7;
  c.lineCap = "round";
  c.fill(RIDGE);
  c.stroke(RIDGE);
  /** `big`: 1 as high as an ankle. */
  return (heel: Place, big = 1): InRoom => ({
    ...{ at: heel, shadow: [34 * big, 10], lights: [] },
    surfaces: (lens) => [
      {
        ...standing(
          lens,
          {
            ...{ canvas, x: ART.x * big, y: ART.y * big },
            ...{ w: ART.w * big, h: ART.h * big },
          },
          heel,
        ),
        // As white as the bench's, which the lamps above reach better.
        own: 1.15,
      },
    ],
  });
}
export type HeelRidge = ReturnType<typeof createHeelRidge>;
