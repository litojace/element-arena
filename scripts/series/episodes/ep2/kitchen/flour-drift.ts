/** A drift of flour on the floor, high enough for somebody to be half in it: it
 *  stands before them. */
import { newCanvas } from "../../../engine/paint";
import { FLOUR_LYING } from "./flour";
import type { Place } from "./lens";
import type { InRoom } from "./room";
import { standing } from "./surfaces";

/** Its outline, in cm: one uneven heap, lower where it was broken open, that
 *  runs out into what lies about. */
const HEAP = new Path2D(
  "M-88 3C-74 1-66-5-55-9C-47-12-39-20-30-24C-20-28-13-20-4-19C5-18 9-24 19-26C31-27 36-17 45-14C53-11 60-3 70-2C78-1 84 1 92 3Z",
);
/** The same one after somebody leapt out of it: a hollow torn in its middle, a
 *  rim pushed up on both sides, and what was thrown out lying about. */
const TORN = new Path2D(
  "M-88 3C-74 1-66-5-55-9C-47-13-41-22-33-25C-27-27-24-19-20-12C-15-5-8-2 0-2C9-2 14-6 18-14C21-22 25-29 33-26C40-23 41-16 48-13C56-10 61-3 70-2C78-1 84 1 92 3ZM-84-3C-82-8-74-8-71-4C-73-1-82 0-84-3ZM70-6C73-11 82-10 84-5C81-2 72-2 70-6ZM-9-5C-8-9-1-9 1-5C-1-3-7-3-9-5Z",
);
/** Where it slid, in shade: one long fold and a short one under it. */
const FOLDS = new Path2D(
  "M-34-15C-28-10-22-9-12-9.500M-44-6C-38-3.500-32-3-26-3.200M26-17C32-12 40-9 50-8",
);
const TORN_FOLDS = new Path2D(
  "M-30-20C-27-12-22-6-14-4M30-20C27-12 23-8 17-6M-50-6C-44-3.500-38-3-32-3.200M40-9C46-7 50-6 56-6",
);
const ART = { x: -100, y: -32, w: 200, h: 38 } as const,
  DENSE = 10,
  /** In units. */
  SUNK = 0.06;

export function createFlourDrift() {
  const whole = painted(HEAP, FOLDS),
    torn = painted(TORN, TORN_FOLDS);
  return (at: Place, left: "whole" | "torn" = "whole"): InRoom => ({
    ...{ at, shadow: [0, 0], lights: [] },
    surfaces: (lens) => [
      {
        // (A little into the floor: no foot behind it shows at its own.)
        ...standing(
          lens,
          { canvas: left === "torn" ? torn : whole, ...ART },
          { ...at, up: at.up - SUNK },
        ),
        spared: FLOUR_LYING,
      },
    ],
  });
}
export type FlourDrift = ReturnType<typeof createFlourDrift>;
function painted(heap: Path2D, folds: Path2D) {
  const { canvas, c } = newCanvas(ART.w * DENSE, ART.h * DENSE);
  c.scale(DENSE, DENSE);
  c.translate(-ART.x, -ART.y);
  const fill = c.createLinearGradient(0, -22, 0, 3);
  fill.addColorStop(0, "#ffffff");
  fill.addColorStop(0.55, "#fbf8fb");
  fill.addColorStop(1, "#e4ddec");
  c.fillStyle = fill;
  c.fill(heap);
  c.lineCap = "round";
  c.strokeStyle = "#e6dfec";
  c.lineWidth = 1.2;
  c.stroke(folds);
  // (Its foot goes over into the flour of the floor.)
  c.globalCompositeOperation = "destination-out";
  const foot = c.createLinearGradient(0, -5, 0, 3);
  foot.addColorStop(0, "rgba(0,0,0,0)");
  foot.addColorStop(1, "#000");
  c.fillStyle = foot;
  c.fillRect(ART.x, -5, ART.w, 10);
  return canvas;
}
