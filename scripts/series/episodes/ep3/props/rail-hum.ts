/** The live rail's blue light in the wet air: a soft band along all of it,
 *  up the wall's foot and out over the floor. It swells; it never flickers. */
import { newCanvas, type Picture } from "../../../engine/paint";
import type { Lens } from "../../ep2/kitchen/lens";
import { CM } from "../../ep2/kitchen/surfaces";
import { RAIL } from "../roof-map";
import { RAIL_TALL } from "../roof/things";
import { upright, type Thing } from "../roof/placed-art";

/** The wire's own blues (live-wire.ts, paintCurrent), as red, green, blue. */
const BLUE = "60, 190, 255",
  PALE = "190, 242, 255";
/** In cm: how far the light reaches up the wall and down over the floor, and
 *  how far in from the rail's ends it fades. */
const BAND = { up: 46, down: 30, ends: 40 } as const;
const DENSE = 2;

/** `strong` where it is brightest, about the rail's top at height 0. */
function paintBand(strong: number): Picture {
  const w = (RAIL.x1 - RAIL.x0) * CM,
    h = BAND.up + BAND.down,
    { canvas, c } = newCanvas(w * DENSE, h * DENSE);
  c.scale(DENSE, DENSE);
  const middle = BAND.up / h,
    air = c.createLinearGradient(0, 0, 0, h);
  air.addColorStop(0, `rgba(${BLUE}, 0)`);
  air.addColorStop(middle * 0.6, `rgba(${BLUE}, ${0.22 * strong})`);
  air.addColorStop(middle * 0.93, `rgba(${BLUE}, ${0.62 * strong})`);
  air.addColorStop(middle, `rgba(${PALE}, ${0.95 * strong})`);
  air.addColorStop(middle * 1.08, `rgba(${BLUE}, ${0.55 * strong})`);
  air.addColorStop(1, `rgba(${BLUE}, 0)`);
  c.fillStyle = air;
  c.fillRect(0, 0, w, h);
  const ends = c.createLinearGradient(0, 0, w, 0);
  ends.addColorStop(0, "#0000");
  ends.addColorStop(BAND.ends / w, "#000");
  ends.addColorStop(1 - BAND.ends / w, "#000");
  ends.addColorStop(1, "#0000");
  c.globalCompositeOperation = "destination-in";
  c.fillStyle = ends;
  c.fillRect(0, 0, w, h);
  return { canvas, x: -w / 2, y: -BAND.up, w, h };
}
const AT = {
  x: (RAIL.x0 + RAIL.x1) / 2,
  y: RAIL.y + RAIL.wide / 2,
  up: RAIL_TALL,
} as const;

/** `strong`: 0 idle to 1. Behind whoever stands on the rail, and a little of
 *  it before their feet. */
export const railHum =
  (strong: number): Thing =>
  (lens: Lens) =>
    strong <= 0.01
      ? []
      : [
          upright(lens, paintBand(strong), {
            at: { ...AT, y: RAIL.y - RAIL.wide },
            own: 1,
          }),
          upright(lens, paintBand(0.4 * strong), { at: AT, own: 1, layer: 9 }),
        ];
