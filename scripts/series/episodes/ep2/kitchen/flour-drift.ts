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
/** Where it slid, in shade: one long fold and a short one under it. */
const FOLDS = new Path2D(
  "M-34-15C-28-10-22-9-12-9.500M-44-6C-38-3.500-32-3-26-3.200M26-17C32-12 40-9 50-8",
);
const ART = { x: -100, y: -32, w: 200, h: 38 } as const,
  DENSE = 10,
  /** In units. */
  SUNK = 0.06;

export function createFlourDrift() {
  const { canvas, c } = newCanvas(ART.w * DENSE, ART.h * DENSE);
  c.scale(DENSE, DENSE);
  c.translate(-ART.x, -ART.y);
  const fill = c.createLinearGradient(0, -22, 0, 3);
  fill.addColorStop(0, "#ffffff");
  fill.addColorStop(0.55, "#fbf8fb");
  fill.addColorStop(1, "#e4ddec");
  c.fillStyle = fill;
  c.fill(HEAP);
  c.lineCap = "round";
  c.strokeStyle = "#e6dfec";
  c.lineWidth = 1.2;
  c.stroke(FOLDS);
  // (Its foot goes over into the flour of the floor.)
  c.globalCompositeOperation = "destination-out";
  const foot = c.createLinearGradient(0, -5, 0, 3);
  foot.addColorStop(0, "rgba(0,0,0,0)");
  foot.addColorStop(1, "#000");
  c.fillStyle = foot;
  c.fillRect(ART.x, -5, ART.w, 10);
  return (at: Place): InRoom => ({
    ...{ at, shadow: [0, 0], lights: [] },
    surfaces: (lens) => [
      {
        // (A little into the floor: no foot behind it shows at its own.)
        ...standing(lens, { canvas, ...ART }, { ...at, up: at.up - SUNK }),
        spared: FLOUR_LYING,
      },
    ],
  });
}
export type FlourDrift = ReturnType<typeof createFlourDrift>;
